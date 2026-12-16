const encoder = new TextEncoder();

export function getSecret(env: any, key: string, fallback: string) {
  return env[key] || fallback;
}

export async function sha256(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function b64url(input: string) {
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64url(input: string) {
  const pad = input.length % 4 ? "=".repeat(4 - (input.length % 4)) : "";
  return atob(input.replace(/-/g, "+").replace(/_/g, "/") + pad);
}

export async function signToken(payload: object, secret: string) {
  const body = b64url(JSON.stringify(payload));
  const sig = await sha256(`${body}.${secret}`);
  return `${body}.${sig}`;
}

export async function verifyToken(token: string | undefined, secret: string): Promise<any | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await sha256(`${body}.${secret}`);
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(unb64url(body));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(header: string | null) {
  const out: Record<string, string> = {};
  (header || "").split(";").forEach((part) => {
    const [k, ...v] = part.trim().split("=");
    if (k) out[k] = decodeURIComponent(v.join("="));
  });
  return out;
}

export async function isAdmin(request: Request, env: any) {
  const secret = getSecret(env, "SESSION_SECRET", "prado-dev-secret-change-me");
  const token = parseCookies(request.headers.get("Cookie"))["prado_session"];
  const payload = await verifyToken(token, secret);
  if (!payload?.email) return null;
  if (!allowedEmails(env).includes(payload.email.toLowerCase())) return null;
  const row = await env.DB.prepare("SELECT 1 FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await sha256(token!), Date.now()).first().catch(() => null);
  return row ? payload.email : null;
}

export function allowedEmails(env: any) {
  return (env.ADMIN_EMAILS || "info@pradoglobal.in")
    .split(",").map((s: string) => s.trim().toLowerCase()).filter(Boolean);
}

export async function rateLimit(env: any, key: string, limit: number, windowSec: number) {
  try {
    const bucket = Math.floor(Date.now() / (windowSec * 1000));
    const id = `${key}:${bucket}`;
    const row = await env.DB.prepare("SELECT count FROM rate_limits WHERE id = ?").bind(id).first<any>();
    const count = (row?.count || 0) + 1;
    if (count > limit) return false;
    await env.DB.prepare(
      "INSERT INTO rate_limits (id, count, expires_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET count = excluded.count"
    ).bind(id, count, Date.now() + windowSec * 1000).run();
    return true;
  } catch {
    // If D1 is unavailable, fail closed on auth endpoints.
    return false;
  }
}

export function clientIp(request: Request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown";
}

export function clean(value: unknown, max = 2000) {
  return String(value ?? "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, max);
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length < 200;
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function sendEmail(env: any, to: string[], subject: string, html: string) {
  if (!env.RESEND_API_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.FROM_EMAIL || "Prado Global <onboarding@resend.dev>",
      to, subject, html,
    }),
  }).catch(() => {});
}
