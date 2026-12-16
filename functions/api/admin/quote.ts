import type { PagesFunction } from "@cloudflare/workers-types";
import { clean, isAdmin, jsonError } from "../../lib/helpers";

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const email = await isAdmin(request, env);
  if (!email) return jsonError("Unauthorized", 401);
  try {
    const b = await request.json<any>();
    if (!b.customer || !b.email || !Array.isArray(b.items) || !b.items.length) return jsonError("Missing quotation details.");
    const id = clean(b.id, 20) || crypto.randomUUID().slice(0, 8).toUpperCase();
    const items = b.items.slice(0, 20).map((i: any) => ({
      name: clean(i.name, 120), qty: Math.min(100000, Math.max(1, Number(i.qty) || 1)),
      unit: clean(i.unit, 60), rate: clean(i.rate, 60),
    }));
    const validUntil = new Date(Date.now() + Math.min(90, Math.max(1, Number(b.validDays) || 15)) * 86400000).toISOString();
    await env.DB.prepare("INSERT INTO quotations (id, customer, email, items, notes, valid_until, created_at) VALUES (?,?,?,?,?,?,?)")
      .bind(id, clean(b.customer, 150), clean(b.email, 200), JSON.stringify(items), clean(b.notes, 2000), validUntil, new Date().toISOString()).run();
    await env.DB.prepare("INSERT INTO activity (id, action, detail, at) VALUES (?,?,?,?)")
      .bind(crypto.randomUUID(), "Quotation", `${email} created ${id} for ${b.customer}`, new Date().toISOString()).run().catch(() => {});
    return Response.json({ id }, { status: 201 });
  } catch (e: any) {
    return jsonError(e.message, 500);
  }
};
