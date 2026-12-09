import dns from 'node:dns/promises';
import net from 'node:net';
import { httpError } from './httpError.js';

// Blocks requests to localhost / private networks so the URL-fetch feature
// cannot be abused to reach internal services (SSRF protection).
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith('::ffff:')) return isPrivateIp(v6.slice(7));
  return v6 === '::' || v6 === '::1' || v6.startsWith('fc') || v6.startsWith('fd') || v6.startsWith('fe80');
}

export async function assertPublicUrl(raw) {
  let url;
  try {
    url = new URL(String(raw).trim());
  } catch {
    throw httpError(400, 'Please enter a valid URL (starting with https://)');
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw httpError(400, 'Only http and https links are allowed');
  if (url.username || url.password) throw httpError(400, 'URLs with credentials are not allowed');

  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw httpError(400, 'This address is not allowed');
  }
  let addresses;
  try {
    addresses = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  } catch {
    throw httpError(400, `Could not resolve ${host}`);
  }
  if (addresses.some((a) => isPrivateIp(a.address))) throw httpError(400, 'This address is not allowed');
  return url;
}

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

// fetch() that re-validates every redirect hop
export async function safeFetch(raw, { timeout = 10000, headers = {} } = {}) {
  let url = await assertPublicUrl(raw);
  for (let hop = 0; hop < 5; hop++) {
    let res;
    try {
      res = await fetch(url, {
        redirect: 'manual',
        headers: { ...BROWSER_HEADERS, ...headers },
        signal: AbortSignal.timeout(timeout),
      });
    } catch (e) {
      throw httpError(502, e.name === 'TimeoutError' ? 'The site took too long to respond' : 'Could not reach that site');
    }
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      url = await assertPublicUrl(new URL(location, url).toString());
      continue;
    }
    return { res, finalUrl: url };
  }
  throw httpError(400, 'Too many redirects');
}

export async function readLimited(res, maxBytes) {
  const reader = res.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw httpError(413, 'Response is too large');
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
