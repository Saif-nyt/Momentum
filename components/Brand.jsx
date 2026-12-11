export function BrandMark({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-hero text-lime ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6.5 17V7l5.5 5.5L17.5 7v10" />
      </svg>
    </span>
  );
}

export default function Brand({ compact = false }) {
  return (
    <a
      href="#home"
      className="group inline-flex min-h-[44px] items-center gap-2.5"
      aria-label="Momentum home"
    >
      <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-3" />
      <span className="flex flex-col">
        <span className="text-[16px] font-semibold tracking-[-0.025em] text-ink">
          Momentum
        </span>
        {!compact ? (
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
            Developer track
          </span>
        ) : null}
      </span>
    </a>
  );
}
