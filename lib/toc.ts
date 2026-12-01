import fs from "node:fs";
import path from "node:path";
import { normalizeSlug } from "./slug";

/** "## Heading" lines of an MDX file, with the same ids the MDX h2 component generates. Build time only. */
export function tocFor(kind: "insights" | "guides", slug: string): { id: string; label: string }[] {
  try {
    const src = fs.readFileSync(path.join(process.cwd(), "content", kind, `${slug}.mdx`), "utf8");
    return [...src.matchAll(/^## (.+)$/gm)].map((m) => {
      const label = m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
      return { id: normalizeSlug(label), label };
    });
  } catch {
    return [];
  }
}
