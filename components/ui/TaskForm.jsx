"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/Field";
import { CATEGORIES, PRIORITIES, TUTORIAL_TYPES } from "@/lib/tasks";

const EMPTY_TASK = {
  title: "",
  description: "",
  category: "other",
  priority: "medium",
  dueDate: "",
};

const EMPTY_LEARNING = {
  title: "",
  description: "",
  notes: "",
  type: "course",
};

function initialValues(kind, task) {
  if (task) {
    if (kind === "learning") {
      return {
        title: task.title || "",
        description: task.description || "",
        notes: task.notes || "",
        type: task.type || "other",
      };
    }
    return {
      title: task.title || "",
      description: task.description || "",
      category: task.category || "other",
      priority: task.priority || "medium",
      dueDate: task.dueDate || "",
    };
  }
  return kind === "learning" ? { ...EMPTY_LEARNING } : { ...EMPTY_TASK };
}

export default function TaskForm({
  mode = "create",
  kind = "task",
  variant = "full",
  task,
  onSubmit,
  onCancel,
}) {
  const isLearning = kind === "learning";
  const isQuick = variant === "quick";
  const [values, setValues] = useState(() => initialValues(kind, task));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setValues(initialValues(kind, task));
    setError(null);
    setSaving(false);
  }, [task, mode, kind]);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = values.title.trim();

    if (!title) {
      setError("Give your task a title.");
      return;
    }

    setSaving(true);
    const payload = isLearning
      ? {
          title,
          description: values.description.trim(),
          notes: values.notes.trim(),
          type: values.type,
        }
      : {
          title,
          description: values.description.trim(),
          category: values.category,
          priority: values.priority,
          dueDate: values.dueDate || null,
        };

    const ok = await onSubmit(payload);
    setSaving(false);

    if (!ok) setError("Could not save the task. Please try again.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label={isLearning ? "Learning task title" : "Task title"}
        hint={isQuick ? "What is the one thing you want to move forward?" : undefined}
      >
        <TextInput
          autoFocus
          value={values.title}
          onChange={update("title")}
          placeholder={
            isLearning
              ? "e.g. Complete React hooks tutorial"
              : "e.g. Apply to three frontend roles"
          }
          maxLength={120}
          enterKeyHint="next"
        />
      </Field>

      {isLearning ? (
        <>
          <Field label="Description" hint="Optional — what does this cover?">
            <TextArea
              value={values.description}
              onChange={update("description")}
              placeholder="e.g. Build a small app that uses useEffect and useMemo."
              maxLength={400}
            />
          </Field>

          <Field label="Task type">
            <Select value={values.type} onChange={update("type")}>
              {TUTORIAL_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Notes" hint="Optional — record what you actually learned.">
            <TextArea
              value={values.notes}
              onChange={update("notes")}
              placeholder="Key takeaways, links, gaps to revisit…"
              maxLength={800}
              rows={3}
            />
          </Field>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <Select value={values.category} onChange={update("category")}>
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={values.priority} onChange={update("priority")}>
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {!isQuick ? (
            <Field label="Due date" hint="Optional">
              <TextInput
                type="date"
                value={values.dueDate}
                onChange={update("dueDate")}
              />
            </Field>
          ) : null}

          <Field label="Description" hint="Optional">
            <TextArea
              value={values.description}
              onChange={update("description")}
              placeholder="Add a little context so future-you knows where to start."
              maxLength={600}
              rows={isQuick ? 2 : 3}
            />
          </Field>
        </>
      )}

      {error ? (
        <p role="alert" className="rounded-xl bg-dangerBg px-3 py-2 text-[11px] text-dangerFg">
          {error}
        </p>
      ) : null}

      <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-2 bg-card px-1 pb-1 pt-2">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving…"
            : mode === "edit"
              ? "Save changes"
              : isQuick
                ? "Add task"
                : isLearning
                  ? "Add learning task"
                  : "Add task"}
        </Button>
      </div>
    </form>
  );
}
