import { solveProof } from "../worker/proof.js";
const api =
  import.meta.env.PUBLIC_EXPERZ_API ||
  "https://experz-inbox.dannyphan190.workers.dev";
const sitekey = import.meta.env.PUBLIC_TURNSTILE_KEY;
type Widget = {
  render: (host: HTMLElement, props: Record<string, unknown>) => void;
};
async function challenge() {
  const w = window as Window & { turnstile?: Widget };
  if (!w.turnstile)
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.onload = () => resolve();
      s.onerror = reject;
      document.head.appendChild(s);
    });
  const host = document.createElement("div");
  document.querySelector("dialog form")!.append(host);
  try {
    return await new Promise<string>((resolve, reject) =>
      w.turnstile!.render(host, {
        sitekey,
        callback: resolve,
        "error-callback": reject,
        "timeout-callback": reject,
      }),
    );
  } finally {
    host.remove();
  }
}
export async function submit(data: FormData) {
  const url = String(data.get("url")).trim();
  const auth = sitekey
    ? { turnstileToken: await challenge() }
    : { proof: await solveProof(url) };
  const r = await fetch(api + "/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...Object.fromEntries(data), url, ...auth }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw Error("Queue unavailable");
}
