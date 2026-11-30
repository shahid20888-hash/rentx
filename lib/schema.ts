import { SITE_NAME, SITE_URL } from "./seo";
import type { City } from "./data";
import { LATEST_RPP_YEAR } from "./data";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-rentx.png`
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL
  };
}

type BreadcrumbItem = {
  name: string;
  url: string;
};

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http")
        ? item.url
        : `${SITE_URL}${item.url.startsWith("/") ? item.url : `/${item.url}`}`
    }))
  };
}

export function webPageSchema({
  name,
  description,
  path,
  type = "WebPage"
}: {
  name: string;
  description: string;
  path: string;
  type?: string;
}) {
  const url = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url,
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
      name: guide.author ?? "Shahid Saleem",
      url: `${SITE_URL}/about/`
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

export function statePageSchema(state: { name: string; slug: string }, cities: { cityName: string; slug: string }[]) {
  const url = `${SITE_URL}/state/${state.slug}/`;

  return {
    "@context": "https://schema.org",
    "@type": "AdministrativeArea",
    name: state.name,
    address: {
      "@type": "PostalAddress",
      addressCountry: "US"
    },
    url,
    containsPlace: cities.map((city) => ({
      "@type": "City",
      name: city.cityName,
      url: `${SITE_URL}/city/${city.slug}/`
    }))
  };
}

