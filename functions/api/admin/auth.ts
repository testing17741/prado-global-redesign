import type { PagesFunction } from "@cloudflare/workers-types";

type Env = { ADMIN_PASSWORD?: string };

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { password } = await request.json<any>();
    const expected = env.ADMIN_PASSWORD || "prado2026";
    if (password !== expected) {
      return Response.json({ error: "Invalid password" }, { status: 401 });
    }
    // Simple signed token: base64 of password + timestamp (validation below on data endpoints)
    const token = btoa(`${expected}:${Date.now()}`);
    return Response.json({ token });
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
};

export function isValidToken(token: string | null, password: string) {
  if (!token) return false;
  try {
    const decoded = atob(token);
    return decoded.startsWith(`${password}:`);
  } catch {
    return false;
  }
}
