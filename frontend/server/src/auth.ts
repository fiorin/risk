import jwt from 'jsonwebtoken';
import { env } from './env.js';

export function issueToken(username: string) {
  return jwt.sign({ sub: username }, env.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwtSecret);
}
