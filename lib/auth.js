import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getDb } from "./mongodb";

/** Allowed origins for server-side calls (env, local, LAN). */
const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ""));

export const auth = betterAuth({
  appName: "Momentum",
  baseURL: process.env.BETTER_AUTH_URL || undefined,
  trustedOrigins,
  database: mongodbAdapter(await getDb()),
  // Email + password only — no social providers, no extra flows.
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
  },
  plugins: [nextCookies()],
});
