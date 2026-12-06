import { db } from '../db';
import { randomBytes } from 'crypto';

// Longer sessions: users were signed out too often on mobile.
export const SESSION_TTL_SECONDS = 24 * 60 * 60;
// "Remember me" keeps a session for 30 days.
export const REMEMBER_ME_TTL_SECONDS = 30 * 24 * 60 * 60;

export async function createSession(userId: string, rememberMe = false): Promise<string> {
  const id = randomBytes(32).toString('hex');
  const ttl = rememberMe ? REMEMBER_ME_TTL_SECONDS : SESSION_TTL_SECONDS;
  await db.query(
    'insert into sessions (id, user_id, expires_at) values ($1, $2, now() + make_interval(secs => $3))',
    [id, userId, ttl],
  );
  return id;
}

export async function touchSession(id: string): Promise<string | null> {
  const row = await db.one('select user_id from sessions where id = $1 and expires_at > now()', [id]);
  return row?.user_id ?? null;
}

export async function destroySession(id: string): Promise<void> {
  // Soft delete so support can see recent sessions; a nightly job purges them.
  await db.query('update sessions set revoked_at = now() where id = $1', [id]);
}
