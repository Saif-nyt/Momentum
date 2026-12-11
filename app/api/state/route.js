import { withUser } from "@/lib/auth-server";
import {
  getDayRecords,
  getLearningTasks,
  getSettings,
  getTasks,
  getUserProfile,
} from "@/lib/db";

export const dynamic = "force-dynamic";

/** Everything the dashboard needs for the signed-in user, in one round trip. */
export async function GET() {
  return withUser(async (user) => {
    try {
      const [tasks, learning, profile, settings] = await Promise.all([
        getTasks(user.id),
        getLearningTasks(user.id),
        getUserProfile(user.id),
        getSettings(user.id),
      ]);

      const records = await getDayRecords(
        user.id,
        learning.map((task) => task.id),
        tasks.map((task) => task.id)
      );

      return Response.json({
        tasks,
        learning,
        records,
        settings,
        user: {
          id: String(user.id),
          email: profile.email || user.email,
          name: profile.name,
          createdAt: profile.createdAt,
        },
      });
    } catch (error) {
      console.error("[state] failed", error);
      return Response.json({ error: "Could not load your progress." }, { status: 500 });
    }
  });
}
