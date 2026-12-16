import type { PagesFunction } from "@cloudflare/workers-types";
import { clean, isAdmin, jsonError } from "../../lib/helpers";

const allowed: Record<string, string[]> = {
  lead: ["status", "priority", "assignee", "notes"],
  order: ["status"],
};
const statuses: Record<string, string[]> = {
  lead: ["new", "contacted", "quoted", "won", "lost"],
  order: ["pending", "processing", "completed"],
};

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const email = await isAdmin(request, env);
  if (!email) return jsonError("Unauthorized", 401);
  try {
    const body = await request.json<any>();
    const type = body.type === "lead" ? "leads" : body.type === "order" ? "orders" : "";
    if (!type) return jsonError("Invalid record type.");
    const patch = body.patch || {};
    const fields = allowed[body.type];
    const entries = Object.entries(patch).filter(([k]) => fields.includes(k));
    if (!entries.length) return jsonError("Nothing to update.");
    if (patch.status && !statuses[body.type].includes(patch.status)) return jsonError("Invalid status.");
    if (patch.priority && !["normal", "high"].includes(patch.priority)) return jsonError("Invalid priority.");

    const sets = entries.map(([k]) => `${k} = ?`).join(", ");
    const values = entries.map(([, v]) => clean(v, kSize(v)));
    await env.DB.prepare(`UPDATE ${type} SET ${sets} WHERE id = ?`).bind(...values, clean(body.id, 40)).run();

    await env.DB.prepare("INSERT INTO activity (id, action, detail, at) VALUES (?,?,?,?)")
      .bind(crypto.randomUUID(), "Update", `${email} updated ${body.type} ${body.id}`, new Date().toISOString()).run().catch(() => {});
    return Response.json({ ok: true });
  } catch (e: any) {
    return jsonError(e.message, 500);
  }
};

function kSize(v: unknown) {
  return typeof v === "string" && v.length > 500 ? 2000 : 100;
}
