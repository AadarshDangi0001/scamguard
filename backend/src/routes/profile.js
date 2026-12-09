import { Router } from 'express';
import { safeFetch, readLimited } from '../utils/safeFetch.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

const PLATFORMS = [
  ['instagram.com', 'Instagram'], ['facebook.com', 'Facebook'], ['fb.com', 'Facebook'],
  ['x.com', 'X (Twitter)'], ['twitter.com', 'X (Twitter)'], ['linkedin.com', 'LinkedIn'],
  ['threads.net', 'Threads'], ['threads.com', 'Threads'], ['tiktok.com', 'TikTok'],
  ['youtube.com', 'YouTube'], ['github.com', 'GitHub'], ['reddit.com', 'Reddit'], ['t.me', 'Telegram'],
];

function detectPlatform(host) {
  const h = host.replace(/^www\./, '').toLowerCase();
  return PLATFORMS.find(([d]) => h === d || h.endsWith(`.${d}`))?.[1] || 'Website';
}

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}

function metaTag(html, key) {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, 'i'))?.[0];
  const content = tag?.match(/content=(["'])([\s\S]*?)\1/i)?.[2];
  return content ? decodeEntities(content).trim() : null;
}

function parseCount(text, label) {
  const m = text?.match(new RegExp(`([\\d.,]+)\\s*([KMB])?\\+?\\s*${label}`, 'i'));
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ''));
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[m[2]?.toUpperCase()] || 1;
  return Number.isFinite(n) ? Math.round(n * mult) : null;
}

// Reads the public link-preview (Open Graph) tags of a profile page - the same data
// WhatsApp or Slack show when you paste a link. No login, no scraping of private data.
router.get('/fetch', async (req, res) => {
  const input = String(req.query.url || '').trim();
  if (!input) throw httpError(400, 'Paste a profile link');
  const target = /^https?:\/\//i.test(input) ? input : `https://${input}`;

  const { res: page, finalUrl } = await safeFetch(target, { headers: { Accept: 'text/html,application/xhtml+xml' } });
  if (!page.ok) throw httpError(502, `The site answered with status ${page.status}. It may require login - fill the details manually.`);
  const type = page.headers.get('content-type') || '';
  if (!type.includes('html')) throw httpError(400, 'That link is not a web page');
  const html = (await readLimited(page, 3 * 1024 * 1024)).toString('utf8');

  const title = metaTag(html, 'og:title') || metaTag(html, 'twitter:title') || decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '').trim();
  const description = metaTag(html, 'og:description') || metaTag(html, 'description') || metaTag(html, 'twitter:description');
  let image = metaTag(html, 'og:image') || metaTag(html, 'twitter:image');
  if (image) {
    try { image = new URL(image, finalUrl).toString(); } catch { image = null; }
  }

  const platform = detectPlatform(finalUrl.hostname);
  const handleFromText = `${title} ${description}`.match(/\(@([\w.]+)\)|@([\w.]{2,30})/);
  const pathHandle = finalUrl.pathname.split('/').filter(Boolean)[0]?.replace(/^@/, '');
  const username = handleFromText?.[1] || handleFromText?.[2] || (platform !== 'Website' ? pathHandle : null) || null;

  let displayName = title
    ?.replace(/\s*[•|·-]\s*(Instagram|Facebook|X|Twitter|LinkedIn|TikTok|Threads|YouTube|GitHub).*$/i, '')
    .replace(/\s*\(@[\w.]+\).*$/, '')
    .replace(/\s+on (Instagram|Threads|TikTok|X)\b.*$/i, '')
    .replace(/\s+-\s+(Overview|Repositories|Home)$/i, '')
    .trim() || null;
  if (displayName && /^(log ?in|sign ?up|instagram|facebook|x)$/i.test(displayName)) displayName = null;

  const bioQuoted = description?.match(/on (?:Instagram|Threads|TikTok|X)\s*:\s*"([\s\S]+)"/i)?.[1];
  const hasCounts = /followers|following|posts|connections/i.test(description || '');
  const bio = bioQuoted || (!hasCounts ? description : null);

  const profile = {
    url: finalUrl.toString(),
    platform,
    displayName,
    username,
    followers: parseCount(description, 'Followers'),
    following: parseCount(description, 'Following'),
    posts: parseCount(description, 'Posts') ?? parseCount(description, 'Tweets'),
    bio: bio?.slice(0, 1000) || null,
    image,
    description,
  };
  const found = ['displayName', 'username', 'followers', 'image', 'bio'].filter((k) => profile[k] != null).length;
  res.json({
    ...profile,
    partial: found < 3,
    note: found < 3
      ? 'This site only shared limited public data (it may need login). Fill the missing fields manually.'
      : 'Fetched from the public link preview of the page.',
  });
});

// Proxies a public image so the browser can analyse it (avoids CORS issues with CDNs)
router.get('/image', async (req, res) => {
  const { res: img } = await safeFetch(String(req.query.url || ''), { headers: { Accept: 'image/*' } });
  const type = (img.headers.get('content-type') || '').split(';')[0];
  if (!img.ok || !type.startsWith('image/')) throw httpError(502, 'Could not download the profile image');
  const body = await readLimited(img, 8 * 1024 * 1024);
  res.set({ 'Content-Type': type, 'Cache-Control': 'private, max-age=300' }).send(body);
});

export default router;
