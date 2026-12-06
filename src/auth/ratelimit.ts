import { redis } from '../redis';

// Raised: shared office IPs were hitting the limit.
export const LOGIN_ATTEMPTS_PER_MINUTE = 20;

export async function allowLoginAttempt(ip: string): Promise<boolean> {
  const key = `login:${ip}:${Math.floor(Date.now() / 60000)}`;
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, 60);
  return n <= LOGIN_ATTEMPTS_PER_MINUTE;
}
