import Link from "next/link";
import type { Route } from "next";
import { SOURCES, type SourceKey } from "@/lib/sources";

type SourceNoteProps = {
  sources: SourceKey[];
  note?: string;
  className?: string;
};

/** "Source:" line shown under every table and chart, linking to the agency and to /methodology. */
export function SourceNote({ sources, note, className = "" }: SourceNoteProps) {
  return (
    <p className={`text-sm leading-relaxed text-muted ${className}`}>
      <span className="font-semibold text-ink/80">Source: </span>
      {sources.map((key, i) => (
        <span key={key}>
          {i > 0 && "; "}
          <a href={SOURCES[key].url} target="_blank" rel="noopener noreferrer" className="text-muted underline underline-offset-2 hover:text-sign">
            {SOURCES[key].short}
          </a>
        </span>
      ))}
      .{note ? ` ${note}` : ""}{" "}
      <Link href={"/methodology" as Route} className="text-muted underline underline-offset-2 hover:text-sign">
        Methodology
      </Link>
    </p>
  );
}
