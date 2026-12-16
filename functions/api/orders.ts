import type { PagesFunction } from "@cloudflare/workers-types";
import { clean, clientIp, jsonError, rateLimit, sendEmail, validEmail } from "../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  try {
    if (!(await rateLimit(env, `order:${clientIp(request)}`, 5, 3600))) {
      return jsonError("Too many order requests. Please try again later.", 429);
    }
    const b = await request.json<any>();
    const email = clean(b.email, 200).toLowerCase();
    if (!b.name || !validEmail(email) || !Array.isArray(b.items) || !b.items.length) {
      return jsonError("Please provide your name, email and at least one item.");
    }
    if (b.consent !== true) return jsonError("Consent to the privacy policy is required.", 400);

    const items = b.items.slice(0, 20).map((i: any) => ({
      name: clean(i.name, 120), unit: clean(i.unit, 60),
      qty: Math.min(10000, Math.max(1, Number(i.qty) || 1)),
    }));
    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    await env.DB.prepare(
      "INSERT INTO orders (id, name, email, phone, items, message, consent, status, created_at) VALUES (?,?,?,?,?,?,?,?,?)"
    ).bind(
      id, clean(b.name, 150), email, clean(b.phone, 40), JSON.stringify(items),
      clean(b.message, 4000), 1, "pending", new Date().toISOString()
    ).run();

    await sendEmail(env, [env.NOTIFY_EMAIL || email, email], `Order enquiry ${id} — ${clean(b.name, 150)}`,
      `<h2>New order enquiry</h2><p><b>Name:</b> ${clean(b.name, 150)}</p><p><b>Email:</b> ${email}</p><p><b>Items:</b> ${items.map((i: any) => `${i.name} x ${i.qty}`).join(", ")}</p>`);

    return Response.json({ id }, { status: 201 });
  } catch (e: any) {
    return jsonError(e.message || "Could not save order", 500);
  }
};
