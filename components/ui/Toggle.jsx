export function Toggle({ checked, onChange, label = "Show completed tasks" }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-[44px] items-center gap-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
    >
      <span
        className={[
          "relative h-[18px] w-[30px] rounded-full transition-colors duration-200",
          checked ? "bg-forest/80" : "bg-line",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-[3px] h-[12px] w-[12px] rounded-full bg-white shadow-sm transition-all duration-200",
            checked ? "left-[15px]" : "left-[3px]",
          ].join(" ")}
        />
      </span>
      {label}
    </button>
  );
}
