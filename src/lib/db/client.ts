import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

declare global {
  // eslint-disable-next-line no-var
  var __se_pg__: ReturnType<typeof postgres> | undefined;
}

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL manquant : configurez la variable d’environnement de la base de données.');
}

// Reuse one connection pool across hot reloads / server-action invocations
// instead of opening a new one per request.
const client = global.__se_pg__ ?? postgres(url, { max: 5, prepare: false });
if (process.env.NODE_ENV !== 'production') global.__se_pg__ = client;

export const db = drizzle(client, { schema });
