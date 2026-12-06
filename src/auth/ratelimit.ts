import { redis } from '../redis';

// Spec 3: 5 sign-in attempts per minute per IP.
export const LOGIN_ATTEMPTS_PER_MINUTE = 5;

export async function allowLoginAttempt(ip: string): Promise<boolean> {
  const key = `login:${ip}:${Math.floor(Date.now() / 60000)}`;
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, 60);
  return n <= LOGIN_ATTEMPTS_PER_MINUTE;
}
