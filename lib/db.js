import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { isDateKey } from "./dates";
import {
  CATEGORY_VALUES,
  DEFAULT_TUTORIAL_TASKS,
  PRIORITY_VALUES,
  TUTORIAL_TYPE_VALUES,
  clampCount,
  normalizeRecord,
} from "./tasks";

const RECORDS_COLLECTION = "day_records";
const TASKS_COLLECTION = "tasks";
const LEARNING_COLLECTION = "tutorial_tasks";
const USERS_COLLECTION = "user";
const SETTINGS_COLLECTION = "user_settings";

/**
 * Document ids reach the browser as strings, so they are normalised back
 * before querying (MongoDB generated ObjectIds).
 */
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function toObjectId(value) {
  const id = String(value || "");
  if (OBJECT_ID_PATTERN.test(id)) return new ObjectId(id);
  return id;
}

const cleanText = (value, max = 240) => String(value ?? "").trim().slice(0, max);

/**
 * Everything below is keyed by the Better Auth user id and every query is
 * scoped to that id, so users can never read or write each other's rows.
 */

export async function ensureUserLearningTasks(userId) {
  const db = await getDb();
  const settings = await db.collection(SETTINGS_COLLECTION).findOne({ userId });

  // Seed the starter activities once per account. Without this flag, deleting
  // every learning task would make the defaults appear again on the next load.
  if (settings?.learningSeeded) return;

  const existing = await db
    .collection(LEARNING_COLLECTION)
    .countDocuments({ userId }, { limit: 1 });

  if (existing > 0) {
    await db.collection(SETTINGS_COLLECTION).updateOne(
      { userId },
      { $set: { learningSeeded: true, updatedAt: new Date() } },
      { upsert: true }
    );
    return;
  }

  const now = new Date();
  const docs = DEFAULT_TUTORIAL_TASKS.map((task, index) => ({
    userId,
    title: task.title,
    description: task.description,
    notes: "",
    type: task.type,
    completed: false,
    order: index,
    createdAt: now,
    updatedAt: now,
  }));

  // Re-check right before writing so parallel requests cannot seed twice.
  const seeded = await db
    .collection(LEARNING_COLLECTION)
    .countDocuments({ userId }, { limit: 1 });
  if (seeded === 0) {
    await db.collection(LEARNING_COLLECTION).insertMany(docs);
  }

  await db.collection(SETTINGS_COLLECTION).updateOne(
    { userId },
    { $set: { learningSeeded: true, updatedAt: new Date() } },
    { upsert: true }
  );
}

export async function getUserProfile(userId) {
  const db = await getDb();
  const user = await db.collection(USERS_COLLECTION).findOne(
    { _id: toObjectId(userId) },
    { projection: { name: 1, email: 1, createdAt: 1 } }
  );
  return {
    id: String(userId),
    name: user?.name || null,
    email: user?.email || null,
    createdAt: user?.createdAt || null,
  };
}

/* ------------------------------------------------------------------ tasks */

export async function getTasks(userId) {
  const db = await getDb();
  const docs = await db
    .collection(TASKS_COLLECTION)
    .find({ userId })
    .sort({ order: 1, createdAt: 1 })
    .toArray();

  return docs.map((doc) => ({
    id: String(doc._id),
    title: doc.title,
    description: doc.description || "",
    category: doc.category || "other",
    priority: doc.priority || "medium",
    dueDate: doc.dueDate || null,
    order: doc.order ?? 0,
    createdAt: doc.createdAt || null,
  }));
}

function taskInput(input = {}, { partial = false } = {}) {
  const fields = {};
  if (!partial || input.title !== undefined) fields.title = cleanText(input.title, 120);
  if (!partial || input.description !== undefined)
    fields.description = cleanText(input.description, 600);
  if (!partial || input.category !== undefined) {
    fields.category = CATEGORY_VALUES.includes(input.category) ? input.category : "other";
  }
  if (!partial || input.priority !== undefined) {
    fields.priority = PRIORITY_VALUES.includes(input.priority) ? input.priority : "medium";
  }
  if (!partial || input.dueDate !== undefined) {
    fields.dueDate = isDateKey(input.dueDate) ? input.dueDate : null;
  }
  return fields;
}

