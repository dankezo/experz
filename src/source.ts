import editions from "../data/editions.json";
import type { Lang } from "./ui";

const selectors = new Map([
  ["hyperbo.la", "article .prose"],
  ["borischerny.com", "section[role=article]"],
  ["react.dev", "article > div > div:nth-child(2)"],
  ["karpathy.github.io", ".post-content"],
  ["berkeley-agentic-ai-summit-2026.peteraim.com", "article .prose"],
]);
export function sourcePlan(url: string, lang: Lang) {
  const { hostname: h, pathname: path } = new URL(url);
  const pr = path.match(/^\/([\w-]+\/[\w.-]+)\/pull\/(\d+)$/);
  const post = path.match(/\/status\/(\d+)$/);
  if (h === "github.com" && pr)
    return {
      kind: "pr",
      src: "https://api.github.com/repos/" + pr[1] + "/pulls/" + pr[2],
    };
  if (h === "github.com" && /^\/[\w-]+\/[\w.-]+$/.test(path))
    return {
      kind: "readme",
      src: "https://raw.githubusercontent.com" + path + "/HEAD/README.md",
    };
  if (
    h === "gist.github.com" &&
    [
      "/karpathy/8627fe009c40f57531cb18360106ce95",
      "/karpathy/442a6bf555914893e9891c11519de94f",
    ].includes(path)
  )
    return {
      kind: "gist",
      src: "https://gist.githubusercontent.com" + path + "/raw",
    };
  if (selectors.has(h))
    return { kind: "html", src: url, selector: selectors.get(h) };
  if (h === "x.com" && post)
    return {
      kind: "embed",
      src:
        "https://platform.twitter.com/embed/Tweet.html?dnt=true&theme=dark&lang=" +
        lang +
        "&id=" +
        post[1],
    };
  if (h === "podcasts.apple.com")
    return { kind: "embed", src: url.replace("https://", "https://embed.") };
  if (["lexfridman.com", "ai.engineer"].includes(h))
    return { kind: "embed", src: url };
  return { kind: "external", src: url };
}

export async function readSource(
  plan: ReturnType<typeof sourcePlan>,
  signal: AbortSignal,
) {
  const response = await fetch(plan.src, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.any([signal, AbortSignal.timeout(13000)]),
  });
  if (!response.ok) throw Error("Source unavailable");
  switch (plan.kind) {
    case "pr":
      return String((await response.json()).body || "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\r/g, "")
        .trim();
    case "readme":
      return response.text();
    case "gist": {
      const content = await response.text();
      return plan.src.includes("8627fe009c40f57531cb18360106ce95")
        ? "~~~~python\n" + content + "\n~~~~"
        : content;
    }
    case "html": {
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      const body = template.content.querySelector<HTMLElement>(plan.selector!);
      if (!body) throw Error("Article not found");
      body
        .querySelectorAll(
          "header,nav,footer,button,script,.pagination, [aria-label='Previous'],[aria-label='Next'],style,iframe,svg,noscript,form,[hidden]",
        )
        .forEach((el) => el.remove());
      const { default: Turndown } = await import("turndown");
      return new Turndown({
        codeBlockStyle: "fenced",
        headingStyle: "atx",
      }).turndown(body);
    }
    default:
      throw Error("Unsupported");
  }
}
export async function getEdition(url: string, original: string, lang: Lang) {
  const item:
    | ({ digest: string; version: number } & Partial<Record<Lang, string>>)
    | undefined = editions[url as keyof typeof editions];
  if (!item?.[lang] || !crypto.subtle) return;
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(original),
  );
  if (
    Array.from(new Uint8Array(bytes), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") === item.digest
  )
    return { version: item.version, text: item[lang] };
}
