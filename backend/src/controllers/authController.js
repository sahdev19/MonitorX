import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { registerSchema, loginSchema } from '../utils/validation.js';
import { HttpError } from '../utils/http.js';

const session = (user) => ({
  token: jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: '1d' }),
  user: { id: user.id, name: user.name, email: user.email },
});

export async function register(req, res) {
  const data = registerSchema.parse(req.body);
  const user = await User.create({ ...data, password: await bcrypt.hash(data.password, 12) });
  res.status(201).json({ success: true, data: session(user) });
}
export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Wrong email or password');
  res.json({ success: true, data: session(user) });
}
export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Please log in');
  res.json({ success: true, data: { id: user.id, name: user.name, email: user.email } });
}
// JWTs are stateless: the client discards its token.
export const logout = (req, res) => res.json({ success: true });
