import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { solveProof, validProof } from "./proof.js";

const origin = "https://dankezo.github.io";
const url = "https://example.org/public-article";
const token = "test-only";
const editor = { authorization: "Bearer " + token };
const config = JSON.parse(
  readFileSync(new URL("wrangler.jsonc", import.meta.url)),
);
const schema = readFileSync(new URL("schema.sql", import.meta.url), "utf8");

async function inbox(t, overrides = {}) {
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: [config.main, "proof.js"].map((name) => ({
        type: "ESModule",
        path: fileURLToPath(new URL(name, import.meta.url)),
      })),
      modulesRoot: fileURLToPath(new URL(".", import.meta.url)),
      compatibilityDate: config.compatibility_date,
      d1Databases: ["DB"],
      bindings: { EXPERZ_TOKEN: token, ...overrides },
      outboundService(request) {
        // All outbound traffic is intercepted, including accidental source fetches.
        assert.equal(
          request.url,
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        );
        return Response.json({ success: true, hostname: "dankezo.github.io" });
      },
    }),
  );
  t.after(() => runtime.dispose());
  const db = await runtime.getD1Database("DB");
  for (const sql of schema.split(";").filter((s) => s.trim()))
    await db.prepare(sql).run();
  return async (method, body, headers = {}, suffix = "") => {
    const response = await runtime.dispatchFetch(
      "http://localhost/requests" + suffix,
      {
        method,
        headers: { "content-type": "application/json", ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
    );
    const data = response.status === 204 ? null : await response.json();
    return { status: response.status, headers: response.headers, data };
  };
}

test("private editor queue and concurrent idempotent writes", async (t) => {
  const call = await inbox(t);
  assert.equal((await call("GET")).status, 401);
  assert.equal(
    (await call("GET", undefined, { authorization: "Bearer invalid" })).status,
    401,
  );
  const input = { url, name: "Ada", reason: "Bài viết thử" };
  const results = await Promise.all([
    call("POST", input, editor),
    call("POST", input, editor),
  ]);
  assert.deepEqual(
    results.map((r) => r.status),
    [202, 202],
  );
  const all = await call("GET", undefined, editor);
  assert.equal(all.status, 200);
  assert.equal(all.data.requests.length, 1);
  const row = all.data.requests[0];
  assert.ok(row.id && Date.parse(row.created_at));
  assert.deepEqual(row, {
    ...input,
    id: row.id,
    created_at: row.created_at,
    status: "pending",
  });
  const suffix = "/" + row.id;
  assert.equal(
    (await call("PATCH", { status: "review" }, { origin }, suffix)).status,
    401,
  );
  assert.equal(
    (await call("PATCH", { status: "invalid" }, editor, suffix)).status,
    400,
  );
  assert.equal(
    (await call("PATCH", { status: "review" }, editor, "/no-match")).status,
    404,
  );
  for (const status of [
    "researching",
    "review",
    "published",
    "rejected",
    "pending",
  ]) {
    assert.equal((await call("PATCH", { status }, editor, suffix)).status, 200);
    assert.equal(
      (await call("GET", undefined, editor)).data.requests[0].status,
      status,
    );
  }
});

test("origin allowlist, malformed data, unsafe URLs and bounded bodies", async (t) => {
  const call = await inbox(t);
  for (const site of [
    origin,
    "http://localhost:4321",
    "http://127.0.0.1:5678",
  ]) {
    const res = await call("OPTIONS", undefined, { origin: site });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("access-control-allow-origin"), site);
  }
  const blocked = await call(
    "POST",
    { url },
    { origin: origin + ".example", ...editor },
  );
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get("access-control-allow-origin"), null);
  for (const invalid of [
    null,
    [],
    {},
    { url: 1 },
    { url, name: "x".repeat(101) },
    { url, reason: "x".repeat(501) },
    ...[
      "file:///tmp",
      "http://example.org",
      "https://127.0.0.1",
      "https://[::1]",
      "https://server.local",
      "https://user:pass@example.org",
      "https://example.org:8000",
    ].map((url) => ({ url })),
  ]) {
    assert.equal(
      (await call("POST", invalid, editor)).status,
      400,
      JSON.stringify(invalid),
    );
  }
  assert.equal(
    (await call("POST", { url, reason: "x".repeat(13000) }, editor)).status,
    413,
  );
  assert.equal(
    (await call("POST", { url }, { ...editor, "content-type": "text/plain" }))
      .status,
    415,
  );
});

test("public proof of work, replay, expiry and per-visitor write limits", async (t) => {
  const call = await inbox(t);
  assert.equal((await call("POST", { url }, { origin })).status, 403);
  const proof = await solveProof(url);
  assert.equal(await validProof(url, proof), true);
  assert.equal(
    await validProof(url, { ...proof, time: Date.now() - 610000 }),
    false,
  );
  const body = { url, proof };
  for (let i = 0; i < 6; i++) {
    const response = await call("POST", body, { origin });
    assert.equal(response.status, 202);
    assert.deepEqual(response.data, { ok: true });
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  }
  assert.equal((await call("POST", body, { origin })).status, 429);
  assert.equal((await call("GET", undefined, editor)).data.requests.length, 1);
});

test("configured Turnstile only uses the verification service", async (t) => {
  const call = await inbox(t, { TURNSTILE_SECRET: "unit-test" });
  assert.equal((await call("POST", { url }, { origin })).status, 403);
  assert.equal(
    (await call("POST", { url, turnstileToken: "fake" }, { origin })).status,
    202,
  );
  assert.equal(
    (
      await call(
        "POST",
        { url, turnstileToken: "fake" },
        { origin: "http://localhost" },
      )
    ).status,
    403,
  );
});
