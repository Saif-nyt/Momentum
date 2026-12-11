import CompletionBadge from "./CompletionBadge";

const TONES = {
  forest: {
    icon: "bg-forest-soft text-forest",
    number: "text-forest/60",
  },
  amber: {
    icon: "bg-amberSoft text-amberFg",
    number: "text-amberFg/60",
  },
  blue: {
    icon: "bg-blueSoft text-blueFg",
    number: "text-blueFg/60",
  },
  rose: {
    icon: "bg-roseSoft text-roseFg",
    number: "text-roseFg/60",
  },
};

export default function TaskCard({
  number,
  title,
  description,
  icon: Icon,
  tone = "forest",
  status = "idle",
  action,
  children,
}) {
  const colors = TONES[tone] || TONES.forest;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-4 shadow-card transition-shadow duration-300 hover:shadow-float sm:rounded-[22px] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.icon}`}
          >
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0 pt-0.5">
            <p
              className={`text-[9px] font-bold uppercase tracking-[0.16em] ${colors.number}`}
            >
              Priority {number}
            </p>
            <h3 className="mt-1 text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
              {title}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {action}
          <CompletionBadge status={status} />
        </div>
      </div>

      <p className="mt-3 text-[11.5px] leading-[1.6] text-muted">{description}</p>
      <div className="mt-auto pt-4">{children}</div>
    </article>
  );
}
