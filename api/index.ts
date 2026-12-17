import type { VercelRequest, VercelResponse } from "@vercel/node";
import { get, put } from "@vercel/blob";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/* ========================= storage ========================= */
type DB = {
  content?: any;
  leads?: any[];
  orders?: any[];
  activity?: any[];
  authCodes?: Record<string, { codeHash: string; expiresAt: number; attempts: number }>;
  sessions?: Record<string, { email: string; expiresAt: number }>;
  rateLimits?: Record<string, { count: number; expiresAt: number }>;
};
const KEY = "db.json";
let cache: { data: DB; at: number } | null = null;

async function readDB(): Promise<DB> {
  if (cache && Date.now() - cache.at < 1500) return cache.data;
  let data: DB = {};
  try {
    const res = await get(KEY, { access: "private", useCache: false });
    if (res) data = JSON.parse(await new Response(res.stream).text());
  } catch { data = {}; }
  cache = { data, at: Date.now() };
  return data;
}
async function writeDB(data: DB) {
  await put(KEY, JSON.stringify(data), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  cache = { data, at: Date.now() };
}
async function updateDB<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const db = await readDB();
  const result = await fn(db);
  await writeDB(db);
  return result;
}
async function rateLimit(key: string, limit: number, windowSec: number) {
  const db = await readDB();
  const now = Date.now();
  const id = `${key}:${Math.floor(now / (windowSec * 1000))}`;
  const rec = db.rateLimits?.[id];
  const count = (rec && rec.expiresAt > now ? rec.count : 0) + 1;
  if (count > limit) return false;
  db.rateLimits = { ...(db.rateLimits || {}), [id]: { count, expiresAt: now + windowSec * 1000 } };
  await writeDB(db);
  return true;
}

/* ========================= auth helpers ========================= */
const SUPER_ADMIN_EMAIL = "admin@esitesz.com";
const LOCKED = {
  site: { developedBy: "esitesz", developedByUrl: "https://esitesz.com" },
  settings: { superAdminEmail: SUPER_ADMIN_EMAIL, teamEmails: [] as string[], adminPath: "pgl-console" },
};
const secret = () => process.env.SESSION_SECRET || "prado-dev-secret-change-me";
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

function signToken(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
function verifyToken(token?: string): any | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}
function parseCookies(header?: string) {
  const out: Record<string, string> = {};
  (header || "").split(";").forEach((part) => {
    const [k, ...v] = part.trim().split("=");
    if (k) { try { out[k] = decodeURIComponent(v.join("=")); } catch { out[k] = v.join("="); } }
  });
  return out;
}
function clientIp(req: VercelRequest) {
  return String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
}
function clean(value: unknown, max = 2000) {
  return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);
}
function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length < 200;
}
async function allowedEmails() {
  const base = (process.env.ADMIN_EMAILS || "info@pradoglobal.in").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const db = await readDB();
  const team = Array.isArray(db.content?.settings?.teamEmails) ? db.content.settings.teamEmails : [];
  base.push(...team.map((s: unknown) => String(s).trim().toLowerCase()).filter(Boolean));
  if (!base.includes(SUPER_ADMIN_EMAIL)) base.unshift(SUPER_ADMIN_EMAIL);
  return [...new Set(base)];
}
const isSuperAdmin = async (email?: string | null) => !!email && email.toLowerCase() === SUPER_ADMIN_EMAIL;
async function isAdmin(req: VercelRequest) {
  const token = parseCookies(req.headers.cookie)["prado_session"];
  const payload = verifyToken(token);
  if (!payload?.email) return null;
  if (!(await allowedEmails()).includes(payload.email.toLowerCase())) return null;
  const db = await readDB();
  const session = db.sessions?.[sha256(token!)];
  if (!session || session.expiresAt < Date.now()) return null;
  return payload.email as string;
}
async function sendEmail(to: string[], subject: string, html: string) {
  const webhook = process.env.EMAIL_WEBHOOK_URL || process.env.APPS_SCRIPT_URL;
  if (webhook) {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: process.env.EMAIL_API_SECRET || process.env.APPS_SCRIPT_SECRET || "", to, subject, html }),
    }).catch(() => {});
    return;
  }
  if (!process.env.RESEND_API_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.FROM_EMAIL || "Prado Global <onboarding@resend.dev>", to, subject, html }),
  }).catch(() => {});
}

