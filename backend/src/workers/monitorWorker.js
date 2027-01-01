import cron from 'node-cron';
import { Monitor } from '../models/index.js';
import { runCheck } from '../services/checker.js';

const CONCURRENCY = 5;
let running = false;

export async function tick() {
  if (running) return;
  running = true;
  try {
    const due = await Monitor.find({ isActive: true, nextCheckAt: { $lte: new Date() } }).sort('nextCheckAt').limit(50);
    for (let i = 0; i < due.length; i += CONCURRENCY) {
      await Promise.allSettled(due.slice(i, i + CONCURRENCY).map(async (m) => {
        await Monitor.updateOne({ _id: m._id }, { nextCheckAt: new Date(Date.now() + m.interval * 1000) });
        await runCheck(m);
      }));
    }
  } catch (err) {
    console.error('Worker error:', err.message);
  } finally {
    running = false;
  }
}
export const startWorker = () => cron.schedule('*/5 * * * * *', tick);
