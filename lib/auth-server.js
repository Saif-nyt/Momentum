import { headers } from "next/headers";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireSession() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

/**
 * Wraps an API route so it only ever runs for a signed-in user.
 * The session is verified on the server (never trusted from the client) and
 * the handler receives that user, which scopes every database access.
 */
export async function withUser(handler) {
  const session = await getSession();
  const user = session?.user;

  if (!user?.id) {
    return Response.json({ error: "You need to sign in first." }, { status: 401 });
  }

  try {
    return await handler(user, session);
  } catch (error) {
    console.error("[api] request failed", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
