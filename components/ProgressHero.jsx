import { Flame, Plus, Sparkles, Timer } from "lucide-react";
import DailyRing from "@/components/DailyRing";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatLongDate } from "@/lib/dates";
import { getMotivationalMessage } from "@/lib/tasks";

export default function ProgressHero({
  completion,
  record,
  isToday,
  activeDate,
  statistics,
  onQuickAdd,
}) {
  const remaining = completion.total - completion.completed;
  const message = getMotivationalMessage(completion.percent);

  return (
    <section className="relative overflow-hidden rounded-[26px] bg-hero px-4 py-5 text-white shadow-float sm:px-7 sm:py-7">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-[280px] w-[280px] rounded-full border border-white/[0.055]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-[170px] w-[170px] rounded-full border border-white/[0.04]"
        aria-hidden="true"
      />

      <div className="relative grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-9">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/65">
              <Sparkles size={11} className="text-lime" />
              {isToday ? "Today's progress" : "Past day snapshot"}
            </span>
            <span className="text-[9px] font-medium uppercase tracking-[0.12em] text-white/35">
              {formatLongDate(activeDate, false)}
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-end gap-1.5">
                <span className="text-[58px] font-semibold leading-[0.78] tracking-[-0.08em] tabular-nums sm:text-[80px]">
                  {completion.percent}
                </span>
                <span className="mb-1 text-[22px] font-light leading-none text-white/30 sm:text-[25px]">
                  %
                </span>
              </div>
              <p className="mt-3 text-[12px] text-white/50">
                <span className="font-semibold text-white/90">
                  {completion.completed} of {completion.total}
                </span>{" "}
                tasks completed
              </p>
            </div>

            <DailyRing
              percent={completion.percent}
              size={78}
              strokeWidth={6}
              textClassName="text-white"
              className="hidden lg:block"
            />
          </div>

          <ProgressBar
            value={completion.percent}
            size="lg"
            label="Overall daily completion"
            trackClassName="bg-white/[0.09]"
            barClassName="bg-lime"
            className="mt-4 sm:mt-6"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[9px] font-medium uppercase tracking-[0.1em] text-white/30">
            <span>{remaining === 0 ? "All clear for today" : `${remaining} tasks remaining`}</span>
            <span className="w-full leading-relaxed lg:hidden">{message}</span>
          </div>

          {onQuickAdd ? (
            <button
              type="button"
              onClick={onQuickAdd}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-lime px-4 text-[12.5px] font-semibold text-[#191B17] transition-transform duration-150 active:scale-[0.99] sm:w-auto"
            >
              <Plus size={16} strokeWidth={2.4} />
              Quick add task
            </button>
          ) : null}
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="hidden lg:block">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
              Daily note
            </p>
            <p className="mt-2.5 max-w-md font-display text-[25px] leading-[1.14] tracking-[0.005em] text-white/90">
              {message}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
              <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.08em] text-white/35">
                <Flame size={10} /> Streak
              </span>
              <p className="mt-2 text-[20px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {statistics?.currentStreak ?? 0}
                <span className="ml-1 text-[9px] font-normal text-white/35">days</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
              <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.08em] text-white/35">
                <Timer size={10} /> Focus
              </span>
              <p className="mt-2 text-[20px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {record.focusMinutes || 0}
                <span className="ml-1 text-[9px] font-normal text-white/35">min</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
              <span className="flex items-center gap-1 text-[8.5px] font-medium uppercase tracking-[0.08em] text-white/35">
                Longest
              </span>
              <p className="mt-2 text-[20px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {statistics?.longestStreak ?? 0}
                <span className="ml-1 text-[9px] font-normal text-white/35">days</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
