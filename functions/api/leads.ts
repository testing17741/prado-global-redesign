import type { PagesFunction } from "@cloudflare/workers-types";

type Env = {
  DB: D1Database;
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL?: string;
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = await request.json<any>();
    if (!body.name || !body.email || !body.phone) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    await env.DB.prepare(
      "INSERT INTO leads (id, name, email, phone, company, service, message, status, source, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      id, body.name, body.email, body.phone, body.company || "", body.service || "",
      body.message || "", "new", body.source || "", new Date().toISOString()
    ).run();

    // Email notification via Resend (optional — set RESEND_API_KEY secret)
    if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Prado Global <onboarding@resend.dev>",
          to: [env.NOTIFY_EMAIL, body.email],
          subject: `New enquiry #${id} — ${body.name}`,
          html: `<h2>New Prado Global enquiry</h2><p><b>Name:</b> ${body.name}</p><p><b>Email:</b> ${body.email}</p><p><b>Phone:</b> ${body.phone}</p><p><b>Service:</b> ${body.service}</p><p><b>Message:</b> ${body.message}</p>`,
        }),
      }).catch(() => {});
    }
    return Response.json({ id }, { status: 201 });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
};
