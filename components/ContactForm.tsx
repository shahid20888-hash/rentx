"use client";

import { FormEvent, useState } from "react";
import { BubbleCard } from "@/components/BubbleCard";
import { Button } from "@/components/ui/Button";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    
    // 4. On submit start: setError(null), setSuccess(false)
    setError(null);
    setSuccess(false);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    const trimmedWebsite = website.trim();

    // Client-side validations
    if (!trimmedName) {
      setError("Name is required.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    if (!trimmedEmail) {
      setError("Email is required.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    if (!trimmedSubject) {
      setError("Subject is required.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    if (trimmedSubject.length > 200) {
      setError("Subject must be 200 characters or less.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    if (!trimmedMessage) {
      setError("Message is required.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }
    if (trimmedMessage.length > 3000) {
      setError("Message must be 3000 characters or less.");
      setSuccess(false);
      setIsSubmitting(false);
      return;
    }

    // Honeypot check (silently drop spam)
    if (trimmedWebsite !== "") {
      // 5. On successful response (honeypot simulated success):
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setError(null);
      setSuccess(true);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage
        })
      });

      let resData: { success?: boolean; error?: string } = {};
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        resData = await response.json().catch(() => ({}));
      } else {
        const textError = await response.text().catch(() => "");
        resData = { success: false, error: textError.slice(0, 150) || `HTTP Error ${response.status}: ${response.statusText}` };
      }

      if (!response.ok || resData.success === false) {
        throw new Error(resData.error || "Form submission failed");
      }

      // 5. On successful API response:
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setError(null);
      setSuccess(true);
    } catch (err: unknown) {
      console.error("Contact Form Submission Error:", err);
      // 6. On failed API response:
      setSuccess(false);
      const msg = err instanceof Error ? err.message : "";
      // Server-side configuration problems are not something the visitor can fix; keep the message plain.
      setError(
        msg && !/configuration|resend|server|HTTP Error/i.test(msg) ? msg : "We could not send your message right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // 8. If success is true, show only the success message
  if (success) {
    return (
      <BubbleCard className="p-6 sm:p-8">
        <div className="rounded-lg border border-sign bg-sign-soft p-4 text-[15px] text-ink" role="status">
          Thank you. Your message has been sent, and we will reply by email.
        </div>
      </BubbleCard>
    );
  }

  return (
    <BubbleCard as="form" name="contact" method="POST" onSubmit={handleSubmit} className="space-y-4 p-6 text-[15px] sm:p-8">
      {/* Honeypot field - hidden from users but bots will fill it */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="contact-name">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className="field"
            required
            maxLength={100}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="contact-email">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="field"
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-ink" htmlFor="contact-subject">
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="field"
          required
          maxLength={200}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-ink" htmlFor="contact-message">
          How can we help?
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="field"
          placeholder="Share a bit about your question, idea, or feedback."
          required
          maxLength={3000}
        />
      </div>

      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? "Sending..." : "Send message"}
      </Button>

      {/* 9. If error is null, do not render the red error box */}
      {error !== null ? (
        <div className="rounded-lg border border-amber bg-amber-soft p-4 text-[15px] text-ink" role="alert">
          <p>{error}</p>
          <p className="mt-2">
            You can also email us directly at{" "}
            <a className="text-link" href="mailto:support@rentx.us">
              support@rentx.us
            </a>
            .
          </p>
        </div>
      ) : null}

      <p className="text-sm text-muted">
        Information is for general guidance. We don&apos;t provide legal or financial advice.
      </p>
    </BubbleCard>
  );
}
