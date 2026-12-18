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
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(6000);
  for (const locale of ["en/", "ru/", "zh/", "fr/", "es/", ""]) {
    await page.goto(base + locale);
    await page.locator(".persona").first().waitFor();
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      assert.equal(overflow, false, locale + " width " + width);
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
  }
  const el = (s) => page.locator(s).first();
  await el(".search input").fill("grok");
  assert.match(await el(".identity").innerText(), /Lauren Tan/);
  await el(".persona .bookmark").click();
  await el('a[href="#saved"]').click();
  await el(".saved .persona a").click();
  await el(".profile").waitFor();
  await el('.tabs a[href$="/5"]').click();
  for (const a of await page.locator(".agent a").all()) {
    assert.equal(
      (
        await page.request.get(new URL(await a.getAttribute("href"), base).href)
      ).status(),
      200,
    );
  }
  await el('a[href="#paths"]').click();
  await el(".path .row a").click();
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
  await page.waitForURL(base + "en/#compare");
  assert.deepEqual(errors, []);
  console.log(
    "Passed 36 responsive combinations, language, search, saved, lessons, compare, agent links and modal.",
  );
} finally {
  await browser.close();
  server.close();
}
