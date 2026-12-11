import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toDateKey } from "@/lib/dates";
import {
  createEmptyRecord,
  getCompletion,
  getDayStats,
  getStatistics,
  getWeekly,
  normalizeRecord,
  sanitizeLearningTasks,
  sanitizeTasks,
} from "@/lib/tasks";

const SAVE_DELAY = 250;

function toWirePatch(patch = {}) {
  const { tutorial, tasks, ...rest } = patch;
  const wire = { ...rest };
  if (tutorial) wire.tutorialCompleted = tutorial;
  if (tasks) wire.taskCompleted = tasks;
  return wire;
}

async function readError(response, fallback) {
  try {
    const data = await response.json();
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

function isEmptyRecord(record) {
  return (
    record.applications === 0 &&
    record.interviewQuestions === 0 &&
    !record.interviewPrepComplete &&
    !record.reactNextRevision &&
    Object.keys(record.tutorialCompleted || {}).length === 0 &&
    Object.keys(record.taskCompleted || {}).length === 0 &&
    record.focusMinutes === 0
  );
}

function applyPatch(record, patch) {
  const tutorialCompleted = { ...(record.tutorialCompleted || {}) };
  const taskCompleted = { ...(record.taskCompleted || {}) };

  if (patch.tutorial) {
    Object.entries(patch.tutorial).forEach(([id, done]) => {
      if (done) tutorialCompleted[id] = true;
      else delete tutorialCompleted[id];
    });
  }

  if (patch.tasks) {
    Object.entries(patch.tasks).forEach(([id, done]) => {
      if (done) taskCompleted[id] = true;
      else delete taskCompleted[id];
    });
  }

  return { ...record, ...patch, tutorialCompleted, taskCompleted };
}

export function useTracker() {
  const [records, setRecords] = useState({});
  const [tasks, setTasks] = useState([]);
  const [learning, setLearning] = useState([]);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({ theme: "light" });
  const [today, setToday] = useState(() => toDateKey());
  const [activeDate, setActiveDate] = useState(() => toDateKey());
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [saveState, setSaveState] = useState("loading");
  const [actionError, setActionError] = useState(null);
  const todayRef = useRef(today);
  const pendingRef = useRef(new Map());

  const load = useCallback(async () => {
    setSaveState("loading");
    setLoadError(null);
    try {
      const response = await fetch("/api/state", { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response, "Could not load your progress."));

      const data = await response.json();
      setRecords(data.records || {});
      setTasks(sanitizeTasks(data.tasks));
      setLearning(sanitizeLearningTasks(data.learning));
      setUser(data.user || null);
      setSettings(data.settings || { theme: "light" });
      setHydrated(true);
      setSaveState("saved");
    } catch (error) {
      setLoadError(error.message || "Could not load your progress.");
      setSaveState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    todayRef.current = today;
  }, [today]);

  useEffect(() => {
    const checkForNewDay = () => {
      const nextToday = toDateKey();
      if (nextToday === todayRef.current) return;
      const previousToday = todayRef.current;
      todayRef.current = nextToday;
      setToday(nextToday);
      setActiveDate((current) => (current === previousToday ? nextToday : current));
    };

    const interval = window.setInterval(checkForNewDay, 60_000);
    window.addEventListener("focus", checkForNewDay);
    document.addEventListener("visibilitychange", checkForNewDay);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkForNewDay);
      document.removeEventListener("visibilitychange", checkForNewDay);
    };
  }, []);

  const taskIds = useMemo(() => tasks.map((task) => task.id), [tasks]);
  const learningIds = useMemo(() => learning.map((task) => task.id), [learning]);

  const activeRecord = useMemo(
    () =>
      normalizeRecord(
        activeDate,
        records[activeDate] || createEmptyRecord(activeDate),
        learningIds,
        taskIds
      ),
    [activeDate, records, learningIds, taskIds]
  );

  const completion = useMemo(
    () => getCompletion(activeRecord, taskIds, learningIds),
    [activeRecord, taskIds, learningIds]
  );

  const statistics = useMemo(
    () => getStatistics(records, today, taskIds, learningIds),
    [records, today, taskIds, learningIds]
  );

  const weekly = useMemo(
    () => getWeekly(records, today, taskIds, learningIds),
    [records, today, taskIds, learningIds]
  );

  const dayStats = useMemo(
    () => getDayStats(records, today, taskIds, learningIds),
    [records, today, taskIds, learningIds]
  );

  const writeRecord = useCallback(
    (dateKey, nextRecord) => {
      setRecords((previous) => {
        const next = { ...previous };
        if (isEmptyRecord(nextRecord)) delete next[dateKey];
        else next[dateKey] = nextRecord;
        return next;
      });
    },
    []
  );

  const patchRecordLocally = useCallback(
    (dateKey, patch) => {
      setRecords((previous) => {
        const current = normalizeRecord(
          dateKey,
          previous[dateKey] || createEmptyRecord(dateKey),
          learningIds,
          taskIds
        );
        const next = normalizeRecord(dateKey, applyPatch(current, patch), learningIds, taskIds);
        const nextRecords = { ...previous };
        if (isEmptyRecord(next)) delete nextRecords[dateKey];
        else nextRecords[dateKey] = next;
        return nextRecords;
      });
    },
    [learningIds, taskIds]
  );

  const sendPatch = useCallback(
    async (dateKey, patch) => {
      setSaveState("saving");
      try {
        const response = await fetch("/api/records", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: dateKey, patch: toWirePatch(patch) }),
        });

        if (!response.ok) throw new Error(await readError(response, "Could not save your changes."));

        const data = await response.json();
        const saved = normalizeRecord(dateKey, data.record || {}, learningIds, taskIds);
        writeRecord(dateKey, saved);
        setSaveState("saved");
      } catch (error) {
        setSaveState("error");
        setActionError(error.message || "Could not save your changes.");
      }
    },
    [learningIds, taskIds, writeRecord]
  );

  const queuePatch = useCallback(
    (dateKey, patch) => {
      const pending = pendingRef.current;
      const existing = pending.get(dateKey) || { patch: {}, timer: null };
      const nextPatch = { ...existing.patch };

      Object.entries(patch).forEach(([field, value]) => {
        if (field === "tutorial" || field === "tasks") {
          const merged = { ...(nextPatch[field] || {}) };
          Object.entries(value || {}).forEach(([id, done]) => {
            merged[id] = Boolean(done);
          });
          nextPatch[field] = merged;
        } else {
          nextPatch[field] = value;
        }
      });

      existing.patch = nextPatch;
      window.clearTimeout(existing.timer);
      existing.timer = window.setTimeout(() => {
        pending.delete(dateKey);
        sendPatch(dateKey, existing.patch);
      }, SAVE_DELAY);

      pending.set(dateKey, existing);
    },
    [sendPatch]
  );

  const updateRecord = useCallback(
    (patch) => {
      setActionError(null);
      patchRecordLocally(activeDate, patch);
      queuePatch(activeDate, patch);
    },
    [activeDate, patchRecordLocally, queuePatch]
  );

  const setField = useCallback((field, value) => updateRecord({ [field]: value }), [updateRecord]);

  const toggleTask = useCallback(
    (id, completed) => updateRecord({ tasks: { [id]: Boolean(completed) } }),
    [updateRecord]
  );

  const toggleLearning = useCallback(
    (id, completed) => updateRecord({ tutorial: { [id]: Boolean(completed) } }),
    [updateRecord]
  );

  /** Drops completions that belong to a task the user just deleted. */
  const pruneRecords = useCallback((kind, list) => {
    const key = kind === "task" ? "taskCompleted" : "tutorialCompleted";
    const ids = new Set(list.map((item) => item.id));

    setRecords((previous) => {
      let changed = false;
      const nextRecords = {};

      Object.entries(previous).forEach(([dateKey, record]) => {
        const completed = record[key] || {};
        const kept = {};
        Object.keys(completed).forEach((id) => {
          if (ids.has(id)) kept[id] = true;
        });
        if (Object.keys(kept).length === Object.keys(completed).length) {
          nextRecords[dateKey] = record;
          return;
        }
        changed = true;
        const next = { ...record, [key]: kept };
        if (isEmptyRecord(next)) return;
        nextRecords[dateKey] = next;
      });

      return changed ? nextRecords : previous;
    });
  }, []);

  const saveTask = useCallback(
    async ({ kind, method, id, values }) => {
      setActionError(null);
      setSaveState("saving");
      const query = kind === "learning" ? "?kind=learning" : "";

      try {
        const response = await fetch(
          method === "DELETE"
            ? `/api/tasks${query}&id=${encodeURIComponent(id)}`.replace("?&", "?")
            : `/api/tasks${query}`.replace("?&", "?"),
          {
            method,
            headers: { "Content-Type": "application/json" },
            body: method === "DELETE" ? undefined : JSON.stringify({ id, ...values }),
          }
        );

        if (!response.ok) throw new Error(await readError(response, "Could not save the task."));

        const data = await response.json();
        const list = Array.isArray(data.tasks) ? data.tasks : [];
        if (kind === "learning") {
          setLearning(sanitizeLearningTasks(list));
          pruneRecords("learning", sanitizeLearningTasks(list));
        } else {
          setTasks(sanitizeTasks(list));
          pruneRecords("task", sanitizeTasks(list));
        }
        setSaveState("saved");
        return true;
      } catch (error) {
        setSaveState("error");
        setActionError(error.message || "Could not save the task.");
        return false;
      }
    },
    [pruneRecords]
  );

  const createTask = useCallback((values) => saveTask({ kind: "task", method: "POST", values }), [saveTask]);
  const editTask = useCallback(
    (id, values) => saveTask({ kind: "task", method: "PATCH", id, values }),
    [saveTask]
  );
  const deleteTask = useCallback((id) => saveTask({ kind: "task", method: "DELETE", id }), [saveTask]);

  const createLearning = useCallback(
    (values) => saveTask({ kind: "learning", method: "POST", values }),
    [saveTask]
  );
  const editLearning = useCallback(
    (id, values) => saveTask({ kind: "learning", method: "PATCH", id, values }),
    [saveTask]
  );
  const deleteLearning = useCallback(
    (id) => saveTask({ kind: "learning", method: "DELETE", id }),
    [saveTask]
  );

  /** Saves the theme, optimistically and then on the server. */
  const setTheme = useCallback(async (theme) => {
    const nextTheme = theme === "dark" ? "dark" : "light";
    setSettings((current) => ({ ...current, theme: nextTheme }));
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
      if (!response.ok) throw new Error(await readError(response, "Could not save your theme."));
    } catch (error) {
      setActionError(error.message || "Could not save your theme.");
    }
  }, []);

  /** A finished focus session is stored separately from day completion. */
  const recordFocusSession = useCallback(
    async (minutes, dateKey = activeDate) => {
      try {
        const response = await fetch("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: dateKey, minutes }),
        });
        if (!response.ok) throw new Error(await readError(response, "Could not save the focus session."));

        const data = await response.json();
        const saved = normalizeRecord(dateKey, data.record || {}, learningIds, taskIds);
        writeRecord(dateKey, saved);
        setSaveState("saved");
        return true;
      } catch (error) {
        setActionError(error.message || "Could not save the focus session.");
        return false;
      }
    },
    [activeDate, learningIds, taskIds, writeRecord]
  );

  const editDate = useCallback(
    (dateKey) => {
      if (!dateKey) return;
      setActiveDate(dateKey > today ? today : dateKey);
    },
    [today]
  );

  const goToToday = useCallback(() => setActiveDate(today), [today]);

  return {
    records,
    tasks,
    learning,
    user,
    settings,
    setTheme,
    activeDate,
    activeRecord,
    completion,
    dayStats,
    statistics,
    weekly,
    today,
    hydrated,
    loadError,
    reload: load,
    saveState,
    actionError,
    dismissError: () => setActionError(null),
    setField,
    toggleTask,
    toggleLearning,
    createTask,
    editTask,
    deleteTask,
    createLearning,
    editLearning,
    deleteLearning,
    recordFocusSession,
    editDate,
    goToToday,
    isToday: activeDate === today,
  };
}
