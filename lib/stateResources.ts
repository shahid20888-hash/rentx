/**
 * Official government resources per state (50 states + DC).
 * Every URL points to a state licensing agency, never to a private directory.
 *
 * `check` records the automated check run on November 30, 2026:
 *   ok            the page answered HTTP 200
 *   bot-protected the agency site answered 403 to automated requests (it blocks scripts, not people)
 *   unreachable   the request timed out from the check machine; re-check by hand in a browser
 * Re-check yearly: agencies occasionally move their lookup tools.
 */
export type StateResource = {
  agency: string;
  licenseLookupUrl: string;
  check: "ok" | "bot-protected" | "unreachable";
};

export const STATE_RESOURCES: Record<string, StateResource> = {
  AL: {
    agency: "Alabama Real Estate Commission",
    licenseLookupUrl: "https://arec.alabama.gov/",
    check: "unreachable"
  },
  AK: {
    agency: "Alaska Real Estate Commission",
    licenseLookupUrl: "https://www.commerce.alaska.gov/cbp/main/search/professional",
    check: "bot-protected"
  },
  AZ: {
    agency: "Arizona Department of Real Estate",
    licenseLookupUrl: "https://services.azre.gov/publicdatabase/",
    check: "bot-protected"
  },
  AR: {
    agency: "Arkansas Real Estate Commission",
    licenseLookupUrl: "https://arec.arkansas.gov/",
    check: "ok"
  },
  CA: {
    agency: "California Department of Real Estate",
    licenseLookupUrl: "https://www2.dre.ca.gov/publicasp/pplinfo.asp",
    check: "ok"
  },
  CO: {
    agency: "Colorado Division of Real Estate",
    licenseLookupUrl: "https://apps2.colorado.gov/dre/licensing/Lookup/LicenseLookup.aspx",
    check: "bot-protected"
  },
  CT: {
    agency: "Connecticut Department of Consumer Protection, Real Estate Division",
    licenseLookupUrl: "https://www.elicense.ct.gov/Lookup/LicenseLookup.aspx",
    check: "unreachable"
  },
  DE: {
    agency: "Delaware Real Estate Commission (Division of Professional Regulation)",
    licenseLookupUrl: "https://delpros.delaware.gov/OH_VerifyLicense",
    check: "ok"
  },
  DC: {
    agency: "DC Real Estate Commission (Department of Licensing and Consumer Protection)",
    licenseLookupUrl: "https://govservices.dcra.dc.gov/oplaportal/Home/GetLicenseSearchDetails",
    check: "ok"
  },
  FL: {
    agency: "Florida Department of Business and Professional Regulation",
    licenseLookupUrl: "https://www.myfloridalicense.com/wl11.asp",
    check: "unreachable"
  },
  GA: {
    agency: "Georgia Real Estate Commission",
    licenseLookupUrl: "https://grec.state.ga.us/",
    check: "ok"
  },
  HI: {
    agency: "Hawaii Real Estate Commission (Professional and Vocational Licensing)",
    licenseLookupUrl: "https://mypvl.dcca.hawaii.gov/public-license-search/",
    check: "bot-protected"
  },
  ID: {
    agency: "Idaho Real Estate Commission",
    licenseLookupUrl: "https://irec.idaho.gov/",
    check: "unreachable"
  },
  IL: {
    agency: "Illinois Department of Financial and Professional Regulation",
    licenseLookupUrl: "https://idfpr.illinois.gov/checklicense.html",
    check: "ok"
  },
  IN: {
    agency: "Indiana Real Estate Commission (Professional Licensing Agency)",
    licenseLookupUrl: "https://mylicense.in.gov/everification/",
    check: "bot-protected"
  },
  IA: {
    agency: "Iowa Real Estate Commission (Department of Inspections, Appeals and Licensing)",
    licenseLookupUrl: "https://dial.iowa.gov/licenses/other-professional-licensure",
    check: "ok"
  },
  KS: {
    agency: "Kansas Real Estate Commission",
    licenseLookupUrl: "https://www.krec.ks.gov/",
    check: "bot-protected"
  },
  KY: {
    agency: "Kentucky Real Estate Authority",
    licenseLookupUrl: "https://krec.ky.gov/",
    check: "ok"
  },
  LA: {
    agency: "Louisiana Real Estate Commission",
    licenseLookupUrl: "https://lrec.gov/",
    check: "ok"
  },
  ME: {
    agency: "Maine Real Estate Commission (Office of Professional and Occupational Regulation)",
    licenseLookupUrl: "https://www.pfr.maine.gov/ALMSOnline/ALMSQuery/SearchIndividual.aspx",
    check: "ok"
  },
  MD: {
    agency: "Maryland Real Estate Commission",
    licenseLookupUrl: "https://www.dllr.state.md.us/cgi-bin/ElectronicLicensing/OP_search/OP_search.cgi?calling_app=RE::RE_personal_name",
    check: "ok"
  },
  MA: {
    agency: "Massachusetts Board of Registration of Real Estate Brokers and Salespersons",
    licenseLookupUrl: "https://www.mass.gov/how-to/check-an-occupational-board-license",
    check: "ok"
  },
  MI: {
    agency: "Michigan Department of Licensing and Regulatory Affairs",
    licenseLookupUrl: "https://aca-prod.accela.com/MILARA/GeneralProperty/PropertyLookUp.aspx?isLicensee=Y",
    check: "ok"
  },
  MN: {
    agency: "Minnesota Department of Commerce",
    licenseLookupUrl: "https://www.cards.commerce.state.mn.us/",
    check: "ok"
  },
  MS: {
    agency: "Mississippi Real Estate Commission",
    licenseLookupUrl: "https://mrec.ms.gov/",
    check: "ok"
  },
  MO: {
    agency: "Missouri Real Estate Commission (Division of Professional Registration)",
    licenseLookupUrl: "https://pr.mo.gov/licensee-search.asp",
    check: "unreachable"
  },
  MT: {
    agency: "Montana Board of Realty Regulation",
    licenseLookupUrl: "https://ebizws.mt.gov/PUBLICPORTAL/searchform?mode=search",
    check: "ok"
  },
  NE: {
    agency: "Nebraska Real Estate Commission",
    licenseLookupUrl: "https://nrec.nebraska.gov/",
    check: "ok"
  },
  NV: {
    agency: "Nevada Real Estate Division",
    licenseLookupUrl: "https://red.nv.gov/",
    check: "ok"
  },
  NH: {
    agency: "New Hampshire Real Estate Commission (Office of Professional Licensure and Certification)",
    licenseLookupUrl: "https://forms.nh.gov/licenseverification/",
    check: "bot-protected"
  },
  NJ: {
    agency: "New Jersey Real Estate Commission",
    licenseLookupUrl: "https://www.nj.gov/dobi/division_rec/",
    check: "ok"
  },
  NM: {
    agency: "New Mexico Real Estate Commission",
    licenseLookupUrl: "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/real-estate-commission/",
    check: "ok"
  },
  NY: {
    agency: "New York Department of State, Division of Licensing Services",
    licenseLookupUrl: "https://appext20.dos.ny.gov/nydos/selSearchType.do",
    check: "ok"
  },
  NC: {
    agency: "North Carolina Real Estate Commission",
    licenseLookupUrl: "https://www.ncrec.gov/",
    check: "ok"
  },
  ND: {
    agency: "North Dakota Real Estate Commission",
    licenseLookupUrl: "https://www.realestatend.org/",
    check: "ok"
  },
  OH: {
    agency: "Ohio Division of Real Estate and Professional Licensing",
    licenseLookupUrl: "https://elicense.ohio.gov/oh_verifylicense",
    check: "bot-protected"
  },
  OK: {
    agency: "Oklahoma Real Estate Commission",
    licenseLookupUrl: "https://www.oklahoma.gov/orec.html",
    check: "ok"
  },
  OR: {
    agency: "Oregon Real Estate Agency",
    licenseLookupUrl: "https://www.oregon.gov/rea/",
    check: "ok"
  },
  PA: {
    agency: "Pennsylvania State Real Estate Commission",
    licenseLookupUrl: "https://www.pals.pa.gov/",
    check: "ok"
  },
  RI: {
    agency: "Rhode Island Department of Business Regulation, Real Estate Section",
    licenseLookupUrl: "https://elicensing.ri.gov/",
    check: "ok"
  },
  SC: {
    agency: "South Carolina Real Estate Commission (LLR)",
    licenseLookupUrl: "https://verify.llronline.com/LicLookup/Re/Re.aspx?div=40",
    check: "unreachable"
  },
  SD: {
    agency: "South Dakota Real Estate Commission",
    licenseLookupUrl: "https://dlr.sd.gov/realestate/",
    check: "ok"
  },
  TN: {
    agency: "Tennessee Real Estate Commission",
    licenseLookupUrl: "https://verify.tn.gov/",
    check: "unreachable"
  },
  TX: {
    agency: "Texas Real Estate Commission",
    licenseLookupUrl: "https://www.trec.texas.gov/apps/license-holder-search/",
    check: "unreachable"
  },
  UT: {
    agency: "Utah Division of Real Estate",
    licenseLookupUrl: "https://secure.utah.gov/llv/search/index.html",
    check: "unreachable"
  },
  VT: {
    agency: "Vermont Real Estate Commission (Office of Professional Regulation)",
    licenseLookupUrl: "https://sos.vermont.gov/opr/",
    check: "bot-protected"
  },
  VA: {
    agency: "Virginia Department of Professional and Occupational Regulation",
    licenseLookupUrl: "https://www.dpor.virginia.gov/LicenseLookup",
    check: "ok"
  },
  WA: {
    agency: "Washington State Department of Licensing",
    licenseLookupUrl: "https://professions.dol.wa.gov/s/license-lookup",
    check: "ok"
  },
  WV: {
    agency: "West Virginia Real Estate Commission",
    licenseLookupUrl: "https://www.wvrec.org/",
    check: "ok"
  },
  WI: {
    agency: "Wisconsin Department of Safety and Professional Services",
    licenseLookupUrl: "https://dsps.wi.gov/",
    check: "ok"
  },
  WY: {
    agency: "Wyoming Real Estate Commission",
    licenseLookupUrl: "https://realestate.wyo.gov/",
    check: "ok"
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
