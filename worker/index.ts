/**
 * Cloudflare Worker entry for rentx.us.
 * Static pages come from the Next.js export in ./out (see wrangler.toml [assets]).
 * The only dynamic route is POST /api/contact, handled in worker/contact.ts.
 *
 * The Worker also sends every request to one canonical address: https://rentx.us (no www),
 * with a permanent redirect, so search engines see a single version of each page.
 */
import { onRequestPost } from "./contact";
import { legacyRedirect } from "./redirects";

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
    // Old URLs from the previous site go straight to their final page in the same single hop.
    const legacy = legacyRedirect(pathname);
    if (isProdHost && (url.protocol === "http:" || url.hostname !== CANONICAL_HOST)) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      if (legacy) url.pathname = legacy;
      // Add the trailing slash here too, so http://www.rentx.us/city/x is one hop, not two.
      else if (!url.pathname.endsWith("/") && !/\.[a-z0-9]+$/i.test(url.pathname)) url.pathname += "/";
      return Response.redirect(url.toString(), 301);
    }
    if (legacy) {
      url.pathname = legacy;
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

    const res = await env.ASSETS.fetch(request);
    // The assets layer adds a missing trailing slash with a temporary redirect; make it permanent.
    if (res.status === 307 || res.status === 308) {
      const to = res.headers.get("Location");
      if (to) return Response.redirect(new URL(to, url).toString(), 301);
    }
    return withHeaders(res, pathname);
  }
};

/**
 * Caching and basic security headers on every static response.
 * HTML is always revalidated (so a new deploy is seen at once); hashed Next.js assets are immutable.
 */
function withHeaders(res: Response, pathname: string): Response {
  const out = new Response(res.body, res);
  const h = out.headers;
  const type = h.get("Content-Type") ?? "";
  if (pathname.startsWith("/_next/static/")) {
    h.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (type.includes("text/html") || pathname === "/sitemap.xml" || pathname === "/robots.txt" || pathname === "/ads.txt") {
    // Always revalidate pages, the sitemap, robots.txt and ads.txt so a new deploy is seen at once.
    h.set("Cache-Control", "public, max-age=0, must-revalidate");
  }
  // Blood Fighters store assets may be loaded from any site (same rule as public/_headers,
  // which the assets layer skips because this Worker runs first).
  if (pathname.startsWith("/bf-assets/")) h.set("Access-Control-Allow-Origin", "*");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  return out;
}

export default worker;
