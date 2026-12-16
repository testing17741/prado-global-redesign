import type { PagesFunction } from "@cloudflare/workers-types";
import { isAdmin, jsonError } from "../../lib/helpers";

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const email = await isAdmin(request, env);
  if (!email) return jsonError("Unauthorized", 401);
  return Response.json({ email });
};
