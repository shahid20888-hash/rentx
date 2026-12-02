"use client";

type GoogleFc = { callbackQueue?: unknown[]; showRevocationMessage?: () => void };

declare global {
  interface Window {
    googlefc?: GoogleFc;
  }
}

/**
 * Reopens the Google-certified consent message (AdSense Privacy & messaging) so visitors can change their choice.
 * If the message is not available (blocked scripts, or no message for the visitor's region), it opens the
 * cookie policy, which explains how to manage cookies in the browser and Google Ads Settings.
 */
export function PrivacySettingsLink({ className = "", label = "Privacy settings" }: { className?: string; label?: string }) {
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const fc = window.googlefc;
    if (!fc) return; // fall through to the cookie policy link
    e.preventDefault();
    // If the consent platform never runs the callback (no message published yet), go to the cookie policy.
    let handled = false;
    const fallback = window.setTimeout(() => {
      if (!handled) window.location.href = "/cookie-policy/#manage";
    }, 1500);
    fc.callbackQueue = fc.callbackQueue || [];
    fc.callbackQueue.push(() => {
      handled = true;
      window.clearTimeout(fallback);
      if (typeof window.googlefc?.showRevocationMessage === "function") window.googlefc.showRevocationMessage();
      else window.location.href = "/cookie-policy/#manage";
    });
  };
  return (
    <a href="/cookie-policy/#manage" onClick={open} className={className}>
      {label}
    </a>
  );
}
