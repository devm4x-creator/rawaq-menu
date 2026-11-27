// Password login for the owner page. The password lives only in the ADMIN_PASSWORD
// environment variable. A successful login sets an HttpOnly cookie holding an expiry
// timestamp signed with HMAC; changing ADMIN_PASSWORD signs everyone out.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

const COOKIE = "rawaq_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

function secret() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw Object.assign(new Error("ADMIN_PASSWORD is not set"), { status: 500 });
  return createHash("sha256").update(`rawaq-admin|${pw}|${process.env.SUPABASE_SERVICE_ROLE_KEY || ""}`).digest();
}
const sign = value => createHmac("sha256", secret()).update(value).digest("base64url");

function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw Object.assign(new Error("ADMIN_PASSWORD is not set"), { status: 500 });
  return typeof input === "string" && input.length > 0 && safeEqual(input, pw);
}

function cookieAttrs(req, maxAge) {
  const secure = (req.headers["x-forwarded-proto"] || "").includes("https") || process.env.VERCEL ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function setSession(req, res) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  res.setHeader("Set-Cookie", `${COOKIE}=${exp}.${sign(exp)}; ${cookieAttrs(req, MAX_AGE)}`);
}
export function clearSession(req, res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; ${cookieAttrs(req, 0)}`);
}

export function isAuthed(req) {
  const raw = (req.headers.cookie || "").split(/;\s*/).find(c => c.startsWith(COOKIE + "="));
  if (!raw) return false;
  const [exp, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  try { return safeEqual(sig, sign(exp)); } catch { return false; }
}
