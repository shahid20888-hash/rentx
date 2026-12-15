import { SITE_NAME, SITE_URL } from "./seo";
import { AUTHOR_BIO, AUTHOR_JOB_TITLE } from "./author";
import type { City } from "./data";
import { LATEST_RPP_YEAR } from "./data";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-rentx.png`,
    email: "support@rentx.us",
    founder: { "@id": AUTHOR_ID },
    sameAs: ["https://www.facebook.com/profile.php?id=61586119617473", "https://www.linkedin.com/company/rentx-us/"],
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@rentx.us", url: `${SITE_URL}/contact/` }
  };
}

export const AUTHOR_NAME = "Shahid Saleem";
export const AUTHOR_PATH = "/author/shahid-saleem/";
const AUTHOR_ID = `${SITE_URL}${AUTHOR_PATH}#person`;

/** The site's author. Only facts the owner has confirmed: name, role and the work published here. */
export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": AUTHOR_ID,
    name: AUTHOR_NAME,
    url: `${SITE_URL}${AUTHOR_PATH}`,
    jobTitle: AUTHOR_JOB_TITLE,
    description: AUTHOR_BIO.join(" "),
    worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/cities/?q={search_term_string}` },
      "query-input": "required name=search_term_string"
    }
  };
}

type BreadcrumbItem = {
  name: string;
  /** Omit for the current page: the last crumb's "item" is optional and Google uses the page URL. */
  url?: string;
};

/** Absolute https://rentx.us URL with a trailing slash, matching the canonical URLs. */
function absoluteUrl(url: string) {
  const u = new URL(url, SITE_URL);
  if (!u.pathname.endsWith("/")) u.pathname += "/";
  return u.toString();
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: absoluteUrl(item.url) } : {})
    }))
  };
}

type FaqItem = {
  question: string;
  answer: string;
};

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };
}

export function cityPageSchema(city: City) {
  const url = `${SITE_URL}/city/${city.slug}/`;

  return {
    "@context": "https://schema.org",
    "@type": "City",
    name: city.cityName,
    address: {
      "@type": "PostalAddress",
      addressRegion: city.stateCode,
      addressCountry: "US"
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: city.lat,
      longitude: city.lng
    },
    url,
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: `Regional price parity, all items (${city.metro.name}, ${LATEST_RPP_YEAR}, US = 100)`,
        value: city.metro.rpp.all
      },
      {
        "@type": "PropertyValue",
        name: `Regional price parity, housing rents (${city.metro.name}, ${LATEST_RPP_YEAR}, US = 100)`,
        value: city.metro.rpp.housing
      },
      ...(city.cityAcs
        ? [
            { "@type": "PropertyValue", name: "Median gross rent (ACS 2020-2024)", value: city.cityAcs.medianRent, unitCode: "USD" },
            { "@type": "PropertyValue", name: "Median household income (ACS 2020-2024)", value: city.cityAcs.medianIncome, unitCode: "USD" }
          ]
        : [])
    ]
  };
}

type ArticleInput = {
  title: string;
  description: string;
  slug: string;
  datePublished?: string;
  dateModified?: string;
  section?: "guides" | "insights";
  author?: string;
  image?: string;
};

export function articleSchema(guide: ArticleInput) {
  const section = guide.section ?? "guides";
  const url = `${SITE_URL}/${section}/${guide.slug}/`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    url,
    mainEntityOfPage: url,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified ?? guide.datePublished,
    author: {
      "@type": "Person",
      "@id": AUTHOR_ID,
      name: guide.author ?? AUTHOR_NAME,
      url: `${SITE_URL}${AUTHOR_PATH}`
    },
    ...(guide.image ? { image: `${SITE_URL}${guide.image}` } : {}),
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-rentx.png`
      }
    }
  };
}


type DatasetInput = {
  name: string;
  description: string;
  temporalCoverage: string;
  sourceName: string;
  sourceUrl: string;
  /** Site path of the published data file, e.g. /data/naic-ho4.json. */
  filePath: string;
  /** Page that presents the dataset. */
  pagePath: string;
  dateModified?: string;
};

/** schema.org Dataset for a table an article publishes in full, with its source and data file. */
export function datasetSchema(d: DatasetInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: d.name,
    description: d.description,
    url: `${SITE_URL}${d.pagePath}`,
    temporalCoverage: d.temporalCoverage,
    spatialCoverage: { "@type": "Place", name: "United States" },
    isAccessibleForFree: true,
    ...(d.dateModified ? { dateModified: d.dateModified } : {}),
    creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    isBasedOn: d.sourceUrl,
    citation: d.sourceName,
    distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE_URL}${d.filePath}` }]
  };
}
