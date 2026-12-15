import Link from "next/link";
import type { Route } from "next";
import articleData from "@/lib/generated/article-data.json";
import { SortableTable } from "./SortableTable";

type Cell = string | { text: string; href: string };
type Table = { caption: string; columns: string[]; rows: Cell[][]; source: string };
const TABLES = (articleData as unknown as { tables: Record<string, Table> }).tables;

/**
 * A ranked table built by scripts/build-article-data.mjs from the downloaded agency files.
 * Articles reference it by id, so the table always matches the source data and the rebuilt figures.
 * `sortable` lets readers sort every column (used for the full-length tables).
 */
export function SourceTable({ id, rank = true, sortable = false }: { id: string; rank?: boolean; sortable?: boolean }) {
  const t = TABLES[id];
  if (!t) throw new Error(`Unknown SourceTable id "${id}"`);
  return (
    <figure className="not-prose my-8">
      <figcaption className="mb-3 font-display text-base font-bold text-ink">{t.caption}</figcaption>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        {sortable ? (
          <SortableTable columns={t.columns} rows={t.rows} />
        ) : (
        <table className="w-full min-w-[520px] text-left text-[15px]">
          <thead className="border-b border-line bg-paper text-sm text-muted">
            <tr>
              {rank && (
                <th scope="col" className="w-12 px-3 py-2.5 font-semibold">
                  #
                </th>
              )}
              {t.columns.map((c, i) => (
                <th key={c} scope="col" className={`px-3 py-2.5 font-semibold ${i > 0 ? "text-right" : ""}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {t.rows.map((row, ri) => (
              <tr key={ri}>
                {rank && <td className="px-3 py-2.5 text-muted">{ri + 1}</td>}
                {row.map((cell, ci) => {
                  const content =
                    typeof cell === "string" ? (
                      cell
                    ) : (
                      <Link href={cell.href as Route} className="text-ink no-underline hover:text-brand">
                        {cell.text}
                      </Link>
                    );
                  return ci === 0 ? (
                    <th key={ci} scope="row" className="px-3 py-2.5 font-semibold">
                      {content}
                    </th>
                  ) : (
                    <td key={ci} className="px-3 py-2.5 text-right tabular-nums">
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">Source: {t.source}</p>
    </figure>
  );
}
