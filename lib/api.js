/**
 * Backwards-compatible entry point. Authentication helpers live in
 * `auth-server.js`; re-exporting keeps older imports working.
 */
export { getSession, requireSession, withUser } from "./auth-server";
