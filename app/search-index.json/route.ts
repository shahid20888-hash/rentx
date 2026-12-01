import { searchItems } from "@/lib/searchItems";

// Static JSON emitted at build time (out/search-index.json). The search boxes fetch it on first use,
// so the list of 153 places is not embedded in every page.
export const dynamic = "force-static";

export function GET() {
  return Response.json(searchItems());
}
