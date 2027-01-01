import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { auth } from '../middleware/auth.js';
import * as a from '../controllers/authController.js';
import * as m from '../controllers/monitorController.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { success: false, message: 'Too many attempts. Try again later.' } });

router.post('/auth/register', limiter, a.register);
router.post('/auth/login', limiter, a.login);
router.get('/auth/me', auth, a.me);
router.post('/auth/logout', auth, a.logout);

router.route('/monitors').all(auth).post(m.create).get(m.list);
router.route('/monitors/:id').all(auth).get(m.getOne).put(m.update).delete(m.remove);
router.patch('/monitors/:id/pause', auth, m.pause);
router.patch('/monitors/:id/resume', auth, m.resume);
router.get('/monitors/:id/history', auth, m.history);
router.get('/dashboard/stats', auth, m.stats);

export default router;
