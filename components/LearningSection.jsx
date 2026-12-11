"use client";

import { useState } from "react";
import { BookOpen, Code2, Plus, Trash2 } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import TaskCard from "@/components/ui/TaskCard";
import CheckRow from "@/components/ui/CheckRow";
import ProgressBar from "@/components/ui/ProgressBar";
import Modal from "@/components/ui/Modal";
import TaskForm from "@/components/ui/TaskForm";
import { Button } from "@/components/ui/Button";
import { TutorialsPanel } from "@/components/TutorialsPanel";

function boolStatus(done, started) {
  if (done) return "done";
  if (started) return "started";
  return "idle";
}

export default function LearningSection({
  record,
  setField,
  learning,
  toggleLearning,
  createLearning,
  editLearning,
  deleteLearning,
  isToday,
}) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const completedMap = record.tutorialCompleted || {};
  const revisionDone = Boolean(record.reactNextRevision);
  const learningDone = learning.filter((task) => completedMap[task.id]).length;
  const learningStatus = boolStatus(
    learning.length > 0 && learningDone === learning.length,
    learningDone > 0
  );

  const handleToggle = (task, value) => {
    toggleLearning(task.id, value);
  };

  const handleCreate = async (values) => {
    const ok = await createLearning(values);
    if (ok) setAdding(false);
    return ok;
  };

  const handleEdit = async (values) => {
    if (!editing) return false;
    setBusyId(editing.id);
    const ok = await editLearning(editing.id, values);
    setBusyId(null);
    if (ok) setEditing(null);
    return ok;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    const ok = await deleteLearning(deleting.id);
    setBusyId(null);
    if (ok) setDeleting(null);
  };

  return (
    <div>
      <SectionHeading
        eyebrow="Learning tracker"
        title="Learning & revision"
        description={
          isToday
            ? "Keep one combined React & Next.js revision, then track the courses, practice and projects you choose."
            : "Learning completion is recorded for the selected day."
        }
      />

      <div className="grid gap-3.5 lg:grid-cols-[0.85fr_1.15fr]">
        <TaskCard
          number="01"
          title="React & Next.js revision"
          description="One combined revision task. Tick it only when the full revision is finished."
          icon={Code2}
          tone="blue"
          status={boolStatus(revisionDone, revisionDone)}
        >
          <CheckRow
            title="Complete React & Next.js revision"
            description="React components, hooks, state, rendering, App Router, routing and data fetching."
            checked={record.reactNextRevision}
            onChange={(value) => setField("reactNextRevision", value)}
            progress={revisionDone ? 100 : 0}
          />
          <div className="mt-3 flex items-center justify-between text-[9.5px] font-medium text-muted">
            <span>{revisionDone ? "Revision complete" : "Not finished yet"}</span>
            <span className="font-semibold tabular-nums text-blueFg">
              {revisionDone ? 100 : 0}%
            </span>
          </div>
          <ProgressBar
            value={revisionDone ? 100 : 0}
            size="sm"
            label="React and Next.js revision complete"
            barClassName="bg-blueFg"
            className="mt-2"
          />
          <div className="mt-4 rounded-xl border border-line bg-surface px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
              What to cover
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              Components, props, hooks, state, rendering, App Router, routing, data
              fetching and deployment.
            </p>
          </div>
        </TaskCard>

        <TaskCard
          number="02"
          title="Tutorials & projects"
          description="Turn lessons into skills you can actually demonstrate."
          icon={BookOpen}
          tone="rose"
          status={learningStatus}
          action={
            <Button variant="icon" onClick={() => setAdding(true)} aria-label="Add a learning task">
              <Plus size={15} />
            </Button>
          }
        >
          <TutorialsPanel
            tasks={learning}
            completedMap={completedMap}
            canComplete
            busyId={busyId}
            onToggle={handleToggle}
            onAdd={() => setAdding(true)}
            onEdit={(task) => setEditing(task)}
            onDelete={(task) => setDeleting(task)}
          />
        </TaskCard>
      </div>

      <Modal
        open={adding}
        title="New learning task"
        description="Track the course, practice or project you are working through."
        onClose={() => setAdding(false)}
      >
        <TaskForm
          mode="create"
          kind="learning"
          onSubmit={handleCreate}
          onCancel={() => setAdding(false)}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="Edit learning task"
        description="Update the title, details, notes or type."
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <TaskForm
            mode="edit"
            kind="learning"
            task={editing}
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        title="Delete this learning task?"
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
