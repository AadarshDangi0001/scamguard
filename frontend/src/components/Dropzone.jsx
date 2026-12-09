import { useEffect, useRef, useState } from 'react';
import { ImageUp, X, ClipboardPaste } from 'lucide-react';

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export default function Dropzone({ file, previewUrl, onFile, onClear }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');

  const take = (f) => {
    if (!f) return;
    if (!ACCEPT.includes(f.type)) return setError('Use a JPG, PNG, WEBP or HEIC image');
    if (f.size > 15 * 1024 * 1024) return setError('Image is larger than 15 MB');
    setError('');
    onFile(f);
  };

  // Ctrl/Cmd + V to paste a screenshot
  useEffect(() => {
    const onPaste = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
      if (item) take(item.getAsFile());
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  if (file && previewUrl) {
    return (
      <div className="drop drop--filled">
        <img src={previewUrl} alt="Selected profile" />
        <div className="drop__meta">
          <strong title={file.name}>{file.name}</strong>
          <span>
            {(file.size / 1024).toFixed(0)} KB · {file.type.replace('image/', '').toUpperCase()}
          </span>
        </div>
        <button type="button" className="icon-btn" onClick={onClear} aria-label="Remove image">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`drop ${drag ? 'is-drag' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        take(e.dataTransfer.files?.[0]);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept={ACCEPT.join(',')} hidden onChange={(e) => take(e.target.files?.[0])} />
      <div className="drop__icon">
        <ImageUp size={22} strokeWidth={1.6} />
      </div>
      <p className="drop__title">Drop the profile photo here</p>
      <p className="drop__hint">
        or <u>browse files</u> · JPG, PNG, WEBP, HEIC
      </p>
      <p className="drop__paste">
        <ClipboardPaste size={13} /> You can also paste a screenshot with Ctrl / Cmd + V
      </p>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
