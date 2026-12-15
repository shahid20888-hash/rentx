"use client";

import { useEffect } from "react";

type AdQueue = unknown[] & { pauseAdRequests?: number };

const queue = () => ((window.adsbygoogle = window.adsbygoogle || []) as AdQueue);

/**
 * Turns off every ad on the page it is rendered on, Auto ads included, with AdSense's documented
 * pauseAdRequests flag. Used on the legal, contact, thanks, image-credits and 404 pages.
 * The inline script covers a fresh page load (it runs before the async AdSense loader); the effect
 * covers moving here from another page inside the site, and resumes ads when the visitor leaves.
 */
export function NoAds() {
  useEffect(() => {
    queue().pauseAdRequests = 1;
    return () => {
      queue().pauseAdRequests = 0;
    };
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: "(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;" }} />;
}
