import { addDaysKey, getLastNDates } from "./dates";

export const APPLICATION_TARGET = 15;
export const APPLICATION_STRETCH_TARGET = 20;
export const QUESTION_TARGET = 20;

/** Fixed daily priorities (counted as one task each). */
export const CORE_TASK_COUNT = 4;
export const WEEK_LENGTH = 7;

export const CATEGORIES = [
  { value: "applications", label: "Job Applications", short: "Applications" },
  { value: "interview", label: "Interview Preparation", short: "Interview" },
  { value: "learning", label: "Learning", short: "Learning" },
  { value: "projects", label: "Personal Projects", short: "Projects" },
  { value: "other", label: "Other", short: "Other" },
];

export const CATEGORY_VALUES = CATEGORIES.map((category) => category.value);

export const PRIORITIES = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export const PRIORITY_VALUES = PRIORITIES.map((priority) => priority.value);

export const TUTORIAL_TYPES = [
  { value: "course", label: "Course / Tutorial" },
  { value: "video", label: "Video Lesson" },
  { value: "practice", label: "Coding Practice" },
  { value: "project", label: "Independent Project" },
  { value: "other", label: "Other" },
];

export const TUTORIAL_TYPE_VALUES = TUTORIAL_TYPES.map((type) => type.value);

/** Sample learning activities seeded once for a brand-new account. */
export const DEFAULT_TUTORIAL_TASKS = [
  {
    title: "Watch JavaScript ES6 crash course",
    description: "Destructuring, modules, async/await and modern syntax.",
    type: "course",
  },
  {
    title: "Complete React hooks tutorial",
    description: "useEffect, useMemo, useCallback and custom hooks.",
    type: "video",
  },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function clampCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(999, Math.max(0, Math.round(number)));
}

export function createEmptyRecord(dateKey) {
  return {
    date: dateKey,
    applications: 0,
    interviewQuestions: 0,
    interviewPrepComplete: false,
    reactNextRevision: false,
    tutorialCompleted: {},
    taskCompleted: {},
    focusMinutes: 0,
    focusSessions: 0,
  };
}

function normalizeIdMap(value, allowed) {
  const result = {};
  if (!value || typeof value !== "object") return result;
  Object.entries(value).forEach(([id, done]) => {
    if (!done) return;
    if (allowed && !allowed.has(id)) return;
    result[id] = true;
  });
  return result;
}

/**
 * Normalises a stored day. `tutorialIds` are the ids of the user's learning
 * tasks and `taskIds` the ids of their daily tasks, so progress belonging to
 * something that was deleted is ignored.
 */
export function normalizeRecord(dateKey, value = {}, tutorialIds = [], taskIds = []) {
  const source = value && typeof value === "object" ? value : {};
  const tutorialSet = tutorialIds.length ? new Set(tutorialIds) : null;
  const taskSet = taskIds.length ? new Set(taskIds) : null;

  return {
    date: dateKey,
    applications: clampCount(source.applications),
    interviewQuestions: clampCount(source.interviewQuestions),
    interviewPrepComplete: Boolean(source.interviewPrepComplete),
    reactNextRevision: Boolean(source.reactNextRevision),
    tutorialCompleted: normalizeIdMap(source.tutorialCompleted, tutorialSet),
    taskCompleted: normalizeIdMap(source.taskCompleted, taskSet),
    focusMinutes: clampCount(source.focusMinutes),
    focusSessions: clampCount(source.focusSessions),
  };
}

export function hasActivity(record) {
  if (!record) return false;
  return (
    clampCount(record.applications) > 0 ||
    clampCount(record.interviewQuestions) > 0 ||
    Boolean(record.interviewPrepComplete) ||
    Boolean(record.reactNextRevision) ||
    Object.keys(record.tutorialCompleted || {}).length > 0 ||
    Object.keys(record.taskCompleted || {}).length > 0 ||
    clampCount(record.focusMinutes) > 0
  );
}

/** A task as the UI expects it, whatever the server sent. */
export function normalizeTask(task = {}) {
  const category = CATEGORY_VALUES.includes(task.category) ? task.category : "other";
  const priority = PRIORITY_VALUES.includes(task.priority) ? task.priority : "medium";
  return {
    id: String(task.id || ""),
    title: String(task.title || "Untitled task"),
    description: String(task.description || ""),
    category,
    priority,
    dueDate: typeof task.dueDate === "string" && task.dueDate ? task.dueDate : null,
    createdAt: task.createdAt || null,
    order: Number.isFinite(Number(task.order)) ? Number(task.order) : 0,
  };
}

export function normalizeLearningTask(task = {}) {
  const type = TUTORIAL_TYPE_VALUES.includes(task.type) ? task.type : "other";
  return {
    id: String(task.id || ""),
    title: String(task.title || "Untitled activity"),
    description: String(task.description || ""),
    notes: String(task.notes || ""),
    type,
    createdAt: task.createdAt || null,
    order: Number.isFinite(Number(task.order)) ? Number(task.order) : 0,
  };
}

