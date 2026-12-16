import type { PagesFunction } from "@cloudflare/workers-types";
import { isAdmin, isSuperAdmin, jsonError, LOCKED_CONTENT, SUPER_ADMIN_EMAIL } from "../lib/helpers";

export const onRequestGet: PagesFunction = async ({ env }) => {
  try {
    const row = await env.DB.prepare("SELECT value FROM site_content WHERE id = 'site'").first<any>();
    if (!row) return Response.json({}, { headers: { "Cache-Control": "public, max-age=60" } });
    return Response.json(JSON.parse(row.value), { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return Response.json({}, { headers: { "Cache-Control": "public, max-age=60" } });
  }
};

export const onRequestPut: PagesFunction = async ({ request, env }) => {
  const email = await isAdmin(request, env);
  if (!email) return jsonError("Unauthorized", 401);
  try {
    const raw = await request.text();
    if (raw.length > 250000) return jsonError("Content too large.", 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return jsonError("Invalid content.");
    if (!parsed.settings || typeof parsed.settings !== "object" || Array.isArray(parsed.settings)) parsed.settings = {};
    parsed.settings.superAdminEmail = SUPER_ADMIN_EMAIL;

    if (!(await isSuperAdmin(email, env))) {
      const existingRow = await env.DB.prepare("SELECT value FROM site_content WHERE id = 'site'").first<any>();
      const existing = existingRow ? JSON.parse(existingRow.value) : {};
      if (parsed.site) {
        parsed.site.developedBy = existing.site?.developedBy ?? LOCKED_CONTENT.site.developedBy;
        parsed.site.developedByUrl = existing.site?.developedByUrl ?? LOCKED_CONTENT.site.developedByUrl;
      }
      if (parsed.settings) {
        parsed.settings.superAdminEmail = existing.settings?.superAdminEmail ?? LOCKED_CONTENT.settings.superAdminEmail;
        parsed.settings.teamEmails = existing.settings?.teamEmails ?? LOCKED_CONTENT.settings.teamEmails;
        parsed.settings.adminPath = existing.settings?.adminPath ?? LOCKED_CONTENT.settings.adminPath;
      }
    }

    await env.DB.prepare(
      "INSERT INTO site_content (id, value, updated_at) VALUES ('site', ?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
    ).bind(JSON.stringify(parsed), new Date().toISOString()).run();
    await env.DB.prepare("INSERT INTO activity (id, action, detail, at) VALUES (?,?,?,?)")
      .bind(crypto.randomUUID(), "Content", `${email} updated site content`, new Date().toISOString()).run().catch(() => {});
    return Response.json({ ok: true });
  } catch (e: any) {
    return jsonError(e.message || "Invalid JSON", 400);
  }
};
