import { withUser } from "@/lib/auth-server";
import {
  createLearningTask,
  createTask,
  deleteLearningTask,
  deleteTask,
  getLearningTasks,
  getTasks,
  updateLearningTask,
  updateTask,
} from "@/lib/db";

export const dynamic = "force-dynamic";

/** Category of a row used by `?kind=`. */
function kindOf(request) {
  const kind = new URL(request.url).searchParams.get("kind");
  return kind === "learning" ? "learning" : "task";
}

const readers = { task: getTasks, learning: getLearningTasks };
const creators = { task: createTask, learning: createLearningTask };
const updaters = { task: updateTask, learning: updateLearningTask };
const removers = { task: deleteTask, learning: deleteLearningTask };

async function readBody(request) {
  try {
    return (await request.json()) || {};
  } catch {
    return null;
  }
}

export async function GET(request) {
  const kind = kindOf(request);
  return withUser(async (user) => {
    const tasks = await readers[kind](user.id);
    return Response.json({ tasks });
  });
}

export async function POST(request) {
  const kind = kindOf(request);
  return withUser(async (user) => {
    const body = await readBody(request);
    if (!body) return Response.json({ error: "Invalid request body." }, { status: 400 });
    if (!String(body.title || "").trim()) {
      return Response.json({ error: "A task title is required." }, { status: 400 });
    }

    await creators[kind](user.id, body);
    const tasks = await readers[kind](user.id);
    return Response.json({ tasks }, { status: 201 });
  });
}

export async function PATCH(request) {
  const kind = kindOf(request);
  return withUser(async (user) => {
    const body = await readBody(request);
    if (!body) return Response.json({ error: "Invalid request body." }, { status: 400 });

    const { id, ...changes } = body;
    if (!id) return Response.json({ error: "A task id is required." }, { status: 400 });
    if (changes.title !== undefined && !String(changes.title).trim()) {
      return Response.json({ error: "A task title is required." }, { status: 400 });
    }

    const updated = await updaters[kind](user.id, id, changes);
    if (!updated) return Response.json({ error: "Task not found." }, { status: 404 });

    const tasks = await readers[kind](user.id);
    return Response.json({ tasks });
  });
}

export async function DELETE(request) {
  const kind = kindOf(request);
  return withUser(async (user) => {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ error: "A task id is required." }, { status: 400 });

    const deleted = await removers[kind](user.id, id);
    if (!deleted) return Response.json({ error: "Task not found." }, { status: 404 });

    const tasks = await readers[kind](user.id);
    return Response.json({ tasks });
  });
}
