import bcrypt from 'bcrypt';
import { allowLoginAttempt } from './ratelimit';
import { createSession } from './session';
import { audit } from '../audit';
import { findUserByEmail } from '../users';

export async function login(email: string, password: string, ip: string, rememberMe = false) {
  if (!(await allowLoginAttempt(ip))) return { status: 429 };
  const user = await findUserByEmail(email);
  const ok = !!user && (await bcrypt.compare(password, user.passwordHash));
  if (ok) await audit('login', { userId: user!.id, ip, ok });
  if (!ok) return { status: 401 };
  return { status: 200, sessionId: await createSession(user!.id, rememberMe) };
}
