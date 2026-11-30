/**
 * Cloudflare Worker entry for rentx.us.
 * Static pages come from the Next.js export in ./out (see wrangler.toml [assets]).
 * The only dynamic route is POST /api/contact, which reuses the handler in functions/api/contact.ts.
 */
import { onRequestPost } from "../functions/api/contact";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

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
