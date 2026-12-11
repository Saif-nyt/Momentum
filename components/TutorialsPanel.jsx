"use client";

import { useState } from "react";
import { CheckCircle, Circle, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import CheckRow from "@/components/ui/CheckRow";
import ProgressBar from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { getTutorialProgress, getTutorialTypeLabel } from "@/lib/tasks";

function TaskRow({ task, completed, disabled, onToggle, onEdit, onDelete, busy }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="relative">
      <CheckRow
        title={task.title}
        description={task.description || undefined}
        hint={getTutorialTypeLabel(task.type)}
        checked={completed}
        disabled={disabled || busy}
        onChange={(value) => onToggle(task, value)}
        action={
          <button
            type="button"
            aria-label={"Options for " + task.title}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-track/60 hover:text-ink sm:h-7 sm:w-7"
          >
            <MoreHorizontal size={15} />
          </button>
        }
      />

      {task.notes ? (
        <p className="ml-3 mt-1 border-l-2 border-line pl-2.5 text-[10.5px] leading-relaxed text-muted sm:ml-9">
          <span className="font-semibold text-ink/70">Notes: </span>
          {task.notes}
        </p>
      ) : null}

      {menuOpen ? (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-1 top-11 z-20 w-36 overflow-hidden rounded-xl border border-line bg-card shadow-float">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(task);
              }}
              className="flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-[12px] text-ink transition-colors hover:bg-surface"
            >
              <Pencil size={12} /> Edit task
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(task);
              }}
              className="flex min-h-[44px] w-full items-center gap-2 border-t border-line/70 px-3 py-2 text-[12px] text-dangerFg transition-colors hover:bg-dangerBg"
            >
              <Trash2 size={12} /> Delete task
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function TutorialsPanel({
  tasks = [],
  completedMap = {},
  canComplete,
  onToggle,
  onAdd,
  onEdit,
  onDelete,
  busyId,
}) {
  const [showCompleted, setShowCompleted] = useState(true);

  const withState = tasks.map((task) => ({
    ...task,
    completed: Boolean(completedMap[task.id]),
  }));
  const progress = getTutorialProgress(withState);
  const shown = showCompleted ? withState : withState.filter((task) => !task.completed);

  return (
    <div className="space-y-2">
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-center">
          <Circle size={18} className="mx-auto text-muted/50" />
          <p className="mt-2 text-[12.5px] font-medium text-ink">No learning tasks yet</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Add the course, practice or project you are working through. Progress
            starts at 0% until the first task is complete.
          </p>
        </div>
      ) : (
        shown.map((task, index) => (
          <TaskRow
            key={"task-" + String(task.id || index)}
            task={task}
            completed={task.completed}
            disabled={!canComplete}
            busy={busyId === task.id}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      )}

      {tasks.length > 0 && shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-3 text-center text-[10.5px] text-muted">
          Everything here is complete. Turn &ldquo;Show all&rdquo; back on to see every task.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <Button variant="subtle" onClick={onAdd} className="gap-1.5">
            <Plus size={14} /> Add task
          </Button>
          {tasks.length > 0 ? (
            <Toggle checked={showCompleted} onChange={setShowCompleted} label="Show all" />
          ) : null}
        </div>
        {tasks.length > 0 ? (
          <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold tabular-nums text-muted">
            <CheckCircle size={12} className="text-forest" />
            {progress.completed} / {progress.total}
          </span>
        ) : null}
      </div>

      {tasks.length > 0 ? (
        <div className="pt-0.5">
          <ProgressBar
            value={progress.percent}
            size="sm"
            label="Learning tasks completed"
            barClassName="bg-roseFg"
          />
          <div className="mt-1.5 flex items-center justify-between text-[9px] font-medium text-muted">
            <span>{progress.total - progress.completed} remaining</span>
            <span className="tabular-nums">{progress.percent}%</span>
          </div>
        </div>
      ) : null}

      {!canComplete ? (
        <p className="text-[9.5px] leading-relaxed text-muted/80">
          Completion is tracked for today. Open today to tick tasks off.
        </p>
      ) : null}
    </div>
  );
}