/** Defensive clean-up: drops malformed rows and any duplicate id. */
export function sanitizeTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const seen = new Set();
  const result = [];
  list.forEach((task) => {
    const normalized = normalizeTask(task);
    if (!normalized.id || seen.has(normalized.id)) return;
    seen.add(normalized.id);
    result.push(normalized);
  });
  return result;
}

export function sanitizeLearningTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const seen = new Set();
  const result = [];
  list.forEach((task) => {
    const normalized = normalizeLearningTask(task);
    if (!normalized.id || seen.has(normalized.id)) return;
    seen.add(normalized.id);
    result.push(normalized);
  });
  return result;
}

/**
 * Completion for one day.
 *
 * Progress = completed tasks / total tasks x 100, where the total is the four
 * fixed priorities plus the user's daily tasks and learning activities.
 */
export function getCompletion(record, taskIds = [], tutorialIds = []) {
  const normalized = normalizeRecord(
    record?.date || "1970-01-01",
    record || {},
    tutorialIds,
    taskIds
  );

  const doneTasks = taskIds.filter((id) => normalized.taskCompleted[id]).length;
  const doneLearning = tutorialIds.filter((id) => normalized.tutorialCompleted[id]).length;
  const taskTotal = taskIds.length;
  const learningTotal = tutorialIds.length;

  const items = [
    {
      id: "applications",
      label: "Job applications",
      shortLabel: "Applications",
      done: normalized.applications >= APPLICATION_TARGET,
      meta: `${normalized.applications} / ${APPLICATION_TARGET}`,
    },
    {
      id: "interviewQuestions",
      label: "Interview questions",
      shortLabel: "Interview Qs",
      done: normalized.interviewQuestions >= QUESTION_TARGET,
      meta: `${normalized.interviewQuestions} / ${QUESTION_TARGET}`,
    },
    {
      id: "interviewPrep",
      label: "Interview preparation",
      shortLabel: "Interview prep",
      done: normalized.interviewPrepComplete,
      meta: "Checklist",
    },
    {
      id: "reactNextRevision",
      label: "React & Next.js revision",
      shortLabel: "React & Next.js",
      done: normalized.reactNextRevision,
      meta: "Revision",
    },
    {
      id: "tasks",
      label: "Daily tasks",
      shortLabel: taskTotal ? `Tasks ${doneTasks}/${taskTotal}` : "Tasks",
      done: taskTotal > 0 && doneTasks === taskTotal,
      meta: taskTotal ? `${doneTasks} / ${taskTotal}` : "No tasks",
    },
    {
      id: "learning",
      label: "Learning activities",
      shortLabel: learningTotal
        ? `Learning ${doneLearning}/${learningTotal}`
        : "Learning",
      done: learningTotal > 0 && doneLearning === learningTotal,
      meta: learningTotal ? `${doneLearning} / ${learningTotal}` : "No tasks",
    },
  ];

  // Core priorities count once each; daily and learning tasks count
  // individually so ticking a single task always moves the percentage.
  const coreCompleted = items.filter(
    (item) => item.id !== "tasks" && item.id !== "learning" && item.done
  ).length;
  const completed = coreCompleted + doneTasks + doneLearning;
  const total = CORE_TASK_COUNT + taskTotal + learningTotal;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    completed,
    total,
    percent,
    doneTasks,
    taskTotal,
    doneLearning,
    learningTotal,
    items,
    tasks: items,
  };
}

export function getCompletionPercent(record, taskCount, learningCount) {
  return getCompletion(
    record,
    Array.from({ length: taskCount }, (_, index) => `count-${index}`),
    Array.from({ length: learningCount }, (_, index) => `count-${index}`)
  ).percent;
}

export function getMotivationalMessage(percent) {
  if (percent === 100) return "Day complete. This is what consistency looks like.";
  if (percent >= 70) return "You are close. Finish the next small thing.";
  if (percent >= 40) return "Good momentum. Keep the next task small and doable.";
  if (percent > 0) return "You have started. That is often the hardest part.";
  return "One focused task is enough to begin today.";
}

/** True when at least one trackable item was completed on this day. */
function hasCompletedTask(record) {
  if (!record) return false;
  // Core priorities (applications, questions, prep, revision) are counted by
  // getCompletion. Daily and learning completion maps are checked directly,
  // because getCompletion needs the id lists to count those.
  const coreCompleted = getCompletion(record, [], []).completed;
  return (
    coreCompleted > 0 ||
    Object.values(record.taskCompleted || {}).some(Boolean) ||
    Object.values(record.tutorialCompleted || {}).some(Boolean)
  );
}

/**
 * Consecutive days with at least one completed task. Dates are plain local
 * date keys, so the streak is not affected by UTC offset changes.
 * Today is allowed to be empty — the streak starts from yesterday in that
 * case, so it does not look broken before the day has begun.
 */
