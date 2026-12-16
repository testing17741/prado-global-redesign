import type { PagesFunction } from "@cloudflare/workers-types";
import { allowedEmails, clean, getSecret, isSuperAdmin, jsonError, rateLimit, sha256, signToken, clientIp } from "../../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  try {
    if (!(await rateLimit(env, `auth:verify:${clientIp(request)}`, 10, 900))) {
      return jsonError("Too many attempts. Please try again in 15 minutes.", 429);
    }
    const body = await request.json<any>();
    const email = clean(body.email, 200).toLowerCase();
    const code = clean(body.code, 6);
    if (!/^\d{6}$/.test(code)) return jsonError("Enter the 6-digit code.");
    if (!(await allowedEmails(env)).includes(email)) return jsonError("Not authorised.", 403);

    const row = await env.DB.prepare("SELECT * FROM auth_codes WHERE email = ?").bind(email).first<any>();
    if (!row || row.expires_at < Date.now()) return jsonError("Code expired. Request a new one.");
    if (row.attempts >= 5) return jsonError("Too many wrong codes. Request a new one.", 429);

    const secret = getSecret(env, "SESSION_SECRET", "prado-dev-secret-change-me");
    if ((await sha256(`${code}:${secret}`)) !== row.code_hash) {
      await env.DB.prepare("UPDATE auth_codes SET attempts = attempts + 1 WHERE email = ?").bind(email).run();
      return jsonError("Incorrect code.");
    }
    await env.DB.prepare("DELETE FROM auth_codes WHERE email = ?").bind(email).run();

    const exp = Date.now() + 7 * 86400000;
    const token = await signToken({ email, exp }, secret);
    await env.DB.prepare("INSERT INTO sessions (token_hash, email, expires_at) VALUES (?,?,?)")
      .bind(await sha256(token), email, exp).run();

    const url = new URL(request.url);
    const secure = url.protocol === "https:" ? "Secure; " : "";
    return Response.json({ ok: true, email, role: (await isSuperAdmin(email, env)) ? "superadmin" : "team" }, {
      headers: {
        "Set-Cookie": `prado_session=${encodeURIComponent(token)}; Path=/; HttpOnly; ${secure}SameSite=Strict; Max-Age=${7 * 86400}`,
      },
    });
  } catch (e: any) {
    return jsonError(e.message || "Verification failed", 500);
  }
};
