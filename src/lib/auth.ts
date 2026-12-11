import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db/client';
import { adminUsers } from './db/schema';
import { eq } from 'drizzle-orm';

if (!process.env.APP_SECRET) {
  throw new Error('APP_SECRET manquant : configurez la variable d’environnement du secret de session.');
}
const SECRET: string = process.env.APP_SECRET;

export const SESSION_COOKIE = 'se_admin_session';
const SESSION_TTL = '12h';

type SessionPayload = { sub: number; email: string };

/** Verifies the admin's e-mail/password against the hash stored in Postgres. */
export async function verifyAdminCredentials(email: string, password: string) {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase().trim())).limit(1);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  return { id: user.id, email: user.email };
}

export function signSession(payload: SessionPayload) {
  return jwt.sign(payload, SECRET, { expiresIn: SESSION_TTL });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, SECRET) as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Reads and verifies the current request's admin session cookie (server components, route handlers). */
export async function getSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function setSessionCookie(payload: SessionPayload) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, signSession(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}
