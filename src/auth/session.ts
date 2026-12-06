import { redis } from '../redis';
import { randomBytes } from 'crypto';

// Spec 2.1: sessions expire after 30 minutes of inactivity.
export const SESSION_TTL_SECONDS = 30 * 60;

export async function createSession(userId: string): Promise<string> {
  const id = randomBytes(32).toString('hex');
  await redis.set(`session:${id}`, userId, 'EX', SESSION_TTL_SECONDS);
  return id;
}

export async function touchSession(id: string): Promise<string | null> {
  const userId = await redis.get(`session:${id}`);
  if (userId) await redis.expire(`session:${id}`, SESSION_TTL_SECONDS);
  return userId;
}

export async function destroySession(id: string): Promise<void> {
  await redis.del(`session:${id}`);
}
