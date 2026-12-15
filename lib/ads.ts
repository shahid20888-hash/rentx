/**
 * AdSense ad units (AdSense > Ads > By ad unit). These IDs are public: they appear in every page's HTML.
 * A build variable with the same name overrides each ID; setting it to an empty string turns that
 * placement off (AdSlot renders nothing for an empty slot).
 */
export type AdFormat = "display" | "inArticle" | "multiplex" | "sidebar";

export type AdUnit = { format: AdFormat; slot: string };

export const AD_UNITS = {
  /** Display, responsive: homepage. */
  homeDisplay: { format: "display", slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ?? "8057937385" },
  /** Display, responsive: city, state, compare and list pages. */
  contentDisplay: { format: "display", slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE ?? "4501448711" },
  /** In-article (fluid), unit "RentX In-article". */
  inArticle: { format: "inArticle", slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE ?? "9313428281" },
  /** Multiplex (autorelaxed), unit "RentX Multiplex". */
  multiplex: { format: "multiplex", slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX ?? "9726014337" },
  /** Vertical display for the desktop article sidebar, unit "RentX Sidebar". */
  sidebar: { format: "sidebar", slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR ?? "8412932669" }
} as const satisfies Record<string, AdUnit>;

export type AdPlacement = keyof typeof AD_UNITS;
