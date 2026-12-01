/** U.S. Census Bureau regions. */
export const REGIONS = {
  Northeast: ["CT", "ME", "MA", "NH", "RI", "VT", "NJ", "NY", "PA"],
  Midwest: ["IL", "IN", "MI", "OH", "WI", "IA", "KS", "MN", "MO", "NE", "ND", "SD"],
  South: ["DE", "DC", "FL", "GA", "MD", "NC", "SC", "VA", "WV", "AL", "KY", "MS", "TN", "AR", "LA", "OK", "TX"],
  West: ["AZ", "CO", "ID", "MT", "NV", "NM", "UT", "WY", "AK", "CA", "HI", "OR", "WA"]
} as const;

export type Region = keyof typeof REGIONS;

export function regionOf(stateCode: string): Region | null {
  for (const [r, codes] of Object.entries(REGIONS)) if ((codes as readonly string[]).includes(stateCode)) return r as Region;
  return null;
}
