import { SidebarAd } from "./SidebarAd";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Photo as PhotoData } from "@/lib/photos";
import { SITE_URL } from "@/lib/seo";
import { formatDateLabel } from "@/lib/date";
import { PageHero } from "./PageHero";
import { Breadcrumbs } from "./Breadcrumbs";
import { Photo } from "./Photo";
import { ReadingProgress } from "./interactive/ReadingProgress";
import { MorphLink } from "./interactive/MorphLink";

export type KeyNumber = { value: string; label: string };
export type ArticleCard = { href: string; title: string; chip?: string; minutes: number; photo: PhotoData | null };

type ArticleLayoutProps = {
  kind: "Insights" | "Guides";
  basePath: "/insights" | "/guides";
  slug: string;
  title: string;
  description: string;
  chip?: string;
  author: string;
  date: string;
  updated?: string;
  minutes: number;
  cover: PhotoData | null;
  toc: { id: string; label: string }[];
  keyNumbers?: KeyNumber[];
  /** An interactive tool the article is about, shown right under the hero. */
  tool?: { id: string; heading: string; node: ReactNode };
  children: ReactNode;
  after?: ReactNode;
  related: ArticleCard[];
  next?: ArticleCard;
};

function ShareLinks({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["Email", `mailto:?subject=${t}&body=${u}`]
  ];
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map(([name, href]) => (
        <li key={name}>
          <a
            href={href}
            target={name === "Email" ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="press inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink no-underline hover:border-brand hover:text-brand"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Magazine article layout shared by insights and guides. */
export function ArticleLayout(props: ArticleLayoutProps) {
  const { kind, basePath, slug, title, description, chip, author, date, updated, minutes, cover, toc, keyNumbers, tool, children, after, related, next } = props;
  const url = `${SITE_URL}${basePath}/${slug}/`;

  return (
    <>
    {/* Outside the spaced column: as its first child it pushed the hero down from under the header. */}
    <ReadingProgress targetId="article-body" />
    <div className="space-y-16">
      <PageHero
        photo={cover}
        morph
        breadcrumbs={
          <div className="mb-5">
            <Breadcrumbs tone="dark" items={[{ label: "Home", href: "/" }, { label: kind, href: basePath }, { label: title }]} />
          </div>
        }
        eyebrow={chip}
        title={title}
        size={tool ? "compact" : "standard"}
        lead={tool ? undefined : description}
      >
        <p className="text-[15px] text-white/85">
          By{" "}
          <Link href="/author/shahid-saleem" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
            {author}
          </Link>
          {" · "}
          {formatDateLabel(date)}
          {updated && updated !== date ? ` · Updated ${formatDateLabel(updated)}` : ""}
          {` · ${minutes} min read`}
        </p>
      </PageHero>

      {tool && (
        <section aria-labelledby={tool.id} className="!mt-8 [&>section]:mb-0 [&>section]:mt-4">
          <h2 id={tool.id} className="section-title scroll-mt-28">
            {tool.heading}
          </h2>
          {tool.node}
        </section>
      )}

      {keyNumbers && keyNumbers.length > 0 && (
        <dl className="grid gap-4 sm:grid-cols-2">
          {keyNumbers.map((k) => (
            <div key={k.label} className="rounded-card bg-mist p-6">
              <dd className="font-display text-4xl font-semibold text-ink sm:text-5xl">{k.value}</dd>
              <dt className="mt-1 text-[15px] text-ink/75">{k.label}</dt>
            </div>
          ))}
        </dl>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
        <div className="min-w-0">
          {toc.length > 2 && (
            <details className="mb-8 rounded-card border border-line p-4 lg:hidden">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">On this page</summary>
              <ol className="mt-2 space-y-1">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="block py-1.5 text-[15px] text-ink/80 no-underline hover:text-brand">
                      {h.label}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <article id="article-body" className="mdx-prose">
            {children}
          </article>
          {after}
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-28">
          {toc.length > 2 && (
            <nav aria-label="On this page">
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-muted">On this page</p>
              <ol className="mt-3 space-y-1 border-l border-line">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-[14px] leading-snug text-ink/75 no-underline hover:border-brand hover:text-brand">
                      {h.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <SidebarAd />
          </div>
        </aside>
      </div>

      <section aria-label="About the author" className="flex flex-col gap-5 rounded-card border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <p className="font-display text-xl font-semibold">
            <Link href="/author/shahid-saleem" className="text-ink no-underline hover:text-brand">
              {author}
            </Link>
          </p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
            Shahid Saleem builds and maintains RentX, rebuilds its data when new federal figures are released, and writes and signs every
            article. <Link href="/author/shahid-saleem" className="text-link">About the author</Link>
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-muted">Share this</p>
          <ShareLinks url={url} title={title} />
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="keep-reading">
          <h2 id="keep-reading" className="section-title">
            Keep reading
          </h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.href}>
                <MorphLink href={r.href} className="photo-card group h-full border border-line">
                  <div className="relative aspect-[16/10]">
                    <Photo photo={r.photo} sizes="(min-width: 768px) 380px, 100vw" fill credit="none" alt="" />
                  </div>
                  <div className="p-4">
                    {r.chip && <span className="text-xs font-semibold uppercase tracking-wider text-brand">{r.chip}</span>}
                    <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">{r.title}</h3>
                    <p className="mt-1 text-sm text-muted">{r.minutes} min read</p>
                  </div>
                </MorphLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {next && (
        <MorphLink href={next.href} className="photo-card group relative block overflow-hidden rounded-[28px] text-white">
          <div className="relative aspect-[16/9] sm:aspect-[21/8]">
            <Photo photo={next.photo} sizes="100vw" fill credit="none" alt="" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/50 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-2xl flex-col justify-center p-6 sm:p-10">
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/75">Next article</p>
              <p className="mt-2 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">{next.title} →</p>
              <p className="mt-2 text-white/80">{next.minutes} min read</p>
            </div>
          </div>
        </MorphLink>
      )}
    </div>
    </>
  );
}
