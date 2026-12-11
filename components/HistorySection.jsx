"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  History,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ProgressBar from "@/components/ui/ProgressBar";
import {
  addDaysKey,
  formatDayNumber,
  formatLongDate,
  formatShortDate,
  formatWeekday,
  isDateKey,
} from "@/lib/dates";
import {
  createEmptyRecord,
  getCompletion,
  hasActivity,
} from "@/lib/tasks";

export default function HistorySection({ records, tasks = [], learning = [], today, onEditDay }) {
  const taskIds = useMemo(() => tasks.map((task) => task.id), [tasks]);
  const tutorialIds = useMemo(() => learning.map((task) => task.id), [learning]);
  const [selectedDate, setSelectedDate] = useState(today);

  useEffect(() => {
    if (selectedDate > today) setSelectedDate(today);
  }, [selectedDate, today]);

  const entries = useMemo(
    () =>
      Object.values(records)
        .filter(hasActivity)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [records]
  );

  const selectedRecord =
    records[selectedDate] || createEmptyRecord(selectedDate);
  const completion = getCompletion(selectedRecord, taskIds, tutorialIds);
  const dayHasData = hasActivity(selectedRecord);
  const isSelectedToday = selectedDate === today;
  const canGoForward = selectedDate < today;

  const moveDay = (amount) => {
    const nextDate = addDaysKey(selectedDate, amount);
    if (nextDate > today) return;
    setSelectedDate(nextDate);
  };

  return (
    <section id="history" className="scroll-mt-24">
      <SectionHeading
        eyebrow="Your history"
        title="A record of the work"
        description="Move between dates, review what got done, and edit any day you need to update."
        action={
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" />
            {entries.length} {entries.length === 1 ? "day" : "days"} recorded
          </span>
        }
      />

      <div className="overflow-hidden rounded-[26px] border border-line bg-card shadow-card">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="border-b border-line p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted/80">
                  Day view
                </p>
                <h3 className="mt-1.5 font-display text-[30px] leading-none tracking-[-0.015em] text-ink">
                  {isSelectedToday ? "Today" : formatShortDate(selectedDate)}
                </h3>
                <p className="mt-1.5 text-[10px] text-muted">
                  {formatLongDate(selectedDate)}
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
                <button
                  type="button"
                  onClick={() => moveDay(-1)}
                  aria-label="Previous day"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-card hover:text-ink sm:h-7 sm:w-7"
                >
                  <ChevronLeft size={14} />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  max={today}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (!isDateKey(value)) return;
                    setSelectedDate(value > today ? today : value);
                  }}
                  aria-label="Choose a date to view"
                  className="h-11 w-[116px] bg-transparent px-0.5 text-center text-[11px] font-medium text-ink outline-none focus-visible:outline-none sm:h-7 sm:text-[10px]"
                />
                <button
                  type="button"
                  onClick={() => moveDay(1)}
                  disabled={!canGoForward}
                  aria-label="Next day"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-card hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 sm:h-7 sm:w-7"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between gap-4">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-[52px] leading-[0.85] tracking-[-0.03em] text-ink">
                  {completion.percent}
                </span>
                <span className="text-[18px] text-muted/60">%</span>
              </div>
              <p className="pb-1 text-right text-[10px] font-medium text-muted">
                <span className="font-semibold text-ink">
                  {completion.completed} of {completion.total}
                </span>
                <br />
                tasks complete
              </p>
            </div>

            <ProgressBar
              value={completion.percent}
              size="sm"
              label="Selected day completion"
              className="mt-4"
            />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted">
                  Applications
                </p>
                <p className="mt-1.5 text-[19px] font-semibold leading-none tabular-nums text-ink">
                  {selectedRecord.applications}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted">
                  Interview questions
                </p>
                <p className="mt-1.5 text-[19px] font-semibold leading-none tabular-nums text-ink">
                  {selectedRecord.interviewQuestions}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted/80">
                  Checklist
                </p>
                {!dayHasData ? (
                  <span className="text-[9px] font-medium text-muted/70">
                    No entry yet
                  </span>
                ) : null}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {completion.tasks.map((task) => (
                  <span
                    key={task.id}
                    className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[9.5px] font-medium ${
                      task.done
                        ? "border-successBorder bg-forest-pale text-forest-dark"
                        : "border-line bg-surface text-muted"
                    }`}
                  >
                    {task.done ? (
                      <CheckCircle2 size={11} className="shrink-0" />
                    ) : (
                      <Circle size={11} className="shrink-0 opacity-50" />
                    )}
                    <span className="truncate">{task.shortLabel}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onEditDay(selectedDate)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2.5 text-[10.5px] font-semibold text-canvas transition-colors hover:bg-forest-dark"
              >
                <History size={12} />
                {dayHasData
                  ? isSelectedToday
                    ? "Edit today"
                    : "Edit this day"
                  : "Log this day"}
                <ArrowUpRight size={12} />
              </button>
              {!isSelectedToday ? (
                <button
                  type="button"
                  onClick={() => setSelectedDate(today)}
                  className="text-[10px] font-medium text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  Jump to today
                </button>
              ) : null}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted/80">
                  Recent days
                </p>
                <h3 className="mt-1 text-[13px] font-semibold tracking-[-0.01em] text-ink">
                  Your progress, day by day
                </h3>
              </div>
              <CalendarDays size={16} className="text-muted/50" />
            </div>

            {entries.length > 0 ? (
              <div className="thin-scrollbar mt-4 max-h-[430px] space-y-1.5 overflow-y-auto pr-1">
                {entries.map((entry) => {
                  const entryCompletion = getCompletion(entry, taskIds, tutorialIds);
                  const isSelected = entry.date === selectedDate;
                  const entryIsToday = entry.date === today;

                  return (
                    <button
                      key={entry.date}
                      type="button"
                      onClick={() => setSelectedDate(entry.date)}
                      className={`group flex w-full items-center gap-2.5 rounded-xl border px-2 py-2 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-forest/25 bg-forest-pale"
                          : "border-transparent hover:border-line hover:bg-surface"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border text-center ${
                          isSelected
                            ? "border-ink bg-ink text-canvas"
                            : "border-line bg-surface text-ink"
                        }`}
                      >
                        <span className="text-[7.5px] font-bold uppercase tracking-[0.08em] opacity-55">
                          {formatWeekday(entry.date).slice(0, 3)}
                        </span>
                        <span className="mt-0.5 text-[13px] font-semibold leading-none">
                          {formatDayNumber(entry.date)}
                        </span>
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-[11.5px] font-semibold text-ink">
                          {entryIsToday ? "Today" : formatShortDate(entry.date)}
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-muted">
                          {entry.applications} apps · {entry.interviewQuestions} questions
                        </span>
                      </span>

                      <span className="flex w-14 shrink-0 flex-col items-end gap-1">
                        <span className="text-[10px] font-semibold tabular-nums text-ink">
                          {entryCompletion.percent}%
                        </span>
                        <ProgressBar
                          value={entryCompletion.percent}
                          size="xs"
                          label={`${formatShortDate(entry.date)} completion`}
                          className="w-12"
                          barClassName={`${
                            entryCompletion.percent === 100
                              ? "bg-forest"
                              : "bg-forest/50"
                          }`}
                        />
                      </span>

                      <ChevronRight
                        size={13}
                        className="shrink-0 text-muted/35 transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-muted">
                  <History size={17} strokeWidth={1.7} />
                </span>
                <p className="mt-3 text-[12px] font-semibold text-ink">
                  Your history starts with one task.
                </p>
                <p className="mt-1.5 max-w-[230px] text-[10px] leading-5 text-muted">
                  Complete something today and this space will fill up with
                  the days you showed up.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
