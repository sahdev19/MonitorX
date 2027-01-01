import http from 'node:http';
import https from 'node:https';
import axios from 'axios';
import { parseUrl, safeLookup } from './urlSafety.js';
import { Monitor, CheckResult } from '../models/index.js';

const httpAgent = new http.Agent({ lookup: safeLookup });
const httpsAgent = new https.Agent({ lookup: safeLookup });

export async function checkUrl({ url, method }, client = axios) {
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);
  try {
    parseUrl(url);
    const res = await client.request({
      url, method, httpAgent, httpsAgent,
      proxy: false,
      maxRedirects: 0, // redirects are never followed
      timeout: 10000,
      signal: AbortSignal.timeout(10000),
      responseType: 'stream', // we only need the status, not the body
      validateStatus: () => true,
    });
    res.data?.destroy?.();
    const up = res.status >= 200 && res.status < 400;
    return { status: up ? 'UP' : 'DOWN', statusCode: res.status, responseTime: elapsed() };
  } catch (err) {
    const timedOut = ['ECONNABORTED', 'ETIMEDOUT', 'ERR_CANCELED'].includes(err.code);
    return { status: 'DOWN', responseTime: elapsed(), error: timedOut ? 'Request timed out' : err.message };
  }
}

export async function runCheck(monitor) {
  const result = await checkUrl(monitor);
  const checkedAt = new Date();
  const update = { status: result.status, lastCheckedAt: checkedAt, lastResponseTime: result.responseTime };
  if (monitor.status === 'DOWN' && result.status === 'UP') update.recoveredAt = checkedAt;
  // The monitor may have been deleted while the request was running
  const exists = await Monitor.findByIdAndUpdate(monitor._id, update);
  if (exists) await CheckResult.create({ monitorId: monitor._id, ...result, checkedAt });
}
