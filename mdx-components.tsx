import type { MDXComponents } from "mdx/types";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Children, isValidElement } from "react";
import { AdSlot } from "@/components/AdSlot";
import { MetroBars, MetroTable, StateBars, StateTable } from "@/components/mdx/DataTables";
import { LicenseLookupTable } from "@/components/mdx/LicenseLookupTable";
import { PlacePhoto } from "@/components/mdx/PlacePhoto";
import { InsuranceBars } from "@/components/mdx/InsuranceBars";
import { SalaryCalculator } from "@/components/mdx/SalaryCalculator";
import { SourceTable } from "@/components/mdx/SourceTable";
import { normalizeSlug } from "@/lib/slug";

/** External links in articles open in a new tab; internal links stay in place. */
function A(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = props.href?.startsWith("http");
  return <a {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} />;
}

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children);
      return "";
    })
    .join("");
}

/** In-article ad inserted between paragraphs by lib/remark-in-article-ads.mjs. */
function InArticleAd({ placement }: { placement?: string }) {
  return <AdSlot format="inArticle" placement={placement} />;
}

/** Headings get stable ids so "On this page" links and shared anchors work. */
function H2(props: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 id={normalizeSlug(textOf(props.children))} {...props} />;
}
function H3(props: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 id={normalizeSlug(textOf(props.children))} {...props} />;
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    a: A,
    h2: H2,
    h3: H3,
    StateTable,
    SourceTable,
    MetroTable,
    StateBars,
    MetroBars,
    LicenseLookupTable,
    PlacePhoto,
    InArticleAd,
    InsuranceBars,
    SalaryCalculator,
    ...components
  };
}