/* ========================= routes ========================= */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const path = (req.query?.path ? "/api/" + String(req.query.path).replace(/\/$/, "") : new URL(req.url || "/", "http://localhost").pathname.replace(/\/$/, ""));
  const body = req.body || {};

  try {
    /* content */
    if (path === "/api/content") {
      if (req.method === "GET") return res.json((await readDB()).content || {});
      if (req.method !== "PUT") return res.status(405).json({ error: "Method not allowed" });
      const email = await isAdmin(req);
      if (!email) return res.status(401).json({ error: "Unauthorized" });
      const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
      if (raw.length > 250000) return res.status(413).json({ error: "Content too large." });
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return res.status(400).json({ error: "Invalid content." });
      if (!parsed.settings || typeof parsed.settings !== "object" || Array.isArray(parsed.settings)) parsed.settings = {};
      parsed.settings.superAdminEmail = SUPER_ADMIN_EMAIL;
      if (!(await isSuperAdmin(email))) {
        const existing = (await readDB()).content || {};
        if (parsed.site) {
          parsed.site.developedBy = existing.site?.developedBy ?? LOCKED.site.developedBy;
          parsed.site.developedByUrl = existing.site?.developedByUrl ?? LOCKED.site.developedByUrl;
        }
        parsed.settings.superAdminEmail = existing.settings?.superAdminEmail ?? SUPER_ADMIN_EMAIL;
        parsed.settings.teamEmails = existing.settings?.teamEmails ?? LOCKED.settings.teamEmails;
        parsed.settings.adminPath = existing.settings?.adminPath ?? LOCKED.settings.adminPath;
      }
      await updateDB((db) => {
        db.content = parsed;
        db.activity = [{ id: crypto.randomUUID(), action: "Content", detail: `${email} updated site content`, at: new Date().toISOString() }, ...(db.activity || [])].slice(0, 100);
      });
      return res.json({ ok: true });
    }

    /* leads */
    if (path === "/api/leads" && req.method === "POST") {
      if (!(await rateLimit(`lead:${clientIp(req)}`, 5, 3600))) return res.status(429).json({ error: "Too many enquiries. Try again later." });
      const email = clean(body.email, 200).toLowerCase();
      if (!body.name || !body.phone || !validEmail(email)) return res.status(400).json({ error: "Name, email and phone are required." });
      if (body.consent !== true) return res.status(400).json({ error: "Privacy consent is required." });
      const id = crypto.randomUUID().slice(0, 8).toUpperCase();
      const service = clean(body.service, 120);
      await updateDB((db) => {
        db.leads = [{
          id, name: clean(body.name, 150), email, phone: clean(body.phone, 40),
          company: clean(body.company, 150), service, message: clean(body.message, 4000),
          status: "new", priority: "normal", source: clean(body.source, 200), consent: 1,
          createdAt: new Date().toISOString(),
        }, ...(db.leads || [])];
      });
      await sendEmail([process.env.NOTIFY_EMAIL || email, email], `Enquiry ${id} — ${service || "Prado Global"}`,
        `<h2>New enquiry</h2><p><b>Name:</b> ${clean(body.name, 150)}</p><p><b>Email:</b> ${email}</p><p><b>Phone:</b> ${clean(body.phone, 40)}</p><p><b>Service:</b> ${service}</p><p><b>Message:</b> ${clean(body.message, 4000)}</p>`);
      return res.status(201).json({ id });
    }

    /* orders */
    if (path === "/api/orders" && req.method === "POST") {
      if (!(await rateLimit(`order:${clientIp(req)}`, 5, 3600))) return res.status(429).json({ error: "Too many order requests. Try again later." });
      const email = clean(body.email, 200).toLowerCase();
      if (!body.name || !validEmail(email) || !Array.isArray(body.items) || !body.items.length) {
        return res.status(400).json({ error: "Name, email and at least one item are required." });
      }
      if (body.consent !== true) return res.status(400).json({ error: "Privacy consent is required." });
      const items = body.items.slice(0, 20).map((i: any) => ({
        name: clean(i.name, 120), unit: clean(i.unit, 60),
        qty: Math.min(10000, Math.max(1, Number(i.qty) || 1)),
      }));
      const id = crypto.randomUUID().slice(0, 8).toUpperCase();
      await updateDB((db) => {
        db.orders = [{
          id, name: clean(body.name, 150), email, phone: clean(body.phone, 40), items,
          message: clean(body.message, 4000), consent: 1, status: "pending",
          createdAt: new Date().toISOString(),
        }, ...(db.orders || [])];
      });
      await sendEmail([process.env.NOTIFY_EMAIL || email, email], `Order enquiry ${id} — ${clean(body.name, 150)}`,
        `<h2>New order enquiry</h2><p><b>Name:</b> ${clean(body.name, 150)}</p><p><b>Email:</b> ${email}</p><p><b>Items:</b> ${items.map((i: any) => `${i.name} x ${i.qty}`).join(", ")}</p>`);
      return res.status(201).json({ id });
    }

    /* auth: request code */
    if (path === "/api/auth/request" && req.method === "POST") {
      if (!(await rateLimit(`auth:request:${clientIp(req)}`, 5, 900))) return res.status(429).json({ error: "Too many requests. Try again in 15 minutes." });
      const email = clean(body.email, 200).toLowerCase();
      if (!validEmail(email)) return res.status(400).json({ error: "Enter a valid email." });
      if (!(await allowedEmails()).includes(email)) return res.status(403).json({ error: "This email is not authorised." });
      const code = String(Math.floor(100000 + Math.random() * 900000));
      await updateDB((db) => {
        db.authCodes = { ...(db.authCodes || {}), [email]: { codeHash: sha256(`${code}:${secret()}`), expiresAt: Date.now() + 600000, attempts: 0 } };
      });
      await sendEmail([email], "Your Prado Global console code", `<h2>Sign-in code</h2><p>Your code is <strong>${code}</strong>. It expires in 10 minutes.</p>`);
      const out: any = { ok: true };
      const host = String(req.headers.host || "");
      if (process.env.DEV_MODE === "true" && (host.startsWith("localhost") || host.startsWith("127.0.0.1"))) out.devCode = code;
      return res.json(out);
    }

    /* auth: verify code */
    if (path === "/api/auth/verify" && req.method === "POST") {
      if (!(await rateLimit(`auth:verify:${clientIp(req)}`, 10, 900))) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
      const email = clean(body.email, 200).toLowerCase();
      const code = clean(body.code, 6);
      if (!/^\d{6}$/.test(code)) return res.status(400).json({ error: "Enter the 6-digit code." });
      if (!(await allowedEmails()).includes(email)) return res.status(403).json({ error: "Not authorised." });
      const fallback = process.env.ADMIN_FALLBACK_CODE;
      const useFallback = !!fallback && email === SUPER_ADMIN_EMAIL && code === fallback;
      if (!useFallback) {
        const db = await readDB();
        const row = db.authCodes?.[email];
        if (!row || row.expiresAt < Date.now()) return res.status(400).json({ error: "Code expired. Request a new one." });
        if (row.attempts >= 5) return res.status(429).json({ error: "Too many wrong codes. Request a new one." });
        if (sha256(`${code}:${secret()}`) !== row.codeHash) {
          await updateDB((d) => { if (d.authCodes?.[email]) d.authCodes[email].attempts += 1; });
          return res.status(400).json({ error: "Incorrect code." });
        }
      }
      const exp = Date.now() + 7 * 86400000;
      const token = signToken({ email, exp });
      await updateDB((d) => {
        delete d.authCodes?.[email];
        d.sessions = { ...(d.sessions || {}), [sha256(token)]: { email, expiresAt: exp } };
      });
      const secure = String(req.headers["x-forwarded-proto"] || "").includes("https") ? "Secure; " : "";
      res.setHeader("Set-Cookie", `prado_session=${encodeURIComponent(token)}; Path=/; HttpOnly; ${secure}SameSite=Strict; Max-Age=${7 * 86400}`);
      return res.json({ ok: true, email, role: (await isSuperAdmin(email)) ? "superadmin" : "team" });
    }

    /* auth: me / logout */
    if (path === "/api/auth/me" && req.method === "GET") {
      const email = await isAdmin(req);
      if (!email) return res.status(401).json({ error: "Unauthorized" });
      return res.json({ email, role: (await isSuperAdmin(email)) ? "superadmin" : "team" });
    }
    if (path === "/api/auth/logout" && req.method === "POST") {
      const token = parseCookies(req.headers.cookie)["prado_session"];
      if (token) await updateDB((db) => { delete db.sessions?.[sha256(token)]; }).catch(() => {});
      res.setHeader("Set-Cookie", "prado_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Strict");
      return res.json({ ok: true });
    }

    /* admin data */
    if (path === "/api/admin/data" && req.method === "GET") {
      if (!(await isAdmin(req))) return res.status(401).json({ error: "Unauthorized" });
      const db = await readDB();
      return res.json({ leads: db.leads || [], orders: db.orders || [], activity: db.activity || [] });
    }

    /* admin update */
    if (path === "/api/admin/update" && req.method === "POST") {
      const email = await isAdmin(req);
      if (!email) return res.status(401).json({ error: "Unauthorized" });
      const type = body.type === "lead" ? "leads" : body.type === "order" ? "orders" : "";
      if (!type) return res.status(400).json({ error: "Invalid record type." });
      const fields = body.type === "lead" ? ["status", "priority", "assignee", "notes"] : ["status"];
      const entries = Object.entries(body.patch || {}).filter(([k]) => fields.includes(k));
      if (!entries.length) return res.status(400).json({ error: "Nothing to update." });
      if (body.patch.status && !["new", "contacted", "quoted", "won", "lost", "pending", "processing", "completed"].includes(body.patch.status)) {
        return res.status(400).json({ error: "Invalid status." });
      }
      await updateDB((db) => {
        const list = db[type as "leads" | "orders"] || [];
        const target = list.find((r: any) => r.id === clean(body.id, 40));
        if (!target) return;
        for (const [k, v] of entries) target[k] = clean(v, k === "notes" || k === "assignee" ? 2000 : 100);
        db.activity = [{ id: crypto.randomUUID(), action: "Update", detail: `${email} updated ${body.type} ${body.id}`, at: new Date().toISOString() }, ...(db.activity || [])].slice(0, 100);
      });
      return res.json({ ok: true });
    }

    return res.status(404).json({ error: "Not found" });
  } catch (e: any) {
    return res.status(500).json({ error: e?.message || "Server error" });
  }
}
