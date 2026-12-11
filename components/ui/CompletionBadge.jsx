import { Check } from "lucide-react";

const STATUSES = {
  done: {
    label: "Complete",
    className: "border-successBorder bg-forest-soft text-forest",
  },
  started: {
    label: "In progress",
    className: "border-warnBorder bg-amberSoft text-amberFg",
  },
  idle: {
    label: "Not started",
    className: "border-line bg-surface text-muted",
  },
};

export default function CompletionBadge({ status = "idle" }) {
  const config = STATUSES[status] || STATUSES.idle;
  const isDone = status === "done";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${config.className}`}
    >
      {isDone ? <Check size={10} strokeWidth={3} /> : null}
      <span>{config.label}</span>
    </span>
  );
}
