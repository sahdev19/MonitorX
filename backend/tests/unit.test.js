import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicIp, parseUrl } from '../src/services/urlSafety.js';
import { checkUrl } from '../src/services/checker.js';
import { uptime } from '../src/utils/uptime.js';

test('uptime calculation', () => {
  assert.equal(uptime(2, 3), 66.67);
  assert.equal(uptime(0, 0), null);
});
test('blocks private addresses', () => {
  for (const ip of ['127.0.0.1', '10.1.1.1', '169.254.169.254', '192.168.0.1', '::1', 'fd00::1', '::ffff:127.0.0.1']) assert.equal(isPublicIp(ip), false, ip);
  assert.equal(isPublicIp('8.8.8.8'), true);
  assert.throws(() => parseUrl('http://[::1]/'));
  assert.throws(() => parseUrl('ftp://example.com'));
});
test('maps status codes and timeouts', async () => {
  const target = { url: 'https://example.com', method: 'GET' };
  const reply = (status) => ({ request: async () => ({ status }) });
  assert.equal((await checkUrl(target, reply(200))).status, 'UP');
  assert.equal((await checkUrl(target, reply(503))).status, 'DOWN');
  const slow = { request: async () => { throw Object.assign(new Error('x'), { code: 'ECONNABORTED' }); } };
  assert.equal((await checkUrl(target, slow)).error, 'Request timed out');
});
