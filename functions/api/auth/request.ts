import type { PagesFunction } from "@cloudflare/workers-types";
import { allowedEmails, clean, emailWebhookUrl, getSecret, jsonError, rateLimit, sendEmail, sha256, clientIp, validEmail } from "../../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  try {
    if (!(await rateLimit(env, `auth:request:${clientIp(request)}`, 5, 900))) {
      return jsonError("Too many requests. Please try again in 15 minutes.", 429);
    }
    const body = await request.json<any>();
    const email = clean(body.email, 200).toLowerCase();
    if (!validEmail(email)) return jsonError("Enter a valid email address.");
    if (!(await allowedEmails(env)).includes(email)) return jsonError("This email is not authorised.", 403);

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const secret = getSecret(env, "SESSION_SECRET", "prado-dev-secret-change-me");
    await env.DB.prepare(
      "INSERT INTO auth_codes (email, code_hash, expires_at, attempts) VALUES (?,?,?,0) ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0"
    ).bind(email, await sha256(`${code}:${secret}`), Date.now() + 600000).run();

    await sendEmail(env, [email], "Your Prado Global console code", `<h2>Sign-in code</h2><p>Your code is <strong>${code}</strong>. It expires in 10 minutes. If you did not request this, ignore this email.</p>`);

    const response: any = { ok: true };
    const host = new URL(request.url).hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1";
    if (env.DEV_MODE === "true" && isLocal && !env.RESEND_API_KEY && !emailWebhookUrl(env)) response.devCode = code;
    return Response.json(response);
  } catch (e: any) {
    return jsonError(e.message || "Request failed", 500);
  }
};
