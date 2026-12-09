export const BAND_LABEL = {
  low: 'Low risk',
  medium: 'Caution',
  high: 'Likely fake',
  critical: 'High risk',
};

export const CATEGORY_LABEL = {
  none: 'No scam pattern',
  romance: 'Romance scam',
  investment_crypto: 'Investment / crypto scam',
  impersonation: 'Impersonation',
  giveaway_lottery: 'Giveaway / lottery scam',
  job_offer: 'Fake job / task scam',
  phishing: 'Phishing',
  bot_spam: 'Bot / spam account',
  other: 'Other suspicious activity',
};

export function bandOf(score) {
  if (score == null) return 'none';
  if (score <= 30) return 'low';
  if (score <= 60) return 'medium';
  if (score <= 80) return 'high';
  return 'critical';
}

export const formatNumber = (n) => (n == null ? '-' : Intl.NumberFormat('en', { notation: 'compact' }).format(n));

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
