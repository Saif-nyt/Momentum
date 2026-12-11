import {
  Briefcase,
  CalendarCheck2,
  Flame,
  MessageSquare,
  Target,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ProgressBar from "@/components/ui/ProgressBar";

function StatCard({
  label,
  value,
  suffix,
  description,
  icon: Icon,
  tone,
  progress,
  className = "",
}) {
  return (
    <div
      className={`flex min-h-[132px] flex-col justify-between rounded-2xl border border-line bg-card p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(25,27,23,0.03),0_16px_36px_rgba(25,27,23,0.055)] ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-muted">
          {label}
        </p>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tone}`}
        >
          <Icon size={13} strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-5">
        <p className="flex items-baseline gap-1.5 text-[28px] font-semibold leading-none tracking-[-0.045em] tabular-nums text-ink">
          {value}
          {suffix ? (
            <span className="text-[10px] font-medium tracking-[0] text-muted">
              {suffix}
            </span>
          ) : null}
        </p>
        <p className="mt-1.5 text-[9.5px] leading-4 text-muted">{description}</p>
        {progress !== undefined ? (
          <ProgressBar
            value={progress}
            size="xs"
            label={label}
            className="mt-3"
            barClassName="bg-blueFg"
          />
        ) : null}
      </div>
    </div>
  );
}

export default function StatsSection({ statistics }) {
  const cards = [
    {
      label: "Applications",
      value: statistics.totalApplications,
      description: "Applications sent all-time",
      icon: Briefcase,
      tone: "bg-forest-soft text-forest",
    },
    {
      label: "Interview prep",
      value: statistics.totalQuestions,
      description: "Questions answered all-time",
      icon: MessageSquare,
      tone: "bg-amberSoft text-amberFg",
    },
    {
      label: "Current streak",
      value: statistics.currentStreak,
      suffix: "days",
      description: `Current streak · ${statistics.longestStreak} day best`,
      icon: Flame,
      tone: "bg-amberSoft text-amberFg",
    },
    {
      label: "Weekly completion",
      value: `${statistics.weeklyPercent}%`,
      description: "Completion over the last 7 days",
      icon: Target,
      tone: "bg-blueSoft text-blueFg",
      progress: statistics.weeklyPercent,
    },
    {
      label: "Productive days",
      value: statistics.productiveDays,
      description: "Days with any activity logged",
      icon: CalendarCheck2,
      tone: "bg-roseSoft text-roseFg",
    },
  ];

  return (
    <section id="insights" className="scroll-mt-24">
      <SectionHeading
        eyebrow="Insights"
        title="Consistency, at a glance"
        description="A simple read on the volume of work you have put in and the habit you are building."
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((card, index) => (
          <StatCard
            key={card.label}
            {...card}
            className={
              index === cards.length - 1
                ? "col-span-2 md:col-span-1"
                : ""
            }
          />
        ))}
      </div>
    </section>
  );
}
