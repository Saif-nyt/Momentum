"use client";

import { Check } from "lucide-react";

export default function CheckRow({
  title,
  description,
  checked,
  onChange,
  progress,
  disabled = false,
  action,
  hint,
  className = "",
}) {
  return (
    <div
      className={[
        "flex items-start gap-1.5 rounded-xl border px-2 py-1.5 transition-all duration-200 sm:gap-2.5 sm:px-3 sm:py-2.5",
        checked
          ? "border-forest/20 bg-forest-pale"
          : "border-line/70 bg-surface2 hover:border-line",
        disabled ? "opacity-60" : "",
        className,
      ].join(" ")}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-8 sm:w-8",
          disabled ? "cursor-not-allowed" : "active:bg-line/50",
        ].join(" ")}
      >
        <span
          className={[
            "flex h-[22px] w-[22px] items-center justify-center rounded-full border transition-all duration-200 sm:h-[18px] sm:w-[18px]",
            checked
              ? "border-forest bg-forest text-canvas"
              : "border-muted/40 bg-card hover:border-forest/60",
          ].join(" ")}
        >
          {checked ? <Check size={12} strokeWidth={3} /> : null}
        </span>
      </button>

      <div className="min-w-0 flex-1 py-2 sm:py-0">
        <button
          type="button"
          onClick={() => onChange(!checked)}
          disabled={disabled}
          className="block w-full text-left"
        >
          <span
            className={[
              "block break-words text-[13.5px] font-medium leading-snug tracking-[-0.01em] sm:text-[12.5px]",
              checked ? "text-ink/50 line-through decoration-ink/20" : "text-ink",
            ].join(" ")}
          >
            {title}
          </span>
          {description ? (
            <span
              className={[
                "mt-0.5 block text-[11px] leading-relaxed sm:text-[10.5px]",
                checked ? "text-muted/60" : "text-muted",
              ].join(" ")}
            >
              {description}
            </span>
          ) : null}
          {hint ? (
            <span className="mt-1.5 block">
              <span
                className={[
                  "inline-flex items-center rounded-full px-2 py-[2px] text-[8px] font-semibold uppercase tracking-[0.08em]",
                  checked ? "bg-forest/10 text-forest" : "bg-track text-muted",
                ].join(" ")}
              >
                {hint}
              </span>
            </span>
          ) : null}
        </button>
      </div>

      {typeof progress === "number" ? (
        <div className="flex shrink-0 flex-col items-end gap-1.5 py-2 sm:py-0.5">
          <span className="text-[9px] font-semibold tabular-nums text-muted">
            {progress}%
          </span>
          <span className="h-[3px] w-10 overflow-hidden rounded-full bg-track">
            <span
              className="block h-full rounded-full bg-forest transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </span>
        </div>
      ) : null}

      {action ? <div className="shrink-0 py-2 sm:py-0.5">{action}</div> : null}
    </div>
  );
}
