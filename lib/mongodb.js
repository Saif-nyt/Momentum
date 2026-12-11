import "server-only";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to your .env file.");
}

const databaseName = process.env.MONGODB_DB || undefined;

const clientOptions = {
  appName: "momentum-progress-tracker",
  serverSelectionTimeoutMS: 10000,
};

let clientPromise;

if (process.env.NODE_ENV === "development") {
  // Reuse a single client across hot reloads in development.
  if (!globalThis.__momentumMongoClient) {
    globalThis.__momentumMongoClient = new MongoClient(uri, clientOptions).connect();
  }
  clientPromise = globalThis.__momentumMongoClient;
} else {
  clientPromise = new MongoClient(uri, clientOptions).connect();
}

export async function getClient() {
  return clientPromise;
}

export async function getDb() {
  const connected = await getClient();
  return databaseName ? connected.db(databaseName) : connected.db();
}