export async function createTask(userId, input) {
  const db = await getDb();
  const now = new Date();
  const fields = taskInput(input);
  const count = await db.collection(TASKS_COLLECTION).countDocuments({ userId });

  await db.collection(TASKS_COLLECTION).insertOne({
    ...fields,
    userId,
    order: count,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateTask(userId, id, input) {
  const db = await getDb();
  const fields = taskInput(input, { partial: true });
  const update = { ...fields, updatedAt: new Date() };

  // Filter first, then the update document: the user id lives in the filter only.
  const result = await db.collection(TASKS_COLLECTION).updateOne(
    { userId, _id: toObjectId(id) },
    { $set: update }
  );
  return result.matchedCount > 0;
}

export async function deleteTask(userId, id) {
  const db = await getDb();
  const result = await db
    .collection(TASKS_COLLECTION)
    .deleteOne({ userId, _id: toObjectId(id) });

  if (result.deletedCount === 0) return false;

  // Past days should stop counting a task that no longer exists.
  await db
    .collection(RECORDS_COLLECTION)
    .updateMany({ userId }, { $unset: { [`taskCompleted.${String(id)}`]: "" } });

  return true;
}

/* --------------------------------------------------------------- learning */

export async function getLearningTasks(userId) {
  await ensureUserLearningTasks(userId);
  const db = await getDb();
  const docs = await db
    .collection(LEARNING_COLLECTION)
    .find({ userId })
    .sort({ order: 1, createdAt: 1 })
    .toArray();

  return docs.map((doc) => ({
    id: String(doc._id),
    title: doc.title,
    description: doc.description || "",
    notes: doc.notes || "",
    type: doc.type,
    completed: Boolean(doc.completed),
    order: doc.order ?? 0,
    createdAt: doc.createdAt || null,
  }));
}

function learningInput(input = {}, { partial = false } = {}) {
  const fields = {};
  if (!partial || input.title !== undefined) fields.title = cleanText(input.title, 120);
  if (!partial || input.description !== undefined)
    fields.description = cleanText(input.description, 400);
  if (!partial || input.notes !== undefined) fields.notes = cleanText(input.notes, 800);
  if (!partial || input.type !== undefined) {
    fields.type = TUTORIAL_TYPE_VALUES.includes(input.type) ? input.type : "other";
  }
  return fields;
}

export async function createLearningTask(userId, input) {
  const db = await getDb();
  const now = new Date();
  const fields = learningInput(input);
  const count = await db.collection(LEARNING_COLLECTION).countDocuments({ userId });

  await db.collection(LEARNING_COLLECTION).insertOne({
    ...fields,
    userId,
    completed: false,
    order: count,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateLearningTask(userId, id, input) {
  const db = await getDb();
  const update = { ...learningInput(input, { partial: true }), updatedAt: new Date() };
  const result = await db.collection(LEARNING_COLLECTION).updateOne(
    { userId, _id: toObjectId(id) },
    { $set: update }
  );
  return result.matchedCount > 0;
}

export async function deleteLearningTask(userId, id) {
  const db = await getDb();
  const result = await db
    .collection(LEARNING_COLLECTION)
    .deleteOne({ userId, _id: toObjectId(id) });

  if (result.deletedCount === 0) return false;

  await db
    .collection(RECORDS_COLLECTION)
    .updateMany({ userId }, { $unset: { [`tutorialCompleted.${String(id)}`]: "" } });

  return true;
}

/* ---------------------------------------------------------------- records */

export async function getDayRecords(userId, tutorialIds = [], taskIds = []) {
  const db = await getDb();
  const docs = await db.collection(RECORDS_COLLECTION).find({ userId }).toArray();

  return docs.reduce((records, doc) => {
    if (!isDateKey(doc.date)) return records;
    const record = normalizeRecord(doc.date, doc, tutorialIds, taskIds);
    const hasSomething =
      record.applications > 0 ||
      record.interviewQuestions > 0 ||
      record.interviewPrepComplete ||
      record.reactNextRevision ||
      Object.keys(record.tutorialCompleted).length > 0 ||
      Object.keys(record.taskCompleted).length > 0 ||
      record.focusMinutes > 0;
    if (hasSomething) records[doc.date] = record;
    return records;
  }, {});
}

export async function getRecordByDate(userId, dateKey) {
  if (!isDateKey(dateKey)) return null;
  const db = await getDb();
  const doc = await db.collection(RECORDS_COLLECTION).findOne({ userId, date: dateKey });
  return doc ? { ...doc } : null;
}

function buildPatch(patch = {}) {
  const update = {};

  if (patch.applications !== undefined) update.applications = clampCount(patch.applications);
  if (patch.interviewQuestions !== undefined)
    update.interviewQuestions = clampCount(patch.interviewQuestions);
  if (patch.interviewPrepComplete !== undefined)
    update.interviewPrepComplete = Boolean(patch.interviewPrepComplete);
  if (patch.reactNextRevision !== undefined)
    update.reactNextRevision = Boolean(patch.reactNextRevision);
  if (patch.focusMinutes !== undefined) update.focusMinutes = clampCount(patch.focusMinutes);
  if (patch.focusSessions !== undefined) update.focusSessions = clampCount(patch.focusSessions);

  if (patch.tutorialCompleted && typeof patch.tutorialCompleted === "object") {
    Object.entries(patch.tutorialCompleted).forEach(([id, done]) => {
      if (!OBJECT_ID_PATTERN.test(id)) return;
      update[`tutorialCompleted.${id}`] = Boolean(done);
    });
  }

  if (patch.taskCompleted && typeof patch.taskCompleted === "object") {
    Object.entries(patch.taskCompleted).forEach(([id, done]) => {
      if (!OBJECT_ID_PATTERN.test(id)) return;
      update[`taskCompleted.${id}`] = Boolean(done);
    });
  }

  return update;
}

async function readStoredRecord(userId, dateKey, tutorialIds, taskIds) {
  const doc = await getRecordByDate(userId, dateKey);
  return normalizeRecord(dateKey, doc || {}, tutorialIds, taskIds);
}

function isEmptyRecord(record) {
  return (
    record.applications === 0 &&
    record.interviewQuestions === 0 &&
    !record.interviewPrepComplete &&
    !record.reactNextRevision &&
    Object.keys(record.tutorialCompleted).length === 0 &&
    Object.keys(record.taskCompleted).length === 0 &&
    record.focusMinutes === 0
  );
}

/** Applies a patch for one day and returns the canonical stored record. */
export async function upsertDayRecord(
  userId,
  dateKey,
  patch,
  tutorialIds = [],
  taskIds = []
) {
  if (!isDateKey(dateKey)) throw new Error("INVALID_DATE");

  const db = await getDb();
  const collection = db.collection(RECORDS_COLLECTION);
  const now = new Date();
  const update = buildPatch(patch);

  if (Object.keys(update).length > 0) {
    await collection.updateOne(
      { userId, date: dateKey },
      { $set: { ...update, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
  }

  const record = await readStoredRecord(userId, dateKey, tutorialIds, taskIds);

  // Keep the database tidy: a day with nothing left in it is deleted.
  if (isEmptyRecord(record)) {
    await collection.deleteOne({ userId, date: dateKey });
  }

  return record;
}

/** Focus sessions: separate endpoint so the timer never blocks day saving. */
export async function addFocusSession(userId, dateKey, minutes) {
  if (!isDateKey(dateKey)) throw new Error("INVALID_DATE");
  const db = await getDb();
  const collection = db.collection(RECORDS_COLLECTION);
  const doc = await getRecordByDate(userId, dateKey);
  const safeMinutes = Math.min(600, Math.max(1, Math.round(Number(minutes) || 0)));
  const now = new Date();

  if (doc) {
    await collection.updateOne(
      { userId, date: dateKey },
      {
        $set: {
          focusMinutes: clampCount(doc.focusMinutes || 0) + safeMinutes,
          focusSessions: clampCount(doc.focusSessions || 0) + 1,
          updatedAt: now,
        },
      }
    );
  } else {
    await collection.insertOne({
      userId,
      date: dateKey,
      applications: 0,
      interviewQuestions: 0,
      interviewPrepComplete: false,
      reactNextRevision: false,
      tutorialCompleted: {},
      taskCompleted: {},
      focusMinutes: safeMinutes,
      focusSessions: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  return { focusMinutes: safeMinutes };
}

/* --------------------------------------------------------------- settings */

export async function getSettings(userId) {
  const db = await getDb();
  const doc = await db.collection(SETTINGS_COLLECTION).findOne({ userId });
  return { theme: doc?.theme === "dark" ? "dark" : "light" };
}

export async function saveSettings(userId, settings = {}) {
  const db = await getDb();
  const theme = settings.theme === "dark" ? "dark" : "light";
  await db.collection(SETTINGS_COLLECTION).updateOne(
    { userId },
    { $set: { theme, updatedAt: new Date() }, $setOnInsert: { userId, createdAt: new Date() } },
    { upsert: true }
  );
  return { theme };
}
