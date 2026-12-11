import { withUser } from "@/lib/auth-server";
import {
  addFocusSession,
  getLearningTasks,
  getRecordByDate,
  getTasks,
  upsertDayRecord,
} from "@/lib/db";
import { isDateKey } from "@/lib/dates";
import { normalizeRecord } from "@/lib/tasks";

export const dynamic = "force-dynamic";

async function taskIdsFor(userId) {
  const [tasks, learning] = await Promise.all([getTasks(userId), getLearningTasks(userId)]);
  return {
    tutorialIds: learning.map((task) => task.id),
    taskIds: tasks.map((task) => task.id),
  };
}

/** A single day for the signed-in user (empty record when nothing is saved). */
export async function GET(request) {
  return withUser(async (user) => {
    const date = new URL(request.url).searchParams.get("date");
    if (!isDateKey(date)) {
      return Response.json({ error: "A valid date is required." }, { status: 400 });
    }

    const { tutorialIds, taskIds } = await taskIdsFor(user.id);
    const record = await getRecordByDate(user.id, date);

    return Response.json({
      record: normalizeRecord(date, record || {}, tutorialIds, taskIds),
    });
  });
}

/** Saves a patch for one day and returns the stored record. */
export async function PUT(request) {
  return withUser(async (user) => {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { date, patch } = body || {};
    if (!isDateKey(date) || !patch || typeof patch !== "object") {
      return Response.json({ error: "A valid date and patch are required." }, { status: 400 });
    }

    // A new day cannot be logged in the future.
    const { tutorialIds, taskIds } = await taskIdsFor(user.id);
    const record = await upsertDayRecord(user.id, date, patch, tutorialIds, taskIds);

    return Response.json({ record });
  });
}

/** Records a finished 25-minute (or shorter) focus session. */
export async function POST(request) {
  return withUser(async (user) => {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { date, minutes } = body || {};
    if (!isDateKey(date) || !Number.isFinite(Number(minutes)) || Number(minutes) <= 0) {
      return Response.json({ error: "A date and duration are required." }, { status: 400 });
    }

    const { tutorialIds, taskIds } = await taskIdsFor(user.id);
    await addFocusSession(user.id, date, minutes);
    const record = await getRecordByDate(user.id, date);

    return Response.json({
      record: normalizeRecord(date, record || {}, tutorialIds, taskIds),
    });
  });
}