export function getStreaks(records, todayKey) {
  const daysWithCompletion = new Set();
  Object.entries(records || {}).forEach(([dateKey, record]) => {
    if (hasCompletedTask(record)) daysWithCompletion.add(dateKey);
  });

  let cursor = daysWithCompletion.has(todayKey)
    ? todayKey
    : addDaysKey(todayKey, -1);
  let currentStreak = 0;
  while (currentStreak < 3660 && daysWithCompletion.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysKey(cursor, -1);
  }

  let longestStreak = 0;
  const sorted = [...daysWithCompletion].sort();
  let run = 0;
  let previous = null;
  sorted.forEach((dateKey) => {
    run = previous && addDaysKey(previous, 1) === dateKey ? run + 1 : 1;
    previous = dateKey;
    longestStreak = Math.max(longestStreak, run);
  });

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    lastActiveDate: sorted.length ? sorted[sorted.length - 1] : null,
  };
}

/** Last seven days of real records: the weekly chart. */
export function getWeekly(records, todayKey, taskIds = [], learningIds = []) {
  const dates = getLastNDates(WEEK_LENGTH, todayKey);
  const days = dates.map((dateKey) => {
    const record = records?.[dateKey];
    const completion = getCompletion(record || {}, taskIds, learningIds);
    return {
      date: dateKey,
      isToday: dateKey === todayKey,
      applications: record?.applications || 0,
      questions: record?.interviewQuestions || 0,
      completed: record ? completion.completed : 0,
      total: completion.total,
      percent: record ? completion.percent : 0,
      tasksCompleted: completion.doneTasks,
      learningCompleted: completion.doneLearning,
      focusMinutes: record?.focusMinutes || 0,
      hasActivity: hasActivity(record),
    };
  });

  const completedThisWeek = days.reduce((sum, day) => sum + day.completed, 0);
  const dailyTotal = CORE_TASK_COUNT + taskIds.length + learningIds.length;
  const totalThisWeek = WEEK_LENGTH * dailyTotal;
  const percent =
    totalThisWeek > 0 ? Math.round((completedThisWeek / totalThisWeek) * 100) : 0;

  const mostProductive = days.reduce((best, day) => {
    if (day.completed <= 0) return best;
    if (!best) return day;
    return day.completed > best.completed ? day : best;
  }, null);

  return {
    days,
    completedThisWeek,
    totalThisWeek,
    percent,
    mostProductiveDay: mostProductive ? mostProductive.date : null,
    mostProductiveCount: mostProductive ? mostProductive.completed : 0,
    focusMinutes: days.reduce((sum, day) => sum + day.focusMinutes, 0),
  };
}

export function getStatistics(records, todayKey, taskIds = [], learningIds = []) {
  const recorded = Object.values(records || {}).filter(hasActivity);
  const totalApplications = recorded.reduce((sum, record) => sum + clampCount(record.applications), 0);
  const totalQuestions = recorded.reduce((sum, record) => sum + clampCount(record.interviewQuestions), 0);
  const totalFocusMinutes = recorded.reduce((sum, record) => sum + clampCount(record.focusMinutes), 0);
  const totalFocusSessions = recorded.reduce((sum, record) => sum + clampCount(record.focusSessions), 0);

  const weekly = getWeekly(records, todayKey, taskIds, learningIds);
  const streaks = getStreaks(records, todayKey);

  return {
    totalApplications,
    totalQuestions,
    totalFocusMinutes,
    totalFocusSessions,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    lastActiveDate: streaks.lastActiveDate,
    weeklyPercent: weekly.percent,
    weeklyCompleted: weekly.completedThisWeek,
    productiveDays: recorded.length,
  };
}

/** Dashboard numbers that only need the last seven days. */
export function getDayStats(records, todayKey, taskIds = [], learningIds = []) {
  const recorded = Object.values(records || {}).filter(hasActivity);
  const streaks = getStreaks(records, todayKey);
  const weekly = getWeekly(records, todayKey, taskIds, learningIds);

  return {
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    weeklyPercent: weekly.percent,
    weeklyCompleted: weekly.completedThisWeek,
    productiveDays: recorded.length,
  };
}

export function getCategoryLabel(value) {
  return CATEGORIES.find((category) => category.value === value)?.label || "Other";
}

export function getCategoryShortLabel(value) {
  return CATEGORIES.find((category) => category.value === value)?.short || "Other";
}

export function getPriorityLabel(value) {
  return PRIORITIES.find((priority) => priority.value === value)?.label || "Medium";
}

export function getTutorialTypeLabel(value) {
  return TUTORIAL_TYPES.find((type) => type.value === value)?.label || "Other";
}

export function getProgress(items = []) {
  const list = Array.isArray(items) ? items : [];
  const total = list.length;
  const completed = list.filter((item) => item.completed).length;
  return {
    total,
    completed,
    remaining: total - completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

/** Progress for learning/tutorial activities (alias kept for clarity). */
export function getTutorialProgress(items = []) {
  return getProgress(items);
}

/** Lower number = higher priority; used to sort today's list. */
export function getPriorityRank(priority) {
  if (priority === "high") return 0;
  if (priority === "medium") return 1;
  return 2;
}

export const clampNumber = (value, min, max) => clamp(Number(value) || 0, min, max);
