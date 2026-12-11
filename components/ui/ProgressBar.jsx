const HEIGHTS = {
  xs: "h-1",
  sm: "h-1.5",
  md: "h-2",
  lg: "h-2.5",
};

export default function ProgressBar({
  value = 0,
  label = "Progress",
  size = "md",
  className = "",
  trackClassName = "bg-track",
  barClassName = "bg-forest",
}) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${HEIGHTS[size] || HEIGHTS.md} ${trackClassName} ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safeValue)}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClassName}`}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
