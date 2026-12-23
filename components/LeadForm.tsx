"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { urlParam } from "@/lib/compareParams";
import { BubbleCard } from "./BubbleCard";
import { Button } from "./ui/Button";

type LeadFormProps = {
  city?: string;
  state?: string;
  compact?: boolean;
  className?: string;
  /** Fill the city from #city= in the URL (find-a-pro page). */
  cityFromQuery?: boolean;
};

export function LeadForm({ cityFromQuery, ...props }: LeadFormProps) {
  return cityFromQuery ? <LeadFormWithQuery {...props} /> : <LeadFormInner {...props} />;
}

function LeadFormWithQuery(props: LeadFormProps) {
  const [city, setCity] = useState("");
  useEffect(() => setCity(urlParam("city")), []);
  return <LeadFormInner {...props} city={city} />;
}

function LeadFormInner({ city = "", state = "", compact = false, className = "" }: LeadFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    if (get("bot-field")) {
      setIsSubmitting(false);
      return;
    }
    const where = [get("city"), get("state")].filter(Boolean).join(", ");

    try {
      // Same Worker endpoint as the contact form (worker/contact.ts).
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          email: get("email"),
          subject: `Local help request: ${get("need") || "general"}${where ? ` (${where})` : ""}`,
          message: [get("message"), get("phone") ? `Phone: ${get("phone")}` : "", where ? `Location: ${where}` : ""]
            .filter(Boolean)
            .join("\n\n")
        })
      });
      const result = (await response.json().catch(() => null)) as { success?: boolean } | null;

      if (!response.ok || !result?.success) {
        throw new Error("Form submission failed");
      }

      router.push("/thanks");
    } catch {
      setSubmitError("We could not send your request right now.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <BubbleCard
      as="form"
      name="local-help-request"
      method="POST"
      onSubmit={handleSubmit}
      className={`space-y-5 p-6 ${compact ? "sm:p-7" : "sm:p-8"} ${className}`}
      aria-label="Request local real estate help"
    >
      <input type="hidden" name="form-name" value="local-help-request" />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="state" value={state} />
      <input type="hidden" name="bot-field" />

      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold">Request local help</h2>
        <p className="text-[15px] text-ink/75">
          Your message goes to RentX only. We reply by email with official resources for your area; we never pass your details to agents.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="lead-name">
            Name
          </label>
          <input
            id="lead-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className="field"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="lead-email">
            Email
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="lead-phone">
            Phone (optional)
          </label>
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className="field"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="lead-need">
            Need
          </label>
          <select
            id="lead-need"
            name="need"
            required
            className="field"
            defaultValue=""
          >
            <option value="" disabled>
              Select one
            </option>
            <option value="buying">Buying a home</option>
            <option value="renting">Renting a place</option>
            <option value="relocation">Relocation planning</option>
            <option value="investment">Investment property</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-ink" htmlFor="lead-message">
          Message
        </label>
        <textarea
          id="lead-message"
          name="message"
          rows={compact ? 3 : 4}
          required
          placeholder="Share your timeline, budget, and what help you need."
          className="field"
        />
      </div>

      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? "Sending..." : "Send request"}
      </Button>

      {submitError ? (
        <p className="rounded-lg border border-amber bg-amber-soft p-3 text-sm text-ink" role="alert">
          {submitError} You can also email{" "}
          <a className="text-link" href="mailto:support@rentx.us">
            support@rentx.us
          </a>
          .
        </p>
      ) : null}

      <p className="text-xs text-muted">
        By submitting, you agree to our{" "}
        <Link href="/privacy-policy" className="font-medium text-brand-text hover:text-brand-text hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </BubbleCard>
  );
}
