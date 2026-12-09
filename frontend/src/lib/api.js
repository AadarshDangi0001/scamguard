export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error(`Cannot reach the server at ${API_URL}. Is the backend running?`);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export const getHealth = () => request('/api/health');

export const analyzeProfile = (formData) => request('/api/analyze/profile', { method: 'POST', body: formData });

export const analyzeMessage = (payload) =>
  request('/api/analyze/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const fetchProfile = (url) => request(`/api/profile/fetch?url=${encodeURIComponent(url)}`);

export async function fetchImageAsFile(url) {
  const res = await fetch(`${API_URL}/api/profile/image?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error('Could not download the profile photo');
  const blob = await res.blob();
  const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
  return new File([blob], `profile-photo.${ext}`, { type: blob.type });
}

export const isLocalApi = /localhost|127\.0\.0\.1/.test(API_URL);

/** Hosts the image on our backend for 15 minutes so search engines can open it by URL */
export async function uploadTempImage(file) {
  const fd = new FormData();
  fd.append('image', file);
  return request('/api/temp-image', { method: 'POST', body: fd });
}
