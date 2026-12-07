"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  GoogleReCaptchaProvider,
  useGoogleReCaptcha,
} from "react-google-recaptcha-v3";
import { CheckCircle2 } from "lucide-react";

type BookingFormValues = {
  name: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  message: string;
};

const EVENT_TYPES = [
  "Wedding",
  "Birthday Party",
  "Corporate Event",
  "Pub/Club Night",
  "Anniversary",
  "Other",
];

function BookingFormInner() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>();

  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">(
    "idle"
  );

  const onSubmit = async (data: BookingFormValues) => {
    setSubmitState("idle");

    try {
      if (!executeRecaptcha) {
        throw new Error("reCAPTCHA has not loaded yet");
      }

      const recaptchaToken = await executeRecaptcha("booking_form_submit");

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, recaptchaToken }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setSubmitState("success");
      reset();
    } catch (error) {
      console.error("Booking form submit failed:", error);
      setSubmitState("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-10 rounded-2xl border border-brand-cream/10 bg-brand-navy/10 p-6 shadow-xl shadow-black/40 sm:p-10"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Full Name *
          </label>
          <input
            type="text"
            {...register("name", { required: "Name is required" })}
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream placeholder-brand-cream/30 focus:border-brand-gold focus:outline-none"
            placeholder="Your name"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-brand-red">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Email *
          </label>
          <input
            type="email"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            })}
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream placeholder-brand-cream/30 focus:border-brand-gold focus:outline-none"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-brand-red">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Phone Number
          </label>
          <input
            type="tel"
            {...register("phone")}
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream placeholder-brand-cream/30 focus:border-brand-gold focus:outline-none"
            placeholder="07xxx xxxxxx"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Event Type
          </label>
          <select
            {...register("eventType")}
            defaultValue=""
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream focus:border-brand-gold focus:outline-none"
          >
            <option value="" disabled>
              Select event type
            </option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Event Date
          </label>
          <input
            type="date"
            {...register("eventDate")}
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream focus:border-brand-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
            Venue / Location
          </label>
          <input
            type="text"
            {...register("venue")}
            className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream placeholder-brand-cream/30 focus:border-brand-gold focus:outline-none"
            placeholder="Venue name or location"
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="mb-1 block text-sm font-semibold text-brand-cream/90">
          Message / Additional Info
        </label>
        <textarea
          {...register("message")}
          rows={4}
          className="w-full rounded-md border border-brand-cream/20 bg-black/50 px-4 py-2.5 text-brand-cream placeholder-brand-cream/30 focus:border-brand-gold focus:outline-none"
          placeholder="Tell Jimbo more about your event..."
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 w-full rounded-full bg-brand-red px-6 py-3 text-sm font-bold uppercase tracking-wide text-brand-cream transition-colors hover:bg-brand-red/90 disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Sending..." : "Send Enquiry"}
      </button>

      {submitState === "success" && (
        <div className="mt-4 flex items-center gap-3 rounded-md bg-brand-gold/10 px-4 py-4">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-brand-gold" />
          <p className="text-sm font-semibold text-brand-gold">
            Thanks! DJ Jimbo will be in touch soon 🎵
          </p>
        </div>
      )}
      {submitState === "error" && (
        <p className="mt-4 rounded-md bg-brand-red/10 px-4 py-3 text-sm font-semibold text-brand-red">
          Something went wrong, please call 07756 790 528
        </p>
      )}

      <p className="mt-4 text-xs text-brand-cream/40">
        This site is protected by reCAPTCHA and the Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-brand-gold"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-brand-gold"
        >
          Terms of Service
        </a>{" "}
        apply.
      </p>
    </form>
  );
}

export default function BookingForm() {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

  return (
    <section id="book" className="bg-black px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 className="font-display text-4xl text-brand-gold sm:text-5xl">
            BOOK DJ JIMBO
          </h2>
          <span className="mx-auto mt-3 block h-1 w-20 rounded-full bg-brand-gold" />
        </div>

        <GoogleReCaptchaProvider reCaptchaKey={siteKey}>
          <BookingFormInner />
        </GoogleReCaptchaProvider>
      </div>
    </section>
  );
}
