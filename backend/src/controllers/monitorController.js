import mongoose from 'mongoose';
import { Monitor, CheckResult } from '../models/index.js';
import { monitorSchema } from '../utils/validation.js';
import { assertSafeUrl } from '../services/urlSafety.js';
import { uptime } from '../utils/uptime.js';
import { HttpError } from '../utils/http.js';

const MAX_MONITORS = 20;
const send = (res, data, status = 200) => res.status(status).json({ success: true, data });
const dayAgo = () => new Date(Date.now() - 86400000);

// Ownership check: another user's monitor looks like a missing one.
async function owned(req) {
  const { id } = req.params;
  const monitor = mongoose.isValidObjectId(id) && (await Monitor.findOne({ _id: id, userId: req.userId }));
  if (!monitor) throw new HttpError(404, 'Monitor not found');
  return monitor;
}

export async function create(req, res) {
  const data = monitorSchema.parse(req.body);
  if ((await Monitor.countDocuments({ userId: req.userId })) >= MAX_MONITORS) throw new HttpError(400, `Limit of ${MAX_MONITORS} monitors reached`);
  await assertSafeUrl(data.url);
  send(res, await Monitor.create({ ...data, userId: req.userId }), 201);
}
export const list = async (req, res) => send(res, await Monitor.find({ userId: req.userId }).sort('-createdAt'));
export const getOne = async (req, res) => send(res, await owned(req));

export async function update(req, res) {
  const monitor = await owned(req);
  const data = monitorSchema.parse(req.body);
  await assertSafeUrl(data.url);
  monitor.set({ ...data, nextCheckAt: new Date() });
  send(res, await monitor.save());
}
export async function remove(req, res) {
  const monitor = await owned(req);
  await monitor.deleteOne();
  await CheckResult.deleteMany({ monitorId: monitor._id });
  send(res, null);
}
const setActive = (isActive) => async (req, res) => {
  const monitor = await owned(req);
  monitor.set({ isActive, nextCheckAt: new Date() });
  send(res, await monitor.save());
};
export const pause = setActive(false);
export const resume = setActive(true);

export async function history(req, res) {
  const { _id: monitorId } = await owned(req);
  const recent = { monitorId, checkedAt: { $gte: dayAgo() } };
  const [checks, total, up] = await Promise.all([
    CheckResult.find({ monitorId }).sort('-checkedAt').limit(100),
    CheckResult.countDocuments(recent),
    CheckResult.countDocuments({ ...recent, status: 'UP' }),
  ]);
  send(res, { checks, uptime: uptime(up, total) });
}
export async function stats(req, res) {
  const monitors = await Monitor.find({ userId: req.userId });
  const [row] = await CheckResult.aggregate([
    { $match: { monitorId: { $in: monitors.map((m) => m._id) }, checkedAt: { $gte: dayAgo() } } },
    { $group: { _id: null, total: { $sum: 1 }, up: { $sum: { $cond: [{ $eq: ['$status', 'UP'] }, 1, 0] } }, avg: { $avg: '$responseTime' } } },
  ]);
  const active = monitors.filter((m) => m.isActive);
  send(res, {
    total: monitors.length,
    active: active.length,
    up: active.filter((m) => m.status === 'UP').length,
    down: active.filter((m) => m.status === 'DOWN').length,
    avgResponseTime: row ? Math.round(row.avg) : null,
    uptime: row ? uptime(row.up, row.total) : null,
  });
}
