import { collectPosts } from "./posts.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const prefix = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".json": "application/json",
};
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = resolve(
    "dist",
    path.slice(prefix.length) + (path.endsWith("/") ? "index.html" : ""),
  );
  try {
    if (!path.startsWith(prefix) || !file.startsWith(resolve("dist") + sep))
      throw Error();
    const data = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "text/plain",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port + prefix;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  // Keep CI deterministic and verify the iframe destination independently of YouTube availability.
  await page.route("https://www.youtube-nocookie.com/embed/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<script>addEventListener("message",e=>{if(e.data==="simulate-owner-block")parent.postMessage(JSON.stringify({event:"onError",info:101}),"*");else if(JSON.parse(e.data).event==="listening")parent.postMessage(JSON.stringify({event:"onReady"}),"*")})</script>`,
    }),
  );
  await page.route("https://karpathy.bearblog.dev/**", (r) =>
    r.fulfill({ contentType: "text/html", body: "<p>Blog</p>" }),
  );
  await page.route("https://i.ytimg.com/**", (r) =>
    r.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"/>',
    }),
  );
  // Exercise the actual resize message format without contacting X in CI.
  await page.route("https://platform.twitter.com/embed/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<script>parent.postMessage({"twttr.embed":{method:"twttr.private.resize",params:[{height:656}]}}, "*")</script>`,
    }),
  );
  let wrongAuthor = true;
  await page.route("https://publish.x.com/oembed**", (r) =>
    r.fulfill({
      json: {
        url: "https://x.com/poteto/status/2133398629218210138",
        author_url: "https://x.com/poteto",
        html: `<blockquote class="twitter-tweet"><p lang="en">Line one<br><br>Line two <a href="https://example.org/post">link</a></p> &mdash; <a href="https://x.com/${wrongAuthor ? "different" : "poteto"}/status/2133398629218210138?ref_src=twsrc">Date</a></blockquote>`,
      },
    }),
  );
  await page.route("https://public.api.bsky.app/**", (r) =>
    r.fulfill({ json: { posts: [] } }),
  );
  for (const host of [
    "www.facebook.com",
    "www.threads.com",
    "www.instagram.com",
  ])
    await page.route("https://" + host + "/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "ok" }),
    );
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(6000);
  const facts = JSON.parse(await readFile("data/facts.json", "utf8"));
  for (const locale of [
    "",
    "ru/",
    "zh/",
    "fr/",
    "es/",
    "ja/",
    "ko/",
    "fil/",
    "th/",
    "vi/",
  ]) {
    await page.goto(base + locale);
    const code = locale.slice(0, -1) || "en";
    assert.equal(await page.locator("html").getAttribute("lang"), code);
    assert.equal(await page.locator(".language select").inputValue(), code);
    assert.equal(await page.locator(".language option").count(), 10);
    await page.locator(".persona").first().waitFor();
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      assert.equal(overflow, false, locale + " width " + width);
      const shelf = await page.locator(".shelf").evaluate((e) => ({
        rows: new Set(
          [...e.querySelectorAll(".persona")].map((x) => x.offsetTop),
        ).size,
        overflow: e.scrollWidth > e.clientWidth,
        first: e.querySelector(".persona").clientWidth,
      }));
      assert.ok(
        shelf.rows === 2 && shelf.overflow && shelf.first > 130,
        JSON.stringify({ width, locale, shelf }),
      );
      const overlapping = await page
        .locator(".persona")
        .evaluateAll((cards) =>
          cards
            .filter(
              (card) =>
                card.querySelector(".companion").getBoundingClientRect().left <
                card
                  .querySelector(".stat span:last-child")
                  .getBoundingClientRect().right,
            )
            .map((card) => card.querySelector("h2").innerText),
        );
      assert.deepEqual(overlapping, [], locale + " companion width " + width);
    }
    assert.ok((await page.locator(".persona").count()) >= 5);
    await page.setViewportSize({ width: 320, height: 780 });
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector(".skyActor").getBoundingClientRect().bottom <=
          document.querySelector(".hero .search").getBoundingClientRect().top,
      ),
      code + " sky actor overlaps search",
    );
    await page.locator(".skyActor").click();
    const tip = page.locator(".skyFact a");
    await tip.waitFor();
    const who = (await tip.getAttribute("href")).split("/")[1];
    assert.ok(
      (await tip.innerText()).includes(
        facts.find((f) => f.person === who)[code],
      ),
    );
    // The robot chooses a random fact. Check every translation in the same
    // rendered bubble, including the space occupied by its optional audio button.
    const clipped = await tip.evaluate(
      (link, rows) => {
        const bubble = link.parentElement;
        const hero = link.closest(".hero").getBoundingClientRect();
        const text = link.firstChild;
        const original = text.nodeValue;
        const failures = [];
        for (const [id, sentence] of rows) {
          text.nodeValue = sentence;
          const box = bubble.getBoundingClientRect();
          if (
            box.top < hero.top ||
            box.left < hero.left ||
            box.right > hero.right
          )
            failures.push(id);
        }
        text.nodeValue = original;
        return failures;
      },
      facts.map((fact) => [fact.person, fact[code]]),
    );
    assert.deepEqual(clipped, [], code + " fact bubble at 320px");
    await page.keyboard.press("Escape");
    await tip.waitFor({ state: "hidden" });
    for (const [hash, selector] of [
      ["news", ".news .rankFilters"],
      ["person/lauren-tan", ".profile"],
      ["person/lauren-tan/8", ".history article"],
      ["person/lauren-tan/9", ".eventRow"],
      ["person/matt-deitke/9", ".eventRow"],
      ["person/lauren-tan/1", ".libraryEntry"],
      ["person/lauren-tan/10", ".postCard, .postMessage"],
      ["person/lauren-tan/4", ".library .youtubeThumb"],
      ["read/tan-judges", ".chapterPanel"],
      ["read/karpathy-hackertube", ".studyImage"],
      ["techniques", ".row"],
      ["lesson/question-requirements", ".readerBottom"],
      ["discover", ".persona"],
    ]) {
      await page.evaluate((hash) => {
        location.hash = hash;
      }, hash);
      await page.locator(selector).first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      // Native language names and caption codes may legitimately mention VI.
      if (code !== "vi") {
        const text = await page.locator("main").innerText();
        assert.doesNotMatch(text, /[Ạ-ỹĐđươƯƠ]/u, code + " #" + hash);
        assert.equal(
          await page.locator('main [lang="vi"]').count(),
          0,
          code + " #" + hash,
        );
      }
      if (hash === "person/lauren-tan/10") {
        const metrics = await page.evaluate(() => {
          const height = (s) =>
            document.querySelector(s).getBoundingClientRect().height;
          return [
            height(".bioLinks .agentCopy"),
            height(".profileLinks summary"),
            height(".tabs"),
          ];
        });
        assert.ok(
          Math.abs(metrics[0] - metrics[1]) < 1,
          locale + " profile actions",
        );
        assert.ok(metrics[2] <= 52, locale + " tabs");
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        locale + hash,
      );
    }
  }
  // A documentary belongs in Video, never in first-person talks.
  await page.goto(base + "vi/#person/matt-deitke");
  await page.locator(".quickFilms").click();
  const profileVideo = page.locator(
    '.filmLink[href="#original/deitke-knowvia-profile"]',
  );
  await profileVideo.waitFor();
  assert.match(await profileVideo.innerText(), /The Knowvia/);
  await profileVideo.click();
  await page.locator(".videoDetail iframe").waitFor();
  assert.match(
    await page.locator(".videoDetail .studyLabel").innerText(),
    /Phim về nhân vật/,
  );
  await page.locator('.videoDetail .playBar a[href$="/222"]').click();
  await page.locator('iframe[src*="u24r4tkr4Zg?start=222&"]').waitFor();
  await page.locator(".videoDetail .studyTop a").click();
  await profileVideo.waitFor();
  assert.equal(
    await page.locator(".libraryTools select").inputValue(),
    "video",
  );
  await page.locator(".libraryTools select").selectOption("talk");
  assert.equal(
    await page
      .locator('.library a[href="#original/deitke-knowvia-profile"]')
      .count(),
    0,
  );
  // Use fixed post dates so the archive switch is testable after any release.
  const requests = [];
  const feedURL = base + "posts/lauren-tan/";
  const sample = JSON.parse(
    await readFile("data/posts-social.json", "utf8"),
  ).find((p) => p.url.endsWith("/2097732320606507506"));
  const today = new Date().toISOString().slice(0, 10);
  await page.route(feedURL + "*.json", async (route) => {
    const file = route.request().url().split("/").pop();
    requests.push(file);
    const current = file === "index.json";
    await route.fulfill({
      json: {
        version: "demo",
        person: "lauren-tan",
        archive: current ? { 2021: 1 } : undefined,
        items: [
          {
            ...sample,
            date: current ? today : "2021-04-04",
            version: "test",
            platform: "X",
          },
          {
            person: "lauren-tan",
            date: current ? today : "2021-04-04",
            lang: "en",
            version: "test",
            platform: "X",
            url: "https://x.com/poteto/status/2133398629218210138",
            preview: "Preview only",
          },
        ],
      },
    });
  });
  await page.goto(base + "vi/#person/lauren-tan/10");
  const card = page.locator(".postCard").first();
  await card.locator(".nativeSheet.ready .nativeX").waitFor();
  assert.equal(await card.locator(".postPaper").count(), 0);
  const next = page.locator(".postCard").nth(1);
  await next.scrollIntoViewIfNeeded();
  await next.locator(".nativeSheet.ready .nativeX").waitFor();
  assert.equal(await next.locator(".postText").count(), 0);
  await page.evaluate(() =>
    window.postMessage(
      {
        "twttr.embed": {
          method: "twttr.private.resize",
          params: [{ height: 990 }],
        },
      },
      "*",
    ),
  );
  await page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  assert.equal(
    await next.locator(".nativeX").evaluate((el) => el.clientHeight),
    656,
  );
  await card.locator(".readTranslation").click();
  await card.locator(".postPaper").waitFor();
  assert.ok(
    (await card.locator(".postAuthor img").getAttribute("src")).endsWith(
      "art/lauren-tan.webp",
    ),
  );
  const text = card.locator(".postText");
  assert.equal(await text.textContent(), sample.translations.vi);
  const target = await text.locator("a").getAttribute("href");
  assert.equal(target, "https://t.co/UeV4pJ4NFx");
  await card.locator(".readTranslation").click();
  assert.equal(await text.textContent(), sample.text);
  assert.equal(await text.locator("a").getAttribute("href"), target);
  await next.locator(".postActions button").first().click();
  await next.locator('small[role="status"]').waitFor();
  assert.equal(await next.locator(".postText").count(), 0);
  wrongAuthor = false;
  await next.locator(".postActions button").first().click();
  await next.locator(".postText").waitFor();
  assert.equal(
    await next.locator(".postText").textContent(),
    "Line one\n\nLine two link",
  );
  assert.equal(
    await next.locator(".postText a").getAttribute("href"),
    "https://example.org/post",
  );
  assert.deepEqual(requests, ["index.json"]);
  await page.locator(".olderPosts select").selectOption("2021");
  await card.locator('time[datetime="2021-04-04"]').waitFor();
  assert.deepEqual(requests, ["index.json", "2021.json"]);
  await page.locator(".postPeriod").click();
  await card.locator('time[datetime="' + today + '"]').waitFor();
  assert.equal(requests.length, 2);
  await page.unroute(feedURL + "*.json");
  await page.goto(base + "vi/#discover");
  const field = page.locator(".fieldPicker select");
  await field.selectOption("Finance");
  await page.locator('.persona a[href*="warren-buffett"]').first().waitFor();
  assert.equal(await page.locator('.persona a[href*="lauren-tan"]').count(), 0);
  await field.selectOption("");
  const rail = page.locator(".shelf");
  await page.locator(".shelfArrows button").last().click();
  await page.waitForFunction(
    () => document.querySelector(".shelf").scrollLeft > 0,
  );
  await rail.focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(
    () => document.querySelector(".shelf").scrollLeft === 0,
  );
  // Scope the calendar clock to a separate context so media handshakes use real timers.
  const calendar = await browser.newPage({ reducedMotion: "reduce" });
  await calendar.route("https://**/*", (route) => route.abort());
  await calendar.clock.setFixedTime(new Date("2027-01-20T08:00:00Z"));
  await calendar.goto(base + "vi/#discover");
  await calendar.locator('.eventSpot[data-status="ongoing"]').click();
  await calendar.waitForURL("**/#person/tim-berners-lee/9");
  await calendar.locator('.events [data-status="ongoing"]').waitFor();
  await calendar.close();
  await page.goto(base + "vi/#read/musk-tomorrowx-training");
  const experiment = page.locator(".gpuExperiment");
  await experiment.locator("input").fill("50");
  assert.match(await experiment.innerText(), /Cùng tốc độ/);
  await experiment.locator("button").click();
  assert.match(await experiment.innerText(), /1,25 lần/);
  assert.equal(await page.locator(".studyText ul").count(), 0);
  assert.ok(await page.locator('.studyText a[href^="https://"]').count());
  await page.setViewportSize({ width: 1440, height: 860 });
  await page.locator(".studyContents button").nth(1).click();
  await page.locator("#passage-1:focus").waitFor();
  await page
    .locator('.studyContents button[aria-current="location"]')
    .nth(0)
    .waitFor();
  assert.ok(
    await page
      .locator(".studyText")
      .evaluate((e) => e.getBoundingClientRect().width > innerWidth * 0.56),
  );
  await page.locator('.relatedStudies a[href="#read/hotz-scheduling"]').click();
  await page.locator(".studyText h3").first().waitFor();
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(base + "vi/#person/tibo-louis-lucas/7");
  const revid = page.locator(
    'a.archiveRow[href="#original/tibo-f50b9aba6db3"]',
  );
  assert.match(await revid.locator(".briefTag").innerText(), /Revid/);
  const preview = await revid.locator(".briefLine").innerText();
  assert.match(preview, /19%/);
  await revid.click();
  assert.equal(await page.locator(".briefBox p").first().innerText(), preview);
  assert.match(await page.locator(".briefBox").innerText(), /ChatGPT/);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.locator(".archiveDetail .studyTop a").click();
  await revid.waitFor();
  await page.goto(base + "vi/#discover");
  await page.locator(".search input").first().fill("Revid");
  await revid.waitFor();
  const queryBox = page.locator(".search input").first();
  const phrase = "chuỗi cung ứng từ một đồ vật";
  await queryBox.fill(phrase);
  const chapterLink = page.locator(
    '.chapterResults a[href="#read/musk-tomorrowx-training/299"]',
  );
  await chapterLink.click();
  await page.waitForSelector('iframe[src*="start=299&"]');
  const player = page.locator('iframe[src*="start=299&"]').first();
  // Lazy players only start the ready handshake near the viewport.
  await player.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => document.querySelector("iframe.video")?.style.opacity === "1",
  );
  await player.evaluate((e) =>
    e.contentWindow.postMessage(
      "simulate-owner-block",
      "https://www.youtube-nocookie.com",
    ),
  );
  await page.locator(".mediaFailure").first().waitFor();
  assert.match(
    await page.locator(".mediaFailure a").first().getAttribute("href"),
    /t=299s/,
  );
  await page.locator(".mediaFailure button").first().click();
  await player.waitFor();
  await page.goBack();
  await chapterLink.waitFor();
  assert.equal(await queryBox.inputValue(), phrase);
  await queryBox.fill("");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "vi/#person/tibo-louis-lucas/1");
  const libraryFilter = page.locator(".libraryTools select").first();
  await libraryFilter.selectOption("source");
  await page.locator(".loadMore").first().click();
  const row18 = page.locator(".archiveRow").nth(17);
  await row18.scrollIntoViewIfNeeded();
  const before = (await row18.boundingBox()).y;
  await row18.click();
  await page.locator(".briefBox").first().waitFor();
  await page.goBack();
  await row18.waitFor();
  assert.equal(await libraryFilter.inputValue(), "source");
  await page.waitForFunction(
    (y) =>
      Math.abs(
        document.querySelectorAll(".archiveRow")[17]?.getBoundingClientRect()
          .top - y,
      ) < 3,
    before,
  );
  await page.goto(base + "vi/#person/tibo-louis-lucas/10");
  const picker = page.locator(".olderPosts select");
  await picker.selectOption("2025");
  const inside = page.locator('.postCard a[href^="#original/"]').first();
  await inside.click();
  await page.locator(".archiveDetail .studyTop a").click();
  await inside.waitFor();
  assert.equal(await picker.inputValue(), "2025");
  await page.goto(base + "vi/#discover");
  await page.setViewportSize({ width: 1440, height: 860 });
  const el = (s) => page.locator(s).first();
  assert.match(
    await el(".hero").evaluate(
      (e) => getComputedStyle(e, "::before").backgroundImage,
    ),
    /still\/sky\.svg/,
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => {
    const hero = getComputedStyle(
      document.querySelector(".hero"),
      "::before",
    ).backgroundImage;
    return !hero.includes("/still/") && hero.includes("/sky.svg");
  });
  await el(".persona .portrait").hover();
  assert.ok(
    await el(".persona .scan").evaluate((e) => e.getAnimations().length > 0),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  assert.equal(await page.locator('nav a[href="#paths"]').count(), 0);
  await el(".persona .agentCopy").click();
  await el(".persona .agentCopy.success").waitFor();
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  assert.match(await clipboard(), /people\/elon-musk\/context.vi.md/);
  await el(".search input").fill("grok");
  assert.match(await el(".identity").innerText(), /Lauren Tan/);
  await el(".persona .bookmark").click();
  await el('a[href="#saved"]').click();
  await el(".saved .persona a").click();
  await el(".profile").waitFor();

  await page.waitForFunction(() =>
    document
      .querySelector(".story picture img")
      ?.currentSrc.includes("/still/stories/"),
  );

  assert.equal(await page.locator(".tabs a").count(), 4);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(() => window.scrollTo(0, 85));
    for (const tab of [10, 8, 9, 1]) {
      const y = await page.evaluate(() => window.scrollY);
      await el('.tabs a[href$="/' + tab + '"]').click();
      await el('.tabs a.active[href$="/' + tab + '"]').waitFor();
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      assert.ok(
        Math.abs((await page.evaluate(() => window.scrollY)) - y) < 2,
        "profile tab moved page " + width + " " + tab,
      );
    }
  }
  await el('.tabs a[href$="/9"]').click();
  await el('.eventRow[href="#read/tan-judges"] .youtubeThumb').waitFor();
  assert.ok((await page.locator(".eventRow").count()) >= 16);
  await el('.tabs a[href$="/1"]').click();
  await el(".profileLinks summary").click();
  assert.ok((await page.locator(".profileLinks a").count()) >= 3);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".profileLinks[open]").count(), 0);
  assert.equal(await page.locator(".profileCounts,.agent").count(), 0);
  for (const kind of ["post", "talk", "video"]) {
    await page.locator(".libraryTools select").selectOption(kind);
    assert.ok((await page.locator(".libraryEntry").count()) > 0);
  }
  await page.waitForSelector('.library img[src*="wyM8cSv85hk/mqdefault.jpg"]');
  await el('.library .story a[href="#read/tan-judges"]').click();
  await el(".chapterList a").click();
  await page.waitForURL("**/#read/tan-judges/442");
  await page.waitForSelector('iframe[src*="wyM8cSv85hk?start=442&"]');
  assert.ok(await el(".focusNote").isVisible());
  await el(".studyTop .agentCopy").click();
  await el(".studyTop .agentCopy.success").waitFor();
  assert.match(await clipboard(), /wyM8cSv85hk&t=442s/);
  await el(".studyTop .bookmark").click();
  await el('a[href="#saved"]').click();
  await el(".saved .story .headline").click();
  await el(".studyTop a").click();
  await el('.tabs a[href$="/1"]').click();
  await el(".person .search input").fill("họ mô hình");
  await page.locator('.bound a[href="#read/tan-judges/1618"]').waitFor();
  await el('.tabs a[href$="/8"]').click();

  const profiles = JSON.parse(await readFile("data/people.json", "utf8"));
  for (const { id } of profiles) {
    const life = JSON.parse(
      await readFile("data/lives/" + id + ".json", "utf8"),
    );
    await page.goto(base + "vi/#person/" + id + "/8");
    await page
      .locator(".journey .sectionTitle")
      .getByText(life.person.split("-")[0], { exact: false })
      .first()
      .waitFor();
    assert.equal(
      await page.locator(".history .impact").count(),
      life.events.length,
    );
    assert.equal(
      await page.locator(".history .phase").count(),
      life.phases.length,
    );
    assert.equal(await page.locator(".plot").count(), 0);
    await page.locator(".phaseNav button").nth(1).click();
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".phase")[1].getBoundingClientRect().top <
        150,
    );
    assert.equal(
      await page
        .locator(".phaseNav button")
        .nth(1)
        .getAttribute("aria-current"),
      "step",
    );
    await page.setViewportSize({ width: 320, height: 720 });
    await page.locator(".phaseSelect").selectOption("2");
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".phase")[2].getBoundingClientRect().top <
        150,
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
    await page.setViewportSize({ width: 1440, height: 860 });
  }
  await page.route(
    "https://api.github.com/repos/cursor/plugins/pulls/1422",
    (r) =>
      r.fulfill({
        json: {
          body: "## Updated\n\nNew source text.\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(2))",
        },
      }),
  );

  await page.evaluate(() =>
    Object.defineProperty(window, "Translator", {
      configurable: true,
      value: {
        create: async () => ({
          translate: async (text) => "Translated " + text,
          destroy: () => {},
        }),
      },
    }),
  );
  await page.goto(base + "vi/#read/tan-blind-controls");
  await page.locator(".sourceBody p").first().waitFor();
  assert.match(await el(".sourceBody").innerText(), /New source text/);
  assert.equal(
    await page
      .locator(
        ".sourceBody script,.sourceBody a[href^='javascript:'],.readingBar [aria-pressed]",
      )
      .count(),
    0,
  );
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector(".sourceReader").getBoundingClientRect()
          .bottom <=
        document.querySelector(".editorial").getBoundingClientRect().top,
    ),
  );

  assert.equal(await page.locator(".studyText tbody tr").count(), 4);
  await el(".quiz summary").click();
  assert.ok(await el(".quiz p").isVisible());
  await page.getByText("Dịch trên máy").click();
  await page.locator('.sourceBody[lang="vi"]').waitFor();
  assert.match(
    await el(".sourceBody").innerText(),
    /Translated New source text/,
  );
  await el('.readingBar button[aria-pressed="false"]').click();
  assert.doesNotMatch(await el(".sourceBody").innerText(), /Translated/);
  await page.route(
    "https://api.github.com/repos/cursor/plugins/pulls/1326",
    (r) => r.abort(),
  );
  await page.goto(base + "vi/#read/tan-reframe");
  await el(".outsideSource .publication").waitFor();
  assert.equal(await page.locator(".outsideSource .readingBar").count(), 0);
  assert.match(await el(".publication a").getAttribute("href"), /pull\/1326$/);
  await page.route("https://karpathy.github.io/2019/04/25/recipe/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<div class="post-content"><p>First paragraph.</p><p>Last paragraph.</p></div>',
    }),
  );
  await page.goto(base + "vi/#original/tan-palmer-factory");
  const beforeChapters = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  const chapterNav = page.locator(".channelChapters");
  await chapterNav.waitFor();
  assert.notEqual(
    await chapterNav.evaluate((el) => getComputedStyle(el).position),
    "fixed",
  );
  assert.ok(
    await chapterNav.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await page.setViewportSize(beforeChapters);
  const stamp = page.locator('.channelChapters a[href$="/1944"]');
  await stamp.click();
  await el('iframe.video[src*="start=1944&"]').waitFor({ state: "attached" });
  assert.equal(await stamp.getAttribute("aria-current"), "true");
  assert.match(
    await el('.videoDetail .playBar a[href^="https:"]').getAttribute("href"),
    /t=1944s/,
  );
  await page.goto(base + "vi/#original/tan-palmer-factory/999999");
  await el('iframe.video[src*="start=0&"]').waitFor({ state: "attached" });
  const copyOriginal = () => el(".archiveDetail .agentCopy").click();
  await copyOriginal();
  assert.doesNotMatch(await clipboard(), /999999/);
  assert.match(await clipboard(), /Ghi chú Experz · VI/);
  await page.goto(base + "vi/#original/tan-forget-memo");
  await el(".studyPage .studyText").waitFor();
  await page.goto(base + "vi/#person/lauren-tan/4");
  await el(".libraryTools select").selectOption("timed");
  await el(".libraryTools input").fill("fuzzing");
  await el('.filmLink[href="#original/tan-palmer-factory/1944"]').waitFor();
  await el(".libraryTools input").fill("UI testing");
  await el('.filmLink[href="#original/tan-palmer-factory/2168"]').waitFor();
  await page.goto(base + "vi/#lesson/anchor-large-diffs");
  await el(".lessonColumns .studyText section").waitFor();
  assert.match(await el(".lessonColumns .studyText").innerText(), /4.262/);
  assert.equal(await page.locator(".lessonColumns .readingBar").count(), 0);
  // Keep the sticky feed test independent of the rolling 12-month archive.
  const profileIndex = base + "posts/andrej-karpathy/index.json";
  const feedSample = collectPosts().filter(
    (p) => p.person === "andrej-karpathy" && p.platform === "Blog",
  );
  assert.ok(feedSample.some((p) => p.title === "HackerTube"));
  await page.route(profileIndex, (route) =>
    route.fulfill({
      json: {
        version: "demo",
        person: "andrej-karpathy",
        items: feedSample.map((p) => ({ ...p, date: today })),
      },
    }),
  );
  await page.goto(base + "vi/#person/andrej-karpathy/10");
  await el(".postCard").waitFor();
  await page.evaluate(() => window.scrollTo(0, 1250));
  await page.waitForTimeout(300);
  if (page.viewportSize().width >= 980) {
    for (const selector of [".tabs", ".profileSide", ".postControls"]) {
      const top = await el(selector).evaluate(
        (e) => e.getBoundingClientRect().top,
      );
      assert.ok(top >= 68 && top < 145, selector + " displaced: " + top);
    }
  }
  await page.locator(".postFilters button").filter({ hasText: "Blog" }).click();
  const blog = page.locator(".blogLead").filter({ hasText: "HackerTube" });
  await blog.waitFor();
  assert.match(await blog.innerText(), /Hacker News/);
  assert.equal(await blog.getAttribute("href"), "#read/karpathy-hackertube");
  await page.unroute(profileIndex);
  await page.goto(base + "vi/#lesson/inspect-training-data");
  await page.getByText("Last paragraph.").waitFor();
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector(".sourceBody").getBoundingClientRect().bottom <=
        document.querySelector(".editorial").getBoundingClientRect().top,
    ),
  );
  await el('a[href="#news"]').click();
  await el(".news .rankFilters .scope select:nth-child(2)").selectOption("365");
  await el(".dailyFeed .postCard").waitFor();
  const dates = await page
    .locator(".dailyFeed .postCard time")
    .evaluateAll((els) => els.map((e) => e.dateTime));
  assert.deepEqual(dates, [...dates].sort().reverse());
  await page.locator(".rankFilters .pills button").nth(1).click();
  await page.locator(".scope select").nth(1).selectOption("365");
  const press = await (
    await page.request.get(base + "posts/bulletin.json")
  ).json();
  if (press.press.length) {
    await el(".dailyFeed .pressStory").waitFor();
    assert.equal(await page.locator(".dailyFeed .postCard").count(), 0);
    const source = await el(".dailyFeed .pressLead").getAttribute("href");
    assert.ok(press.press.some((row) => row.url === source));
    await page.locator(".scope select").nth(2).selectOption("metrics");
    if (press.press.some((row) => row.metric))
      await el(".dailyFeed .pressMetric").waitFor();
    for (const [name, key] of [
      ["rankYT", "views"],
      ["rankHN", "points"],
    ]) {
      const expected = press.press
        .filter((p) => p.metric?.[key] != null)
        .sort((a, b) => b.metric[key] - a.metric[key]);
      if (!expected.length) continue;
      await page.locator(".scope select").nth(2).selectOption(name);
      assert.equal(
        await el(".dailyFeed .pressLead").getAttribute("href"),
        expected[0].url,
      );
      if (key === "views") {
        const button = el(".dailyFeed .pressContext button");
        assert.equal(await page.locator(".pressStory iframe").count(), 0);
        await button.click();
        assert.ok(
          (await el(".pressStory iframe").getAttribute("src")).includes(
            new URL(expected[0].url).searchParams.get("v"),
          ),
        );
        await button.click();
        assert.equal(await page.locator(".pressStory iframe").count(), 0);
      }
    }
  }
  await page.locator(".rankFilters .pills button").nth(4).click();
  await page.locator(".scope select").nth(1).selectOption("0");
  await el(".news .story .agentCopy").click();
  await el(".news .story .agentCopy.success").waitFor();
  assert.ok(
    (await clipboard()).includes(
      (await el(".news .story .cover").getAttribute("href")).replace(
        "#read/",
        "studies/",
      ) + ".md",
    ),
  );
  for (const [index, key] of [
    [0, "points"],
    [1, "views"],
    [2, "date"],
  ]) {
    await page
      .locator(".rankFilters .pills button")
      .nth(index + 2)
      .click();
    await page.locator(".scope select").nth(1).selectOption("0");
    const meta = await (await page.request.get(base + "activity.json")).json();
    const value = (entry) =>
      key === "date" ? entry.date || "" : entry.metrics?.[key] || 0;
    const expected = meta.items
      .filter((a) => key === "date" || value(a) > 0)
      .sort((a, b) => (value(a) < value(b) ? 1 : value(a) > value(b) ? -1 : 0));
    assert.deepEqual(
      await page
        .locator(".news .cover")
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href"))),
      expected.map((a) => "#read/" + a.id),
    );
  }
  await el('a[href="#techniques"]').click();
  await el(".row .agentCopy").click();
  await el(".row .agentCopy.success").waitFor();
  assert.match(await clipboard(), /techniques\/question-requirements.vi.md/);
  await el(".row a").click();
  await el(".readerBottom button").click();
  await page.reload();
  await el(".readerBottom").waitFor();
  assert.match(await el(".readerBottom").innerText(), /Đã học/);
  await el('a[href="#techniques"]').click();
  await el(".secondary").click();
  await page.locator(".compare select").nth(0).selectOption({ index: 1 });
  await page.locator(".compare select").nth(1).selectOption({ index: 2 });
  assert.equal(await page.locator(".compare .content").count(), 2);
  await el(".actions button").click();
  await el("dialog input").waitFor();
  await page.keyboard.press("Escape");
  await el(".language select").selectOption("en");
  await page.waitForURL(base + "#compare");
  await el(".compare select").waitFor();
  await page.goto(base);
  await el(".search input").fill("UI testing");
  const passage = el('.archiveRow[href="#original/tan-palmer-factory/2168"]');
  assert.match(
    await passage.innerText(),
    /36:08 · How many ways can a search box break/,
  );
  await passage.click();
  await el('iframe.video[src*="start=2168&"]').waitFor({ state: "attached" });
  assert.match(
    await el('.speechNote[lang="en"] a[aria-current]').innerText(),
    /Experz notes · EN/,
  );
  await copyOriginal();
  const note = await clipboard();
  assert.match(note, /7_kbBlaCQ9k&t=2168s/);
  assert.match(note, /#original\/tan-palmer-factory\/2168/);
  assert.match(note, /36:08/);
  assert.match(note, /Try this on the Experz search box/);
  assert.doesNotMatch(note, /Bombadil|2221s|1944s/);
  await page.goto(base + "#original/deitke-knowvia-profile");
  await page
    .locator(".archiveDetail h1")
    .filter({ hasText: "Matt Deitke" })
    .waitFor();
  await copyOriginal();
  assert.match(await clipboard(), /For discovery only/);
  await page.goto(base + "#read/tan-judges/1618");
  await el(".studyTop .agentCopy").click();
  await el(".studyTop .agentCopy.success").waitFor();
  const englishNote = await clipboard();
  assert.match(englishNote, /studies\/tan-judges\.en\.md/);
  assert.match(englishNote, /profile\.en\.json/);
  assert.doesNotMatch(englishNote, /[Ạ-ỹĐđươƯƠ]|Experz · VI/u);
  for (const locale of ["vi", "en"]) {
    await page.goto(base + locale + "/#read/tan-code-memory");
    const lab = page.locator(".orderLab");
    await lab.waitFor();
    assert.equal(
      await lab
        .locator("select")
        .evaluate((node) => getComputedStyle(node).opacity),
      "1",
    );
    const result = lab.locator("output");
    assert.match(await result.innerText(), /\/track\/undefined/);
    await lab.locator("input").fill("   ");
    assert.match(await result.innerText(), /Thiếu mã|Missing ID/);
    await lab.locator("input").fill(" ZX42 ");
    assert.equal(
      await result.locator("strong").last().innerText(),
      "/track/ZX42",
    );
    await lab.locator("select").selectOption("pending");
    assert.doesNotMatch(await result.innerText(), /track\//);
    await el(".studyContents button:last-child").click();
    assert.equal(await el(".quiz p").isVisible(), false);
    await el(".quiz summary").click();
    assert.ok(await el(".quiz p").isVisible());
    await el('a[href="#read/tan-code-memory/589"]').click();
    await page.waitForURL(base + locale + "/#read/tan-code-memory/589");
    await page.locator(".focusNote").waitFor();
  }
  await page.goto(base + "en/#compare");
  assert.equal(await el(".language select").inputValue(), "en");
  for (const lang of ["ja", "ko", "fil", "th", "vi"]) {
    // The server renders the language control before the client restores the hash route.
    await el(".compare select").waitFor();
    await el(".language select").selectOption(lang);
    await page.waitForURL(base + lang + "/#compare");
    assert.equal(await el(".language select").inputValue(), lang);
  }

  await page.goto(base + "vi/");
  await el(".agentUpdates button").click();
  assert.match(await clipboard(), /agent-updates\.json/);
  await page.locator(".agentUpdates button").nth(1).click();
  assert.match(await clipboard(), /AGENTS\.md/);
  assert.match(await clipboard(), /Vietnamese|tiếng Việt/);
  const updates = await (
    await page.request.get(base + "agent-updates.json")
  ).json();
  assert.equal(
    new Set(updates.items.map((x) => x.source)).size,
    updates.items.length,
  );
  for (const item of updates.items) {
    assert.ok(
      (item.author || (item.subject && item.publisher)) &&
        (item.title || item.preview) &&
        item.version &&
        item.source.startsWith("https://"),
    );
    const age = Date.parse(updates.as_of_utc) - Date.parse(item.date);
    assert.ok(age >= 0 && age < 30 * 86400000);
  }
  assert.equal(
    (await page.request.get(base + "agent/experz-handoff.zip")).status(),
    404,
  );
  assert.ok((await page.request.get(base + "AGENTS.md")).ok());
  assert.deepEqual(errors, []);
  console.log(
    "Passed 60 responsive combinations, language, search, saved, lessons, compare, agent links, update prompts and modal.",
  );
} finally {
  await browser.close();
  server.close();
}
