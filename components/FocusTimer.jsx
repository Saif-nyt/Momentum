"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import DailyRing from "@/components/DailyRing";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";

const SESSION_MINUTES = 25;
const SESSION_SECONDS = SESSION_MINUTES * 60;

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function FocusTimer({
  tasks,
  record,
  recordFocusSession,
  isToday,
  onQuickAdd,
}) {
  const completedMap = record?.taskCompleted || {};
  const sorted = useMemo(
    () =>
      [...tasks].sort((a, b) => {
        const doneA = completedMap[a.id] ? 1 : 0;
        const doneB = completedMap[b.id] ? 1 : 0;
        return doneA - doneB;
      }),
    [tasks, completedMap]
  );

  const [selectedId, setSelectedId] = useState(sorted[0]?.id || "");
  const [remaining, setRemaining] = useState(SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState(null);
  const endAtRef = useRef(null);
  const loggedRef = useRef(false);

  const selected = tasks.find((task) => task.id === selectedId) || null;
  const elapsedPercent = Math.round(((SESSION_SECONDS - remaining) / SESSION_SECONDS) * 100);

  // Keep a valid selection when tasks load or are deleted.
  useEffect(() => {
    if (!selectedId && sorted[0]) setSelectedId(sorted[0].id);
    if (selectedId && !tasks.some((task) => task.id === selectedId)) {
      setSelectedId(sorted[0]?.id || "");
    }
  }, [selectedId, sorted, tasks]);

  useEffect(() => {
    if (!running) return undefined;

    const tick = () => {
      const next = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
      setRemaining(next);

      if (next <= 0) {
        setRunning(false);
        endAtRef.current = null;
        if (!loggedRef.current) {
          loggedRef.current = true;
          Promise.resolve(recordFocusSession(SESSION_MINUTES)).then((ok) => {
            setMessage(
              ok
                ? "Focus session saved. Mark the task complete yourself when you are done."
                : "The session finished, but it could not be saved. Please try again."
            );
          });
        }
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [running, recordFocusSession]);

  const start = () => {
    if (!selected || !isToday || running) return;
    setMessage(null);
    if (remaining <= 0) {
      setRemaining(SESSION_SECONDS);
      loggedRef.current = false;
    }
    endAtRef.current = Date.now() + Math.max(1, remaining) * 1000;
    setRunning(true);
  };

  const pause = () => {
    if (!running) return;
    const next = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
    setRemaining(next);
    setRunning(false);
    endAtRef.current = null;
  };

  const reset = () => {
    setRunning(false);
    setRemaining(SESSION_SECONDS);
    endAtRef.current = null;
    loggedRef.current = false;
    setMessage(null);
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
            Focus mode
          </p>
          <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
            One task. 25 minutes.
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9.5px] font-medium text-muted">
          <Timer size={11} /> {record?.focusSessions || 0} sessions
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-surface px-4 py-5 text-center">
          <p className="text-[12.5px] font-medium text-ink">Add a task to focus on</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Focus mode works best with one small, specific next step.
          </p>
          <Button onClick={onQuickAdd} className="mt-3">
            Add a task
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-center justify-center">
            <DailyRing
              percent={elapsedPercent}
              size={96}
              strokeWidth={7}
              trackColor="rgb(var(--track))"
              progressColor="rgb(var(--forest))"
              textClassName="text-ink"
              display={formatClock(remaining)}
            />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              Focusing on
            </p>
            <Select
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
                setMessage(null);
              }}
              aria-label="Select a task to focus on"
              className="mt-1.5"
            >
              {sorted.map((task) => (
                <option key={task.id} value={task.id}>
                  {completedMap[task.id] ? "✓ " : ""}
                  {task.title}
                </option>
              ))}
            </Select>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                {running ? (
                  <Button variant="subtle" onClick={pause} className="gap-1.5">
                    <Pause size={14} /> Pause
                  </Button>
                ) : (
                  <Button onClick={start} disabled={!isToday || !selected} className="gap-1.5">
                    <Play size={14} /> {remaining === SESSION_SECONDS ? "Start" : "Resume"}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={reset}
                  className="gap-1.5"
                  aria-label="Reset focus timer"
                >
                  <RotateCcw size={14} /> Reset
                </Button>
              </div>
            </div>

            {!isToday ? (
              <p className="mt-2 text-[10px] leading-relaxed text-warnFg">
                Focus sessions can only be started for today.
              </p>
            ) : null}

            {message ? (
              <p
                className={`mt-2 rounded-xl px-3 py-2 text-[10.5px] leading-relaxed ${
                  message.startsWith("Focus session saved")
                    ? "bg-forest-pale text-forest"
                    : "bg-dangerBg text-dangerFg"
                }`}
                role="status"
              >
                {message}
              </p>
            ) : null}

            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              The task is never completed automatically. A finished session is saved to
              your focus record.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
