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

function randomNonce(n = 8) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < n; i++) s += chars[(Math.random() * chars.length) | 0];
  return s;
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

    const text  = data?.text;
    const key   = data?.key;
    let   nonce = data?.nonce || null;

    if (typeof text !== "string") return badRequest("Field 'text' (string) is required");
    if (typeof key  !== "string") return badRequest("Field 'key' (string) is required");
    if (!nonce) nonce = randomNonce(8);

    const plain = Buffer.from(text, "utf8");

    const hash = sha256Bytes(key + nonce);
    const seedU32 = (hash[0] << 24) | (hash[1] << 16) | (hash[2] << 8) | hash[3];

    const ks = makeKeystream(plain.length, seedU32);

    const cipherBytes = Buffer.alloc(plain.length);
    for (let i = 0; i < plain.length; i++) cipherBytes[i] = plain[i] ^ ks[i];

    const cipher = cipherBytes.toString("base64");
    return json(200, { cipher, nonce });
  } catch (err) {
    console.error("Unexpected error (encrypt):", err);
    return json(500, { message: "Internal Server Error" });
  }
};
