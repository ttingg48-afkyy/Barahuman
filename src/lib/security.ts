import crypto from "crypto";

const secret = () => {
  const value = process.env.TOKEN_SIGNING_SECRET;
  if (!value || value.length < 32) throw new Error("TOKEN_SIGNING_SECRET must be at least 32 characters.");
  return value;
};
export const randomKey = (prefix: string) => `${prefix}_${crypto.randomBytes(24).toString("hex")}`;
export const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

export function signPayload(payload: Record<string, unknown>) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function readPayload<T>(token: string): T | null {
  try {
    const [body, sig] = token.split(".");
    if (!body || !sig) return null;
    const expected = crypto.createHmac("sha256", secret()).update(body).digest();
    const actual = Buffer.from(sig, "base64url");
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    const value = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof value.exp !== "number" || value.exp < Date.now()) return null;
    return value as T;
  } catch { return null; }
}
export function getHostname(value: string) {
  try { return new URL(value).hostname.toLowerCase(); } catch { return ""; }
}