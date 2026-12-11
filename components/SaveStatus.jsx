"use client";

import { AlertCircle, Cloud, LoaderCircle } from "lucide-react";

const STATES = {
  loading: {
    label: "Loading",
    className: "text-muted",
    dot: "bg-[#C9CBC1]",
    icon: LoaderCircle,
  },
  saving: {
    label: "Saving",
    className: "text-muted",
    dot: "bg-[#9BA17F]",
    icon: LoaderCircle,
  },
  saved: {
    label: "Saved",
    className: "text-muted",
    dot: "bg-forest",
    icon: Cloud,
  },
  error: {
    label: "Save unavailable",
    className: "text-dangerFg",
    dot: "bg-dangerFg",
    icon: AlertCircle,
  },
};

export default function SaveStatus({ compact = false, state = "saved" }) {
  const config = STATES[state] || STATES.saved;
  const Icon = config.icon;
  const spin = state === "saving" || state === "loading";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3 py-1.5 text-[10px] font-medium tracking-[0.01em] ${config.className}`}
      title={
        state === "error"
          ? "We could not reach the server — your last change was not saved"
          : "Your progress is saved to your account"
      }
      aria-live="polite"
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
        {state === "saving" ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-[#9BA17F] opacity-40" />
        ) : null}
      </span>
      <span>{config.label}</span>
      {!compact && state === "saved" ? (
        <Icon size={11} strokeWidth={1.8} className="opacity-50" />
      ) : null}
      {spin ? (
        <LoaderCircle size={11} className="animate-spin opacity-45" />
      ) : null}
    </span>
  );
}
