// SSRF protection: only public addresses may be monitored.
import net from 'node:net';
import dns from 'node:dns';
import { HttpError } from '../utils/http.js';

const blocked = new net.BlockList();
for (const [ip, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3],
]) blocked.addSubnet(ip, bits, 'ipv4');

const globalV6 = new net.BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');
const specialV6 = new net.BlockList();
for (const [ip, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16]]) specialV6.addSubnet(ip, bits, 'ipv6');

export function isPublicIp(ip) {
  if (net.isIPv4(ip)) return !blocked.check(ip, 'ipv4');
  return net.isIPv6(ip) && globalV6.check(ip, 'ipv6') && !specialV6.check(ip, 'ipv6');
}

// Used for the real connection, so the checked IP is the one connected to.
export function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (err, list) => {
    if (err) return callback(err);
    if (!list.length || list.some((a) => !isPublicIp(a.address))) {
      return callback(new Error('Blocked private or reserved address'));
    }
    if (options.all) return callback(null, list);
    callback(null, list[0].address, list[0].family);
  });
}

export function parseUrl(raw) {
  const url = new URL(raw);
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (!['http:', 'https:'].includes(url.protocol)) throw new HttpError(400, 'Only http and https URLs are allowed');
  if (url.username || url.password) throw new HttpError(400, 'URLs with credentials are not allowed');
  if (net.isIP(host) && !isPublicIp(host)) throw new HttpError(400, 'Private or reserved addresses are not allowed');
  return { url, host };
}

export async function assertSafeUrl(raw) {
  const { host } = parseUrl(raw);
  if (net.isIP(host)) return;
  await new Promise((resolve, reject) => safeLookup(host, { all: true }, (err) =>
    err ? reject(new HttpError(400, 'URL does not resolve to a public address')) : resolve()));
}
