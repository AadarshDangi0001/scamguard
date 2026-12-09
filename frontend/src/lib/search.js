/**
 * Copies an image to the clipboard as PNG (the format every browser accepts).
 * The blob is passed as a Promise so Safari keeps the click "user activation".
 */
export async function copyImageToClipboard(file) {
  const toPng = async () => {
    if (file.type === 'image/png') return file;
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    return new Promise((r) => canvas.toBlob(r, 'image/png'));
  };
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng() })]);
}

/** Converts HEIC etc. to JPEG so every search engine can read it */
export async function toJpegIfNeeded(file) {
  if (['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

/** Engines that accept a public image URL */
export function imageUrlSearches(imageUrl) {
  const u = encodeURIComponent(imageUrl);
  return [
    { name: 'Google Lens', href: `https://lens.google.com/uploadbyurl?url=${u}` },
    { name: 'Bing Visual Search', href: `https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:${u}` },
    { name: 'Yandex Images', href: `https://yandex.com/images/search?rpt=imageview&url=${u}` },
    { name: 'TinEye', href: `https://tineye.com/search?url=${u}` },
  ];
}

export function nameSearches({ username, displayName }) {
  const q = [displayName, username && `@${username.replace(/^@/, '')}`].filter(Boolean).join(' ');
  if (!q) return [];
  const e = encodeURIComponent;
  return [
    { name: 'Search name on Google', href: `https://www.google.com/search?q=${e(`"${q}"`)}` },
    { name: 'Search "name + scam"', href: `https://www.google.com/search?q=${e(`"${q}" scam OR fraud OR fake`)}` },
    username && { name: 'Username on other sites', href: `https://www.google.com/search?q=${e(`"${username.replace(/^@/, '')}"`)}` },
  ].filter(Boolean);
}

export const REPORT_LINKS = {
  Instagram: 'https://help.instagram.com/',
  Facebook: 'https://www.facebook.com/help/',
  'X (Twitter)': 'https://help.x.com/',
  LinkedIn: 'https://www.linkedin.com/help/linkedin',
  Threads: 'https://help.instagram.com/',
  TikTok: 'https://support.tiktok.com/',
  Telegram: 'https://telegram.org/faq',
  WhatsApp: 'https://faq.whatsapp.com/',
};
