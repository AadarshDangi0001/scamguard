import { useEffect, useState } from 'react';
import { ScanSearch, ArrowUpRight, Search, ClipboardCopy, LoaderCircle, Check } from 'lucide-react';
import { imageUrlSearches, nameSearches, copyImageToClipboard, toJpegIfNeeded } from '../lib/search';
import { uploadTempImage, isLocalApi } from '../lib/api';

/*
 How reverse search works:
 1. Image already has a public URL (fetched from a profile link)  -> open engines directly.
 2. Uploaded file + backend is online (Render)                    -> host it for 15 min, open engines by URL.
 3. Uploaded file + backend on localhost (Google can't reach it)  -> copy image, open Lens, user presses Ctrl/Cmd+V.
*/
export default function ReverseSearch({ file, imageUrl, username, displayName, compact = false }) {
  const [hostedUrl, setHostedUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setHostedUrl('');
    setCopied(false);
    setError('');
  }, [file, imageUrl]);

  const publicUrl = imageUrl || hostedUrl;
  const engines = publicUrl ? imageUrlSearches(publicUrl) : [];
  const names = nameSearches({ username, displayName });
  if (!file && !imageUrl && !names.length) return null;

  // Mode 2: open the tab immediately (avoids popup blocker), then point it at the search
  const searchHosted = async () => {
    const tab = window.open('about:blank', '_blank');
    setBusy(true);
    setError('');
    try {
      const { url } = await uploadTempImage(await toJpegIfNeeded(file));
      setHostedUrl(url);
      if (tab) tab.location.href = imageUrlSearches(url)[0].href;
    } catch (e) {
      tab?.close();
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  // Mode 3: clipboard
  const copyAndOpen = async () => {
    setError('');
    try {
      await copyImageToClipboard(file);
      setCopied(true);
      window.open('https://www.google.com/?olud', '_blank', 'noopener');
    } catch {
      setError('Your browser blocked copying. Right-click the photo and choose "Search image with Google" instead.');
    }
  };

  let primary = null;
  if (publicUrl) {
    primary = (
      <a className="btn btn--dark btn--block" href={engines[0].href} target="_blank" rel="noreferrer">
        <ScanSearch size={17} /> Search this image on Google Lens
        <ArrowUpRight size={15} className="push-right" />
      </a>
    );
  } else if (file && !isLocalApi) {
    primary = (
      <button type="button" className="btn btn--dark btn--block" onClick={searchHosted} disabled={busy}>
        {busy ? <LoaderCircle size={17} className="spin" /> : <ScanSearch size={17} />} Search this image on Google Lens
        <ArrowUpRight size={15} className="push-right" />
      </button>
    );
  } else if (file) {
    primary = (
      <>
        <button type="button" className="btn btn--dark btn--block" onClick={copyAndOpen}>
          {copied ? <Check size={17} /> : <ClipboardCopy size={17} />}
          {copied ? 'Copied! Paste it in Google Lens' : 'Copy image & open Google Lens'}
          <ArrowUpRight size={15} className="push-right" />
        </button>
        {copied && (
          <ol className="paste-steps">
            <li>In the Google tab, the Lens upload box opens</li>
            <li>
              Press <kbd>Ctrl</kbd> + <kbd>V</kbd> (Mac: <kbd>⌘</kbd> + <kbd>V</kbd>)
            </li>
          </ol>
        )}
      </>
    );
  }

  return (
    <section className={`panel reverse ${compact ? 'reverse--compact' : ''}`}>
      <div className="panel__head">
        <span className="eyebrow">Reverse search</span>
        <h3>Find where else this photo appears</h3>
        <p>Stolen photos usually show up on other people's accounts, stock sites or modelling pages.</p>
      </div>

      {primary}
      {error && <p className="field-error">{error}</p>}

      {(engines.length > 1 || names.length > 0) && (
        <div className="reverse__links">
          {engines.slice(1).map((e) => (
            <a key={e.name} href={e.href} target="_blank" rel="noreferrer" className="link-row">
              <ScanSearch size={15} /> {e.name} <ArrowUpRight size={14} />
            </a>
          ))}
          {names.map((e) => (
            <a key={e.name} href={e.href} target="_blank" rel="noreferrer" className="link-row">
              <Search size={15} /> {e.name} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
