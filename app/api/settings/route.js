import { withUser } from "@/lib/auth-server";
import { getSettings, saveSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUser(async (user) => Response.json(await getSettings(user.id)));
}

export async function PUT(request) {
  return withUser(async (user) => {
    let body;
    try {
      body = (await request.json()) || {};
    } catch {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }
    return Response.json(await saveSettings(user.id, body));
  });
}
