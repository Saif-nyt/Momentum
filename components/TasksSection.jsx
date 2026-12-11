"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Circle,
  ListChecks,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Modal from "@/components/ui/Modal";
import TaskForm from "@/components/ui/TaskForm";
import { Button } from "@/components/ui/Button";
import { formatShortDate } from "@/lib/dates";
import {
  getCategoryShortLabel,
  getPriorityRank,
} from "@/lib/tasks";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
];

const PRIORITY_STYLES = {
  high: "bg-dangerBg text-dangerFg",
  medium: "bg-amberSoft text-amberFg",
  low: "bg-track text-muted",
};

function dueMeta(task, completed, today) {
  if (!task.dueDate) return null;
  const overdue = !completed && task.dueDate < today;
  const isToday = task.dueDate === today;
  return {
    label: isToday ? "Due today" : overdue ? "Overdue" : `Due ${formatShortDate(task.dueDate)}`,
    className: overdue
      ? "text-dangerFg"
      : isToday
        ? "text-warnFg"
        : "text-muted",
  };
}

function TaskRow({ task, completed, today, onToggle, onEdit, onDelete, busy }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const due = dueMeta(task, completed, today);

  return (
    <div
      className={`relative rounded-xl border px-2 py-1.5 transition-colors sm:px-3 ${
        completed
          ? "border-line/60 bg-surface/60"
          : "border-line bg-surface2"
      }`}
    >
      <div className="flex items-start gap-1.5 sm:gap-2.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={completed}
          aria-label={`Mark ${task.title} ${completed ? "incomplete" : "complete"}`}
          disabled={busy}
          onClick={() => onToggle(task.id, !completed)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors active:bg-line/40 disabled:opacity-50"
        >
          <span
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border transition-all ${
              completed
                ? "border-forest bg-forest text-canvas"
                : "border-muted/40 bg-card"
            }`}
          >
            {completed ? <Check size={12} strokeWidth={3} /> : null}
          </span>
        </button>

        <div className="min-w-0 flex-1 py-1.5">
          <p
            className={`break-words text-[13.5px] font-medium leading-snug sm:text-[13px] ${
              completed ? "text-ink/45 line-through" : "text-ink"
            }`}
          >
            {task.title}
          </p>
          {task.description ? (
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
              {task.description}
            </p>
          ) : null}

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-[2px] text-[8px] font-semibold uppercase tracking-[0.06em] ${
                PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
              }`}
            >
              {task.priority}
            </span>
            <span className="rounded-full bg-track px-2 py-[2px] text-[8px] font-semibold uppercase tracking-[0.06em] text-muted">
              {getCategoryShortLabel(task.category)}
            </span>
            {due ? (
              <span className={`inline-flex items-center gap-1 text-[9px] font-medium ${due.className}`}>
                <CalendarDays size={10} /> {due.label}
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          aria-label={`Options for ${task.title}`}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:text-ink active:bg-line/40 sm:h-8 sm:w-8"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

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

export default function TasksSection({
  tasks,
  record,
  toggleTask,
  createTask,
  editTask,
  deleteTask,
  isToday,
  activeDate,
}) {
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const completedMap = record?.taskCompleted || {};
  const completedCount = tasks.filter((task) => completedMap[task.id]).length;
  const pendingCount = tasks.length - completedCount;

  const visible = useMemo(() => {
    const list = tasks.filter((task) => {
      if (filter === "pending") return !completedMap[task.id];
      if (filter === "completed") return Boolean(completedMap[task.id]);
      return true;
    });

    return [...list].sort((a, b) => {
      const doneA = completedMap[a.id] ? 1 : 0;
      const doneB = completedMap[b.id] ? 1 : 0;
      if (doneA !== doneB) return doneA - doneB;
      const rank = getPriorityRank(a.priority) - getPriorityRank(b.priority);
      if (rank !== 0) return rank;
      return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    });
  }, [tasks, completedMap, filter]);

  const handleCreate = async (values) => {
    const ok = await createTask(values);
    if (ok) setAdding(false);
    return ok;
  };

  const handleEdit = async (values) => {
    if (!editing) return false;
    setBusyId(editing.id);
    const ok = await editTask(editing.id, values);
    setBusyId(null);
    if (ok) setEditing(null);
    return ok;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    const ok = await deleteTask(deleting.id);
    setBusyId(null);
    if (ok) setDeleting(null);
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
      <SectionHeading
        eyebrow="Task management"
        title="My tasks"
        description={
          isToday
            ? "Capture what matters, then clear it one task at a time."
            : "Tasks are shared across days; completions below belong to the selected day."
        }
        action={
          <Button variant="subtle" onClick={() => setAdding(true)} className="gap-1.5">
            <Plus size={14} /> Add task
          </Button>
        }
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
          {FILTERS.map((item) => {
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={isActive}
                className={`min-h-[44px] rounded-lg px-3 text-[11px] font-semibold transition-colors ${
                  isActive ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] font-medium text-muted">
          <span className="font-semibold text-ink">{pendingCount}</span> pending ·{" "}
          <span className="font-semibold text-ink">{completedCount}</span> done
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface px-5 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-card text-muted">
            <ListChecks size={19} strokeWidth={1.7} />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-ink">No tasks yet</p>
          <p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-muted">
            Add your first task to start building today&apos;s progress.
          </p>
          <Button onClick={() => setAdding(true)} className="mt-4 gap-1.5">
            <Plus size={14} /> Add your first task
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-5 py-6 text-center">
          <Circle size={18} className="mx-auto text-muted/50" />
          <p className="mt-2 text-[12px] font-medium text-ink">
            {filter === "pending" ? "Nothing pending — all caught up." : "No completed tasks yet."}
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-2 min-h-[44px] text-[11px] font-semibold text-forest"
          >
            Show all tasks
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              completed={Boolean(completedMap[task.id])}
              today={activeDate}
              busy={busyId === task.id}
              onToggle={toggleTask}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <Modal
        open={adding}
        title="New task"
        description="A clear next step is enough."
        onClose={() => setAdding(false)}
      >
        <TaskForm
          mode="create"
          kind="task"
          onSubmit={handleCreate}
          onCancel={() => setAdding(false)}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="Edit task"
        description="Update the details for this task."
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <TaskForm
            mode="edit"
            kind="task"
            task={editing}
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        title="Delete this task?"
        description={
          deleting
            ? `Deleting "${deleting.title}" also removes its completions from past days.`
            : undefined
        }
        onClose={() => setDeleting(null)}
      >
        <div className="flex items-center justify-end gap-2">
          <Button variant="subtle" onClick={() => setDeleting(null)}>
            Keep task
          </Button>
          <Button
            onClick={handleDelete}
            className="bg-dangerFg text-canvas hover:bg-dangerFg/85"
            disabled={busyId === deleting?.id}
          >
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
