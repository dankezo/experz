// Shared by the browser and Worker. Bind work to one URL to make reuse unhelpful.
const encoder = new TextEncoder();
export async function validProof(url, proof) {
  const { time, nonce } = proof || {};
  if (!Number.isSafeInteger(time) || !Number.isSafeInteger(nonce) || nonce < 0)
    return false;
  const age = Date.now() - time;
  if (age < -60_000 || age > 600_000) return false;
  const bytes = encoder.encode(
    "experz:" + time + ":" + nonce + ":" + url.trim(),
  );
  return (
    new DataView(await crypto.subtle.digest("SHA-256", bytes)).getUint16(0) ===
    0
  );
}

export async function solveProof(url) {
  const time = Date.now();
  // Batch native Web Crypto calls. Limit concurrency and yield between batches.
  for (let base = 0; Date.now() - time < 30_000; base += 128) {
    const batch = Array.from({ length: 128 }, (_, i) =>
      validProof(url, { time, nonce: base + i }),
    );
    const offset = (await Promise.all(batch)).indexOf(true);
    if (offset !== -1) return { time, nonce: base + offset };
  }
  throw new Error("Request verification timed out");
}
