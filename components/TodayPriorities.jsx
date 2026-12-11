"use client";

import { ArrowRight, Check, CheckCircle2, Circle, Plus } from "lucide-react";
import { getCategoryShortLabel, getPriorityRank } from "@/lib/tasks";

const PRIORITY_STYLES = {
  high: "bg-dangerBg text-dangerFg",
  medium: "bg-amberSoft text-amberFg",
  low: "bg-track text-muted",
};

export default function TodayPriorities({
  completion,
  tasks,
  record,
  toggleTask,
  onQuickAdd,
  activeDateLabel,
}) {
  const completedMap = record?.taskCompleted || {};
  const pending = tasks
    .filter((task) => !completedMap[task.id])
    .sort((a, b) => {
      const rank = getPriorityRank(a.priority) - getPriorityRank(b.priority);
      if (rank !== 0) return rank;
      return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    });
  const doneCount = tasks.filter((task) => completedMap[task.id]).length;
  const orderedTasks = [
    ...pending,
    ...tasks.filter((task) => completedMap[task.id]),
  ].slice(0, 4);
  const coreItems = completion.items.filter(
    (item) => item.id !== "tasks" && item.id !== "learning"
  );

  return (
    <div className="grid gap-3.5 md:grid-cols-2">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
              {activeDateLabel || "Today"}
            </p>
            <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
              Today&apos;s priorities
            </h3>
          </div>
          <a
            href="#tasks"
            className="inline-flex min-h-[44px] items-center gap-1 text-[10.5px] font-semibold text-forest"
          >
            Open <ArrowRight size={12} />
          </a>
        </div>

        <ul className="mt-2 divide-y divide-line/70">
          {coreItems.map((item) => (
            <li key={item.id}>
              <a
                href={item.id === "reactNextRevision" ? "#learning" : "#tasks"}
                className="flex min-h-[52px] items-center gap-2.5 py-2 transition-colors hover:opacity-80"
              >
                {item.done ? (
                  <CheckCircle2 size={18} className="shrink-0 text-forest" />
                ) : (
                  <Circle size={18} className="shrink-0 text-muted/45" />
                )}
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[12.5px] font-medium ${
                      item.done ? "text-ink/50 line-through" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] font-medium tabular-nums text-muted">
                  {item.meta}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
              Your list
            </p>
            <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
              Today&apos;s tasks
            </h3>
          </div>
          <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[9.5px] font-semibold tabular-nums text-muted">
            {doneCount} / {tasks.length} done
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface px-4 py-5 text-center">
            <p className="text-[12.5px] font-medium text-ink">No tasks yet</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
              Add one small task to give today a clear next step.
            </p>
            <button
              type="button"
              onClick={onQuickAdd}
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-semibold text-canvas"
            >
              <Plus size={14} /> Add a task
            </button>
          </div>
        ) : (
          <>
            <ul className="mt-2 flex-1 divide-y divide-line/70">
              {orderedTasks.map((task) => {
                const done = Boolean(completedMap[task.id]);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={
                        done
                          ? `Mark ${task.title} as pending`
                          : `Mark ${task.title} complete`
                      }
                      onClick={() => toggleTask(task.id, !done)}
                      className="flex min-h-[52px] w-full items-center gap-2 py-1 text-left"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:text-forest active:bg-line/40">
                        <span
                          className={`flex h-[21px] w-[21px] items-center justify-center rounded-full border ${
                            done
                              ? "border-forest bg-forest text-canvas"
                              : "border-muted/40 bg-card"
                          }`}
                        >
                          <Check
                            size={12}
                            className={done ? "" : "text-transparent"}
                          />
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-[12.5px] font-medium ${
                            done ? "text-ink/50 line-through" : "text-ink"
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-muted">
                          <span
                            className={`rounded-full px-1.5 py-[1px] text-[8px] font-semibold uppercase tracking-[0.05em] ${
                              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                            }`}
                          >
                            {task.priority}
                          </span>
                          <span className="truncate">
                            {getCategoryShortLabel(task.category)}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {pending.length === 0 ? (
              <p className="mt-2 rounded-xl bg-forest-pale px-3 py-2.5 text-[11px] font-medium text-forest">
                Every task on your list is complete. Nice work.
              </p>
            ) : null}

            <a
              href="#tasks"
              className="mt-3 inline-flex min-h-[44px] items-center justify-between gap-2 border-t border-line pt-3 text-[11.5px] font-semibold text-ink"
            >
              <span>
                {pending.length > 0
                  ? `${pending.length} pending task${pending.length === 1 ? "" : "s"}`
                  : "Review your tasks"}
              </span>
              <ArrowRight size={14} className="text-muted" />
            </a>
          </>
        )}
      </div>
    </div>
  );
}
