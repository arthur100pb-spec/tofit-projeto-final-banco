import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'tofit_session';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
  return value;
}

export function normalizeCpf(value = '') {
  const cpf = String(value).replace(/\D/g, '');
  return cpf || null;
}

export function hashIdentifier(value) {
  return crypto.createHash('sha256').update(String(value).toLowerCase()).digest('hex');
}

export function hashResetToken(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function createResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function issueSession(res, user) {
  const token = jwt.sign({ sub: String(user.id), role: user.role }, secret(), { expiresIn: '8h' });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, { path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, secret());
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: 'Faça login para continuar.' });
  req.auth = { userId: Number(session.sub), role: session.role };
  next();
}

export function requireAdmin(req, res, next) {
  if (req.auth?.role !== 'admin') return res.status(403).json({ error: 'Acesso administrativo necessário.' });
  next();
}

export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next();
  try {
    if (new URL(origin).host === req.get('host')) return next();
  } catch {
    // origem inválida
  }
  return res.status(403).json({ error: 'Origem da solicitação não permitida.' });
}

