import { CalendarCheck2, Flame, Timer, Trophy } from "lucide-react";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatShortDate, formatWeekday } from "@/lib/dates";

export default function WeeklyOverview({ weekly, statistics }) {
  const maxCompleted = Math.max(1, ...weekly.days.map((day) => day.completed));
  const productiveLabel = weekly.mostProductiveDay
    ? formatWeekday(weekly.mostProductiveDay)
    : "No data yet";
  const productiveTitle = weekly.mostProductiveDay
    ? `${formatWeekday(weekly.mostProductiveDay)}, ${formatShortDate(weekly.mostProductiveDay)} — ${weekly.mostProductiveCount} completed`
    : undefined;

  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
            This week
          </p>
          <h3 className="mt-1.5 font-display text-[24px] leading-none tracking-[-0.01em] text-ink">
            Weekly progress
          </h3>
        </div>
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-semibold tabular-nums text-ink">
          {weekly.percent}%
        </span>
      </div>

      <div className="mt-5 flex h-28 items-end justify-between gap-1.5 sm:gap-2">
        {weekly.days.map((day) => {
          const height = day.completed > 0
            ? Math.max(8, Math.round((day.completed / maxCompleted) * 100))
            : 3;
          return (
            <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[9px] font-semibold tabular-nums text-muted">
                {day.completed}
              </span>
              <div
                className="flex w-full max-w-[34px] flex-1 items-end overflow-hidden rounded-md"
                title={`${formatWeekday(day.date)}: ${day.completed} tasks completed`}
              >
                <span
                  className={`block w-full rounded-md transition-[height] duration-500 ${
                    day.completed === 0
                      ? "bg-line"
                      : day.isToday
                        ? "bg-forest"
                        : "bg-forest/45"
                  }`}
                  style={{ height: `${height}%` }}
                  aria-hidden="true"
                />
              </div>
              <span
                className={`text-[9px] font-medium ${
                  day.isToday ? "font-semibold text-forest" : "text-muted"
                }`}
              >
                {formatWeekday(day.date).slice(0, 3)}
              </span>
            </div>
          );
        })}
      </div>

      <ProgressBar
        value={weekly.percent}
        size="sm"
        label="Weekly completion"
        className="mt-4"
      />

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface px-2.5 py-2">
          <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.06em] text-muted">
            <CalendarCheck2 size={10} /> Completed
          </span>
          <p className="mt-1.5 text-[17px] font-semibold leading-none tabular-nums text-ink">
            {weekly.completedThisWeek}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-2.5 py-2">
          <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.06em] text-muted">
            <Timer size={10} /> Focus
          </span>
          <p className="mt-1.5 text-[17px] font-semibold leading-none tabular-nums text-ink">
            {weekly.focusMinutes}
            <span className="ml-1 text-[9px] font-normal text-muted">min</span>
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-2.5 py-2">
          <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.06em] text-muted">
            <Trophy size={10} /> Best day
          </span>
          <p
            className="mt-1.5 truncate text-[12px] font-semibold leading-tight text-ink"
            title={productiveTitle}
          >
            {productiveLabel}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-2.5 py-2">
          <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.06em] text-muted">
            <Flame size={10} /> Streak
          </span>
          <p className="mt-1.5 text-[17px] font-semibold leading-none tabular-nums text-ink">
            {statistics?.currentStreak ?? 0}
            <span className="ml-1 text-[9px] font-normal text-muted">days</span>
          </p>
        </div>
      </div>
    </div>
  );
}
