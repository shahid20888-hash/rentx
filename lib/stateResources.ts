/**
 * Official government resources per state.
 * Every URL here points to a state licensing agency (or a federal agency) — never to a private directory.
 * Verified November 2026. Re-check yearly: agencies occasionally move their lookup tools.
 */
export type StateResource = {
  agency: string;
  licenseLookupUrl: string;
};

export const STATE_RESOURCES: Record<string, StateResource> = {
  CA: {
    agency: "California Department of Real Estate",
    licenseLookupUrl: "https://www2.dre.ca.gov/publicasp/pplinfo.asp"
  },
  TX: {
    agency: "Texas Real Estate Commission",
    licenseLookupUrl: "https://www.trec.texas.gov/apps/license-holder-search/"
  },
  NY: {
    agency: "New York Department of State, Division of Licensing Services",
    licenseLookupUrl: "https://appext20.dos.ny.gov/nydos/selSearchType.do"
  },
  FL: {
    agency: "Florida Department of Business and Professional Regulation",
    licenseLookupUrl: "https://www.myfloridalicense.com/wl11.asp"
  },
  WA: {
    agency: "Washington State Department of Licensing",
    licenseLookupUrl: "https://professions.dol.wa.gov/s/license-lookup"
  },
  CO: {
    agency: "Colorado Division of Real Estate",
    licenseLookupUrl: "https://apps2.colorado.gov/dre/licensing/Lookup/LicenseLookup.aspx"
  },
  IL: {
    agency: "Illinois Department of Financial and Professional Regulation",
    licenseLookupUrl: "https://idfpr.illinois.gov/checklicense.html"
  },
  GA: {
    agency: "Georgia Real Estate Commission",
    licenseLookupUrl: "https://grec.state.ga.us/"
  },
  AZ: {
    agency: "Arizona Department of Real Estate",
    licenseLookupUrl: "https://services.azre.gov/publicdatabase/"
  },
  MA: {
    agency: "Massachusetts Board of Registration of Real Estate Brokers and Salespersons",
    licenseLookupUrl: "https://www.mass.gov/how-to/check-an-occupational-board-license"
  }
};

/** Federal tool (CFPB, powered by HUD's official list) to find HUD-approved housing counselors by ZIP code. */
export const HUD_COUNSELOR_URL = "https://www.consumerfinance.gov/find-a-housing-counselor/";

export function getStateResource(stateCode: string): StateResource | undefined {
  return STATE_RESOURCES[stateCode.toUpperCase()];
}

/** Google Maps search for real estate agents near a city. Results are Google's live listings, not stored by RentX. */
export function agentsNearUrl(cityName: string, stateCode: string) {
  return `https://www.google.com/maps/search/${encodeURIComponent(`real estate agents near ${cityName}, ${stateCode}`)}`;
}

/** OpenStreetMap embed centred on a point. No API key, no tracking cookies. */
export function osmEmbedUrl(lat: number, lng: number, span = 0.12) {
  const bbox = [lng - span, lat - span * 0.6, lng + span, lat + span * 0.6].map((n) => n.toFixed(4)).join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function osmLinkUrl(lat: number, lng: number) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}`;
}
