// Browser crypto helpers for PBKDF2 and AES-GCM
export async function deriveKeyFromPassword(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export function randomBytes(length: number): Uint8Array {
  const buf = new Uint8Array(length);
  crypto.getRandomValues(buf);
  return buf;
}

export async function encryptJson(json: unknown, key: CryptoKey, iv?: Uint8Array) {
  const ivLocal = iv ?? randomBytes(12);
  const data = new TextEncoder().encode(JSON.stringify(json));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: ivLocal }, key, data);
  return { iv: ivLocal, ciphertext: new Uint8Array(ct) };
}

export async function decryptJson<T>(ciphertext: Uint8Array, key: CryptoKey, iv: Uint8Array): Promise<T> {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
  const text = new TextDecoder().decode(pt);
  return JSON.parse(text) as T;
}

export function b64encode(data: Uint8Array): string {
  if (typeof window === "undefined") return Buffer.from(data).toString("base64");
  let binary = "";
  const len = data.byteLength;
  for (let i = 0; i < len; i++) binary += String.fromCharCode(data[i]);
  return btoa(binary);
}

export function b64decode(b64: string): Uint8Array {
  if (typeof window === "undefined") return new Uint8Array(Buffer.from(b64, "base64"));
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

