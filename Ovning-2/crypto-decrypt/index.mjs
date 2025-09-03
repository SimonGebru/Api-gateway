import { createHash } from "node:crypto";

function xorshift32(seed) {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17; x >>>= 0;
    x ^= x << 5;  x >>>= 0;
    return x >>> 0;
  };
}

function sha256Bytes(input) {
  return createHash("sha256").update(input).digest();
}

function makeKeystream(len, seedU32) {
  const next = xorshift32(seedU32);
  const out = Buffer.alloc(len);
  let cache = 0, remain = 0;
  for (let i = 0; i < len; i++) {
    if (remain === 0) { cache = next(); remain = 4; }
    out[i] = cache & 0xff;
    cache >>>= 8;
    remain--;
  }
  return out;
}

function json(status, obj) {
  return {
    statusCode: status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(obj),
  };
}
const badRequest = (m) => json(400, { message: m });

export const handler = async (event) => {
  try {
    let data = null;
    try { data = event?.body ? JSON.parse(event.body) : null; }
    catch { return badRequest("Invalid JSON body"); }

    const cipher = data?.cipher;
    const key    = data?.key;
    const nonce  = data?.nonce;

    if (typeof cipher !== "string") return badRequest("Field 'cipher' (base64 string) is required");
    if (typeof key    !== "string") return badRequest("Field 'key' (string) is required");
    if (typeof nonce  !== "string") return badRequest("Field 'nonce' (string) is required");

    let cipherBytes;
    try { cipherBytes = Buffer.from(cipher, "base64"); }
    catch { return badRequest("Field 'cipher' must be base64"); }

    const hash = sha256Bytes(key + nonce);
    const seedU32 = (hash[0] << 24) | (hash[1] << 16) | (hash[2] << 8) | hash[3];

    const ks = makeKeystream(cipherBytes.length, seedU32);

    const plain = Buffer.alloc(cipherBytes.length);
    for (let i = 0; i < cipherBytes.length; i++) plain[i] = cipherBytes[i] ^ ks[i];

    return json(200, { text: plain.toString("utf8") });
  } catch (err) {
    console.error("Unexpected error (decrypt):", err);
    return json(500, { message: "Internal Server Error" });
  }
};