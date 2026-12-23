import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __libsqlClient?: Client;
};

function getClient(): Client {
  if (globalForDb.__libsqlClient) return globalForDb.__libsqlClient;

  const url = process.env.DATABASE_URL ?? "file:./local.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;

  const client = createClient({ url, authToken });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__libsqlClient = client;
  }
  return client;
}

export const db = drizzle(getClient(), { schema });
export type Database = typeof db;
