import type { PagesFunction } from "@cloudflare/workers-types";

type Env = {
  DB: D1Database;
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL?: string;
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = await request.json<any>();
    if (!body.name || !body.email || !body.items?.length) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    await env.DB.prepare(
      "INSERT INTO orders (id, name, email, phone, items, message, status, created_at) VALUES (?,?,?,?,?,?,?,?)"
    ).bind(
      id, body.name, body.email, body.phone || "", JSON.stringify(body.items),
      body.message || "", "pending", new Date().toISOString()
    ).run();

    if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Prado Global <onboarding@resend.dev>",
          to: [env.NOTIFY_EMAIL, body.email],
          subject: `New order enquiry #${id} — ${body.name}`,
          html: `<h2>New Prado Global order enquiry</h2><p><b>Name:</b> ${body.name}</p><p><b>Email:</b> ${body.email}</p><p><b>Items:</b> ${body.items.map((i: any) => `${i.name} × ${i.qty}`).join(", ")}</p>`,
        }),
      }).catch(() => {});
    }
    return Response.json({ id }, { status: 201 });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
};
