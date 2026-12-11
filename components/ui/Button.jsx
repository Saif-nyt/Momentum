const VARIANTS = {
  primary:
    "bg-ink text-canvas hover:bg-ink/85 disabled:bg-ink/50 rounded-full px-4 py-2 sm:min-h-0 sm:px-3.5 sm:py-1.5",
  subtle:
    "border border-line bg-surface text-ink hover:border-muted/40 hover:bg-card rounded-full px-4 py-2 sm:min-h-0 sm:px-3 sm:py-1.5",
  ghost:
    "text-muted hover:text-ink rounded-full px-3 py-2 sm:min-h-0 sm:px-2.5 sm:py-1.5",
  icon:
    "border border-line bg-card text-muted hover:text-ink rounded-full h-11 w-11 justify-center sm:h-7 sm:w-7",
  danger: "text-dangerFg hover:text-dangerFg/75 rounded-full px-2 py-1.5",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        "inline-flex min-h-[44px] items-center gap-1.5 text-[12px] font-semibold tracking-[-0.005em] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[11px]",
        VARIANTS[variant] || VARIANTS.primary,
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
