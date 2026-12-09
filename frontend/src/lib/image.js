const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel serverless body limit is ~4.5 MB

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image'));
    };
    img.src = url;
  });
}

/** Keeps the original file (with metadata) when small enough, otherwise re-encodes it. */
export async function prepareForUpload(file) {
  if (file.size <= MAX_UPLOAD) return { file, compressed: false };
  const { img, url } = await loadImage(file);
  const scale = Math.min(1, 2000 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.88));
  return { file: new File([blob], 'profile.jpg', { type: 'image/jpeg' }), compressed: true };
}

/** Small square thumbnail stored with the scan history */
export async function makeThumbnail(file, size = 120) {
  try {
    const { img, url } = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const s = Math.min(img.width, img.height);
    canvas.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    URL.revokeObjectURL(url);
    return canvas.toDataURL('image/jpeg', 0.7);
  } catch {
    return null;
  }
}
