"use client";

import Link from "next/link";
import type { Route } from "next";
import { useMemo, useState } from "react";

export type Cell = string | { text: string; href: string };

const text = (c: Cell) => (typeof c === "string" ? c : c.text);
/** Numeric value of a cell such as "$1,234", "12.5%" or "7"; NaN for plain text. */
const num = (c: Cell) => {
  const n = Number(text(c).replace(/[$,%\s]/g, ""));
  return Number.isFinite(n) ? n : NaN;
};

/**
 * A data table whose columns sort on click (ascending, then descending). Text columns sort A–Z.
 * The full table is in the static HTML; sorting only reorders the rows in the browser.
 */
export function SortableTable({ columns, rows }: { columns: string[]; rows: Cell[][] }) {
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const { col, dir } = sort;
    return [...rows].sort((a, b) => {
      const x = num(a[col]);
      const y = num(b[col]);
      const cmp = Number.isNaN(x) || Number.isNaN(y) ? text(a[col]).localeCompare(text(b[col])) : x - y;
      return cmp * dir || text(a[0]).localeCompare(text(b[0]));
    });
  }, [rows, sort]);

  const toggle = (col: number) => setSort((s) => (s && s.col === col ? { col, dir: s.dir === 1 ? -1 : 1 } : { col, dir: 1 }));

  return (
    <table className="w-full min-w-[520px] text-left text-[15px]">
      <thead className="border-b border-line bg-paper text-sm text-muted">
        <tr>
          {columns.map((c, i) => {
            const active = sort?.col === i;
            return (
              <th
                key={c}
                scope="col"
                aria-sort={active ? (sort!.dir === 1 ? "ascending" : "descending") : "none"}
                className={`px-1 py-1 font-semibold ${i > 0 ? "text-right" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-md px-2 font-semibold hover:bg-mist hover:text-ink ${active ? "text-ink" : ""}`}
                >
                  {c}
                  <span aria-hidden="true" className="text-xs">
                    {active ? (sort!.dir === 1 ? "▲" : "▼") : "↕"}
                  </span>
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {sorted.map((row) => (
          <tr key={text(row[0])}>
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
  );
}
