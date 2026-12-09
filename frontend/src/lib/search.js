/**
 * Opens Google Lens with the uploaded image in a new tab.
 * Posts the file the same way the "upload an image" button on lens.google.com does.
 * Must be called directly from a click handler, otherwise the popup is blocked.
 */
export function openGoogleLensWithFile(file) {
  const form = document.createElement('form');
  form.action = `https://lens.google.com/v3/upload?hl=en&st=${Date.now()}`;
  form.method = 'POST';
  form.enctype = 'multipart/form-data';
  form.target = '_blank';
  form.style.display = 'none';

  const input = document.createElement('input');
  input.type = 'file';
  input.name = 'encoded_image';
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  form.remove();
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
