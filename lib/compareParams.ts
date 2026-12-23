/**
 * The compare tool on /compare/ takes its two cities from the URL fragment (/compare/#from=a&to=b).
 * A fragment is never sent to the server or indexed as a separate URL, so every link to the tool
 * points at the one canonical page. Older ?from=a&to=b links still work.
 */
export function compareToolHref(from: string, to?: string): string {
  return `/compare/#from=${from}${to ? `&to=${to}` : ""}`;
}

/** Browser only: a value from the URL fragment, or from the query string of an older link. */
export function urlParam(name: string): string {
  const fragment = new URLSearchParams(window.location.hash.slice(1)).get(name);
  return (fragment ?? new URLSearchParams(window.location.search).get(name) ?? "").trim();
}
