import type { PagesFunction } from "@cloudflare/workers-types";
import { isAdmin, jsonError } from "../../lib/helpers";

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return jsonError("Unauthorized", 401);
  try {
    const [leads, orders, quotations, activity] = await Promise.all([
      env.DB.prepare("SELECT * FROM leads ORDER BY created_at DESC").all(),
      env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC").all(),
      env.DB.prepare("SELECT * FROM quotations ORDER BY created_at DESC").all(),
      env.DB.prepare("SELECT * FROM activity ORDER BY at DESC LIMIT 100").all(),
    ]);
    const parseItems = (r: any) => ({ ...r, items: typeof r.items === "string" ? JSON.parse(r.items) : r.items });
    return Response.json({
      leads: leads.results,
      orders: orders.results.map(parseItems),
      quotations: quotations.results.map(parseItems),
      activity: activity.results,
    });
  } catch (e: any) {
    return jsonError(e.message, 500);
  }
};
