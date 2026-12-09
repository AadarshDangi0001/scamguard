import { Router } from 'express';
import multer from 'multer';
import { generateJSON, PROFILE_SCHEMA, MESSAGE_SCHEMA } from '../services/gemini.js';
import { inspectMetadata } from '../services/metadata.js';
import { computeHeuristics, inspectLinks } from '../services/heuristics.js';
import { httpError, toNumber, clamp } from '../utils/httpError.js';

const router = Router();
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(httpError(415, 'Please upload a JPG, PNG, WEBP or HEIC image'));
  },
});

const clean = (v, max = 1500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function bandFor(score, kind = 'profile') {
  const msg = kind === 'message';
  if (score <= 30) return { band: 'low', verdict: msg ? 'Looks safe' : 'Looks genuine' };
  if (score <= 60) return { band: 'medium', verdict: 'Needs caution' };
  if (score <= 80) return { band: 'high', verdict: msg ? 'Likely a scam' : 'Likely fake' };
  return { band: 'critical', verdict: msg ? 'High-risk scam message' : 'High-risk scam profile' };
}

const PROFILE_SYSTEM = `You are ScamGuard AI, a trust-and-safety analyst who detects fake, impersonation and scam profiles on social media (Instagram, Facebook, X, LinkedIn, dating apps, Telegram, WhatsApp).

When an image is provided, inspect it carefully for:
- AI generation artifacts: asymmetric earrings/ears/glasses, warped teeth, melted or blended hair edges, inconsistent lighting and shadows, garbled text or logos, distorted hands, overly smooth plastic skin, smeared or nonsensical backgrounds, perfectly centred "headshot" composition typical of GAN faces.
- Signs of stolen identity: professional model/stock photography look, celebrity or influencer, watermarks, studio lighting that does not fit a casual profile.
- Context: screenshots, cartoon avatars, logos, no face, group photos.

Be calibrated and fair. An ordinary real photo of a person must get a LOW aiImageLikelihood. Only give high values when you can name visible evidence. Never claim certainty: image analysis alone cannot prove a profile is fake.
Use -1 for aiImageLikelihood and stolenImageLikelihood when no image is provided, and -1 for contentRisk when no bio/caption text is given.
Write findings in clear, simple English that a non-technical person can follow. Keep summary under 60 words. Give 2-5 practical recommendations.`;

router.post('/profile', upload.single('image'), async (req, res) => {
  const b = req.body || {};
  const details = {
    platform: clean(b.platform, 40),
    username: clean(b.username, 80),
    displayName: clean(b.displayName, 120),
    followers: toNumber(b.followers),
    following: toNumber(b.following),
    posts: toNumber(b.posts),
    accountAgeMonths: toNumber(b.accountAgeMonths),
    isVerified: b.isVerified === 'true',
    bio: clean(b.bio),
    caption: clean(b.caption),
    notes: clean(b.notes, 1000),
  };
  const file = req.file;
  const hasDetails = Object.entries(details).some(([k, v]) => k !== 'isVerified' && v !== '' && v !== null);
  if (!file && !hasDetails) throw httpError(400, 'Upload a profile image or fill in at least one profile detail');

  const [metadata, heuristics] = await Promise.all([
    file ? inspectMetadata(file.buffer) : null,
    Promise.resolve(computeHeuristics(details)),
  ]);
  const compressed = b.compressed === 'true';

  const context = [
    `Profile image provided: ${file ? 'yes (attached)' : 'no'}`,
    details.platform && `Platform: ${details.platform}`,
    details.username && `Username: ${details.username}`,
    details.displayName && `Display name: ${details.displayName}`,
    details.followers !== null && `Followers: ${details.followers}`,
    details.following !== null && `Following: ${details.following}`,
    details.posts !== null && `Posts: ${details.posts}`,
    details.accountAgeMonths !== null && `Account age (months): ${details.accountAgeMonths}`,
    `Verified badge: ${details.isVerified ? 'yes (user reported)' : 'no / unknown'}`,
    details.bio && `Bio: """${details.bio}"""`,
    details.caption && `Recent caption / post text: """${details.caption}"""`,
    details.notes && `User's notes about how this profile contacted them: """${details.notes}"""`,
    metadata && `File metadata check: ${metadata.verdict}${metadata.aiMarkers.length ? ` (${metadata.aiMarkers.join('; ')})` : ''}${metadata.camera ? `, camera: ${metadata.camera}` : ''}${compressed ? ' [image was compressed in the browser, metadata may be missing]' : ''}`,
    heuristics && `Rule-based signals: ${heuristics.signals.map((s) => `${s.label} (${s.impact > 0 ? '+' : ''}${s.impact})`).join('; ') || 'none'}; rule score ${heuristics.score}/100`,
  ].filter(Boolean).join('\n');

  const parts = [{ text: `Analyse this social media profile and return the JSON assessment.\n\n${context}` }];
  if (file) parts.push({ inlineData: { mimeType: file.mimetype, data: file.buffer.toString('base64') } });

  const ai = await generateJSON({ system: PROFILE_SYSTEM, parts, schema: PROFILE_SCHEMA });

  // Blend Gemini's judgement with the transparent rule score and hard metadata evidence
  let score = clamp(ai.riskScore);
  if (heuristics) score = clamp(score * 0.7 + heuristics.score * 0.3);
  if (metadata?.aiMarkers.length) score = Math.max(score, 80);

  const valid = (n) => (typeof n === 'number' && n >= 0 ? clamp(n) : null);
  const imageRisk = file ? Math.max(valid(ai.aiImageLikelihood) ?? 0, valid(ai.stolenImageLikelihood) ?? 0) : null;
  const metadataRisk = !metadata ? null : metadata.aiMarkers.length ? 95 : metadata.camera ? 10 : null;

  res.json({
    type: 'profile',
    createdAt: new Date().toISOString(),
    score,
    ...bandFor(score),
    confidence: valid(ai.confidence),
    scamCategory: ai.scamCategory,
    summary: ai.summary,
    image: file
      ? {
          type: ai.imageType,
          aiLikelihood: valid(ai.aiImageLikelihood),
          stolenLikelihood: valid(ai.stolenImageLikelihood),
          findings: ai.imageFindings || [],
        }
      : null,
    breakdown: [
      { key: 'image', label: 'Profile photo', value: imageRisk },
      { key: 'profile', label: 'Account behaviour', value: heuristics?.score ?? null },
      { key: 'content', label: 'Bio & caption language', value: valid(ai.contentRisk) },
      { key: 'metadata', label: 'File metadata', value: metadataRisk },
    ],
    redFlags: ai.redFlags || [],
    greenFlags: ai.greenFlags || [],
    recommendations: ai.recommendations || [],
    heuristics,
    metadata: metadata && { ...metadata, compressed },
    input: { ...details, hasImage: Boolean(file) },
  });
});

const MESSAGE_SYSTEM = `You are ScamGuard AI, an expert in social engineering, phishing and online fraud in India and worldwide (UPI/KYC scams, task-based job scams, crypto investment, romance/pig-butchering, sextortion, fake customer care, lottery, courier/customs, "digital arrest").
Analyse the message the user received. Identify manipulation tactics (urgency, fear, authority, greed, secrecy, love-bombing, moving to another app) and explain each red flag in simple English.
Be calibrated: normal friendly or business messages must get low scores. Keep summary under 60 words.
suggestedReply: a short, safe reply the user could send, or an empty string if the safest action is to not reply at all.`;

router.post('/message', async (req, res) => {
  const text = clean(req.body?.text, 5000);
  if (text.length < 5) throw httpError(400, 'Paste the message you want to check');
  const platform = clean(req.body?.platform, 40);
  const sender = clean(req.body?.sender, 120);

  const links = inspectLinks(text);
  const prompt = [
    platform && `Received on: ${platform}`,
    sender && `Sender: ${sender}`,
    links.length && `Links found (local check): ${links.map((l) => `${l.url} [${l.flags.join(', ') || 'no local flags'}]`).join('; ')}`,
    `Message:\n"""${text}"""`,
  ].filter(Boolean).join('\n');

  const ai = await generateJSON({ system: MESSAGE_SYSTEM, parts: [{ text: prompt }], schema: MESSAGE_SCHEMA });
  let score = clamp(ai.riskScore);
  if (links.some((l) => l.flags.length >= 2)) score = Math.max(score, 70);

  res.json({
    type: 'message',
    createdAt: new Date().toISOString(),
    score,
    ...bandFor(score, 'message'),
    confidence: clamp(ai.confidence ?? 0),
    scamCategory: ai.scamCategory,
    summary: ai.summary,
    redFlags: ai.redFlags || [],
    tactics: ai.tactics || [],
    recommendations: ai.recommendations || [],
    suggestedReply: ai.suggestedReply || '',
    links,
    input: { text, platform, sender },
  });
});

export default router;
