import { validProof } from "./proof.js";

const statuses = new Set([
  "pending",
  "researching",
  "review",
  "published",
  "rejected",
]);
const allowedOrigin = (value) =>
  value === "https://dankezo.github.io" ||
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(value);
const hash = (value) =>
  crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
const accepted = () => Response.json({ ok: true }, { status: 202 });
const error = (status, message) =>
  Response.json({ error: message }, { status });

async function authorized(header, token) {
  if (!token || !header || header.length > 2048) return false;
  const [actual, expected] = await Promise.all([
    hash(header),
    hash("Bearer " + token),
  ]);
  return crypto.subtle.timingSafeEqual(actual, expected);
}

async function readBody(request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return error(415, "Expected application/json");
  }
  const size = 12 * 1024;
  if (Number(request.headers.get("content-length")) > size)
    return error(413, "Body too large");
  if (!request.body) return error(400, "Missing body");
  const data = new Uint8Array(size);
  let offset = 0;
  for await (const chunk of request.body) {
    if (offset + chunk.length > size) return error(413, "Body too large");
    data.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    const body = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        data.subarray(0, offset),
      ),
    );
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {}
  return error(400, "Invalid JSON");
}

// Never fetch submissions. A separate editorial process must verify DNS and permissions
// before accessing a source, including each hop of a redirect.
function normalize(raw) {
  if (typeof raw !== "string" || raw.length > 2048) return null;
  const text = raw.trim();
  if (!/^https:\/\//i.test(text) || /[\s\\\x00-\x1f\x7f]/.test(text))
    return null;
  const url = URL.parse(text);
  if (
    !url ||
    url.username ||
    url.password ||
    url.port ||
    url.href.length > 2048
  )
    return null;
  if (
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*$/.test(
      url.hostname,
    )
  )
    return null;
  if (/\.(?:localhost|internal|local|lan|home|onion)$/.test(url.hostname))
    return null;
  return url.href;
}

async function verifyVisitor(body, secret, ip, origin) {
  if (!origin) return false;
  if (!secret) return validProof(body.url, body.proof);
  const token = body.turnstileToken;
  if (typeof token !== "string" || !token.length || token.length > 2048)
    return false;
  const reply = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!reply.ok) return false;
  const result = await reply.json();
  return (
    result.success === true && result.hostname === new URL(origin).hostname
  );
}

async function submit(request, env, body, editor, origin) {
  const url = normalize(body.url);
  const { name = "", reason = "" } = body;
  if (
    !url ||
    typeof name !== "string" ||
    name.length > 100 ||
    typeof reason !== "string" ||
    reason.length > 500 ||
    /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(name + reason)
  )
    return error(400, "Invalid URL, name or reason");
  const insert =
    "INSERT INTO requests (id, url, name, reason) SELECT ?, ?, ?, ? ";
  const values = [crypto.randomUUID(), url, name.trim(), reason.trim()];
  const db = env.DB;
  if (editor) {
    await db
      .prepare(insert + "WHERE true ON CONFLICT(url) DO NOTHING")
      .bind(...values)
      .run();
    return accepted();
  }
  const ip = request.headers.get("cf-connecting-ip") || "local";
  if (!(await verifyVisitor(body, env.TURNSTILE_SECRET, ip, origin)))
    return error(403, "Verification failed");

  // Use hourly pseudonyms only. D1 batches are atomic, including concurrent submissions.
  const hour = Math.floor(Date.now() / 3600000);
  const key = new Uint8Array(
    await hash([env.EXPERZ_TOKEN, hour, ip].join("\n")),
  ).join(".");
  const [, limit] = await db.batch([
    db.prepare("DELETE FROM visitor_limits WHERE hour < ?").bind(hour),
    db
      .prepare(
        "INSERT INTO visitor_limits (bucket,hour,count) VALUES (?,?,1) " +
          "ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count",
      )
      .bind(key, hour),
    db
      .prepare(
        insert +
          "WHERE (SELECT count FROM visitor_limits WHERE bucket=?) <= 6 " +
          "ON CONFLICT(url) DO NOTHING",
      )
      .bind(...values, key),
  ]);
  return limit.results[0].count <= 6
    ? accepted()
    : error(429, "Hourly limit reached");
}

async function handle(request, env, origin) {
  const { pathname } = new URL(request.url);
  const { method } = request;
  const item = pathname.match(/^\/requests\/([a-z0-9_-]{1,128})$/i);
  if (!item && pathname !== "/requests") return error(404, "Not found");
  if (method === "OPTIONS") return new Response(null, { status: 204 });
  const header = request.headers.get("authorization");
  const editor = await authorized(header, env.EXPERZ_TOKEN);
  if (!editor && (header !== null || method !== "POST" || item))
    return error(401, "Unauthorized");
  if (!item && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, url, name, reason, status, created_at FROM requests ORDER BY created_at DESC, rowid DESC",
    ).all();
    return Response.json({ requests: results });
  }
  if (method !== (item ? "PATCH" : "POST"))
    return error(405, "Method not allowed");
  const body = await readBody(request);
  if (body instanceof Response) return body;
  if (!item) return submit(request, env, body, editor, origin);
  if (!statuses.has(body.status)) return error(400, "Invalid status");
  const { meta } = await env.DB.prepare(
    "UPDATE requests SET status=? WHERE id=?",
  )
    .bind(body.status, item[1])
    .run();
  return meta.changes ? Response.json({ ok: true }) : error(404, "Not found");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin");
    if (origin !== null && !allowedOrigin(origin))
      return error(403, "Invalid origin");
    let response;
    try {
      response = await handle(request, env, origin);
    } catch {
      response = error(503, "Queue unavailable");
    }
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Vary", "Origin");
    if (origin) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set(
        "Access-Control-Allow-Methods",
        "POST,GET,PATCH,OPTIONS",
      );
      response.headers.set(
        "Access-Control-Allow-Headers",
        "Content-Type,Authorization",
      );
    }
    return response;
  },
};
