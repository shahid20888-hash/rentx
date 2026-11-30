/**
 * Cloudflare Worker entry for rentx.us.
 * Static pages come from the Next.js export in ./out (see wrangler.toml [assets]).
 * The only dynamic route is POST /api/contact, handled in worker/contact.ts.
 *
 * The Worker also sends every request to one canonical address: https://rentx.us (no www),
 * with a permanent redirect, so search engines see a single version of each page.
 */
import { onRequestPost } from "./contact";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
}

const CANONICAL_HOST = "rentx.us";

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // http -> https and www.rentx.us -> rentx.us. workers.dev and local previews are left alone.
    const isProdHost = url.hostname === CANONICAL_HOST || url.hostname === `www.${CANONICAL_HOST}`;
    if (isProdHost && (url.protocol === "http:" || url.hostname !== CANONICAL_HOST)) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    if (pathname === "/api/contact" || pathname === "/api/contact/") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ success: false, error: "Method not allowed. Only POST is supported." }), {
          status: 405,
          headers: { "Content-Type": "application/json", Allow: "POST" }
        });
      }
      return onRequestPost({ request, env });
    }

    return env.ASSETS.fetch(request);
  }
};

export default worker;
