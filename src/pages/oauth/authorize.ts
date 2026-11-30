import type { APIRoute } from "astro";
import { privateRedirect } from "~/lib/server/auth/private-redirect";

export const prerender = false;

// Installed clients may remember the previous endpoint after discovery changes.
export const GET: APIRoute = ({ url }) => privateRedirect(`/admin/oauth/authorize${url.search}`);
