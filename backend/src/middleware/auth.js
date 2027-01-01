import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/http.js';

export function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    req.userId = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }).sub;
    next();
  } catch {
    next(new HttpError(401, 'Please log in'));
  }
}
