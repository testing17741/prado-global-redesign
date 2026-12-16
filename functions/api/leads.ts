import type { PagesFunction } from "@cloudflare/workers-types";
import { clean, clientIp, jsonError, rateLimit, sendEmail, validEmail } from "../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  try {
    if (!(await rateLimit(env, `lead:${clientIp(request)}`, 5, 3600))) {
      return jsonError("Too many enquiries from this network. Please try again later.", 429);
    }
    const b = await request.json<any>();
    const email = clean(b.email, 200).toLowerCase();
    if (!b.name || !b.phone || !validEmail(email)) return jsonError("Please provide a name, email and phone number.");
    if (b.consent !== true) return jsonError("Consent to the privacy policy is required.", 400);

    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    const service = clean(b.service, 120);
    await env.DB.prepare(
      "INSERT INTO leads (id, name, email, phone, company, service, message, status, priority, source, consent, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      id, clean(b.name, 150), email, clean(b.phone, 40), clean(b.company, 150), service,
      clean(b.message, 4000), "new", "normal", clean(b.source, 200), 1, new Date().toISOString()
    ).run();

    await sendEmail(env, [env.NOTIFY_EMAIL || email, email], `Enquiry ${id} — ${service || "Prado Global"}`,
      `<h2>New enquiry</h2><p><b>Name:</b> ${clean(b.name, 150)}</p><p><b>Email:</b> ${email}</p><p><b>Phone:</b> ${clean(b.phone, 40)}</p><p><b>Service:</b> ${service}</p><p><b>Message:</b> ${clean(b.message, 4000)}</p>`);

    return Response.json({ id }, { status: 201 });
  } catch (e: any) {
    return jsonError(e.message || "Could not save enquiry", 500);
  }
};
