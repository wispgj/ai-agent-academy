import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const COOKIE_NAME = 'ac_session';
const DEFAULT_USERNAME = 'admin';
const DEFAULT_PASSWORD = 'agentcraft';
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

interface SessionPayload {
  u: string;
  iat: number;
  exp: number;
}

interface RateRecord {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateRecord>();

export function getAuthConfig() {
  const username = (process.env.AUTH_USERNAME ?? '').trim() || DEFAULT_USERNAME;
  const envPassword = (process.env.AUTH_PASSWORD ?? process.env.ACCESS_PASSWORD ?? '').trim();
  const password = envPassword || DEFAULT_PASSWORD;
  const isDefaultDevCreds = !envPassword && !(process.env.AUTH_USERNAME ?? '').trim();
  const secretSource =
    (process.env.AUTH_SECRET ?? '').trim() || `${username}:${password}:agentcraft-academy-session-v1`;
  const signingKey = crypto.createHash('sha256').update(secretSource).digest();

  return { username, password, isDefaultDevCreds, signingKey };
}

function safeEqualText(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyCredentials(username: string, password: string): boolean {
  const cfg = getAuthConfig();
  const userOk = safeEqualText(username.trim(), cfg.username);
  const passOk = safeEqualText(password, cfg.password);
  return userOk && passOk;
}

export function createSessionToken(username: string, ttlSeconds: number): string {
  const { signingKey } = getAuthConfig();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = { u: username, iat: now, exp: now + ttlSeconds };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', signingKey).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const { signingKey } = getAuthConfig();
  const expected = crypto.createHmac('sha256', signingKey).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  let parsed: SessionPayload | null = null;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
  } catch {
    return null;
  }

  if (!parsed || typeof parsed.u !== 'string' || typeof parsed.exp !== 'number') {
    return null;
  }
  if (parsed.exp <= Math.floor(Date.now() / 1000)) {
    return null;
  }
  return parsed;
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

export function getSessionFromRequest(req: Request): SessionPayload | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  return verifySessionToken(cookies[COOKIE_NAME]);
}

function isSecureRequest(req: Request): boolean {
  const forwarded = String(req.headers['x-forwarded-proto'] ?? '').toLowerCase();
  return Boolean(req.secure || forwarded.includes('https'));
}

export function setSessionCookie(req: Request, res: Response, token: string, remember: boolean) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (remember) {
    attrs.push(`Max-Age=${7 * 24 * 60 * 60}`);
  }
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(req: Request, res: Response) {
  const attrs = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (rec.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string) {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

export function clearFailedLogins(ip: string) {
  loginAttempts.delete(ip);
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.path === '/health' || req.path.startsWith('/auth/')) {
    next();
    return;
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ code: 401, data: null, message: '请先登录后访问' });
    return;
  }
  next();
}
