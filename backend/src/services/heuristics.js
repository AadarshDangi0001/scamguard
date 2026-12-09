import { clamp } from '../utils/httpError.js';

const SCAM_WORDS = [
  'invest', 'investment', 'crypto', 'bitcoin', 'btc', 'forex', 'trading', 'profit', 'returns', 'earn',
  'dm me', 'dm for', 'whatsapp', 'telegram', 'giveaway', 'winner', 'claim', 'prize', 'sugar', 'loan',
  'double your', 'guaranteed', 'financial freedom', 'account manager', 'recovery', 'cash app', 'paypal',
  'work from home', 'part time job', 'lonely', 'widow', 'military', 'doctor in', 'engineer on oil rig',
];
const SHORT_LINKS = /(bit\.ly|tinyurl|t\.me|wa\.me|cutt\.ly|rb\.gy|is\.gd|linktr\.ee|shorturl|tiny\.cc)/i;
const IMPERSONATION = /(official|support|helpdesk|help_?center|admin|verify|verified|real_?|_team|customer_?care|security)/i;

/** Rule based signals from the optional profile details (no ML, fully explainable). */
export function computeHeuristics(d) {
  const has = (v) => v !== null && v !== undefined && v !== '';
  const provided = ['followers', 'following', 'posts', 'accountAgeMonths', 'username', 'bio', 'caption'].filter((k) => has(d[k]));
  if (!provided.length) return null;

  const signals = [];
  let score = 30;
  const add = (impact, label, detail) => {
    score += impact;
    signals.push({ label, detail, impact });
  };

  const { followers, following, posts, accountAgeMonths } = d;

  if (has(followers) && has(following)) {
    const ratio = following === 0 ? followers : followers / following;
    if (following >= 1000 && ratio < 0.1) add(25, 'Follows many, few follow back', `Follows ${following}, followed by only ${followers}`);
    else if (following >= 500 && ratio < 0.3) add(12, 'Low follow-back ratio', `Ratio ${ratio.toFixed(2)} is typical of mass-follow accounts`);
    else if (ratio >= 0.5 && followers >= 50) add(-8, 'Healthy follower ratio', `Ratio ${ratio.toFixed(2)}`);
    if (following >= 7000) add(10, 'Following close to the platform limit', `${following} accounts followed`);
  }
  if (has(posts)) {
    if (posts === 0) add(15, 'No posts at all', 'Empty profiles are common for scam and bot accounts');
    else if (posts <= 3 && has(followers) && followers >= 5000) add(20, 'Large audience but almost no posts', `${followers} followers with ${posts} posts suggests bought followers or a hijacked account`);
    else if (posts <= 3) add(8, 'Very few posts', `${posts} posts`);
    else if (posts >= 50) add(-8, 'Long posting history', `${posts} posts`);
  }
  if (has(accountAgeMonths)) {
    if (accountAgeMonths < 3) add(15, 'Brand new account', `About ${accountAgeMonths} month(s) old`);
    else if (accountAgeMonths >= 24) add(-10, 'Established account', `About ${Math.round(accountAgeMonths / 12)} year(s) old`);
  }

  if (has(d.username)) {
    const u = String(d.username).replace(/^@/, '');
    const digits = (u.match(/\d/g) || []).length;
    if (digits >= 4) add(12, 'Username full of numbers', `"${u}" has ${digits} digits, often auto-generated`);
    if (/[._]{2,}|^[a-z]+[._]?[a-z]+\d{3,}$/i.test(u) && digits < 4) add(6, 'Pattern-like username', `"${u}"`);
    if (IMPERSONATION.test(u) && !d.isVerified) add(15, 'Possible impersonation username', `"${u}" uses words like official/support without a verified badge`);
  }

  const text = `${d.bio || ''} ${d.caption || ''}`.toLowerCase();
  if (text.trim()) {
    const hits = SCAM_WORDS.filter((w) => text.includes(w));
    if (hits.length) add(Math.min(30, hits.length * 8), 'Scam-related keywords', hits.slice(0, 6).join(', '));
    if (SHORT_LINKS.test(text)) add(10, 'Redirect / chat link in bio', 'Short links and WhatsApp/Telegram links move victims off the platform');
    if (/(\+?\d[\d\s-]{9,})/.test(text)) add(6, 'Phone number in bio', 'Asking to contact on phone/WhatsApp directly');
  }

  if (d.isVerified) add(-20, 'Verified badge (as reported)', 'Lowers risk, but always confirm the badge is real');

  return { score: clamp(score), signals, fieldsUsed: provided };
}

const SUSPICIOUS_TLD = /\.(xyz|top|click|zip|icu|live|buzz|rest|monster|cfd|sbs|gq|tk|ml|cf)$/i;

export function inspectLinks(text) {
  const urls = [...new Set(String(text).match(/\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi) || [])].slice(0, 15);
  return urls.map((raw) => {
    const flags = [];
    let host = '';
    try {
      host = new URL(raw.startsWith('http') ? raw : `https://${raw}`).hostname.toLowerCase();
    } catch {
      flags.push('Malformed link');
    }
    if (SHORT_LINKS.test(raw)) flags.push('Shortened / chat redirect link hides the real destination');
    if (host.includes('xn--')) flags.push('Punycode domain, can imitate real brand names');
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) flags.push('Raw IP address instead of a domain');
    if (SUSPICIOUS_TLD.test(host)) flags.push('Domain ending often used for throwaway scam sites');
    if (/(login|verify|secure|update|account|wallet|kyc|bonus|reward)/i.test(raw)) flags.push('Uses login/verify/reward wording');
    if (raw.startsWith('http://')) flags.push('Not encrypted (http)');
    return { url: raw, host, flags };
  });
}
