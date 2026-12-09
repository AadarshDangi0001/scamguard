import { useEffect, useRef, useState } from 'react';
import { ImageUp, Link2, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react';
import Dropzone from '../components/Dropzone';
import ProfileFetcher from '../components/ProfileFetcher';
import DetailsForm, { EMPTY_DETAILS } from '../components/DetailsForm';
import ReverseSearch from '../components/ReverseSearch';
import LoadingSteps from '../components/LoadingSteps';
import ProfileResult from '../components/ProfileResult';
import { analyzeProfile, fetchImageAsFile } from '../lib/api';
import { prepareForUpload, makeThumbnail } from '../lib/image';
import { saveToHistory } from '../lib/history';

const STEPS = ['Reading file metadata', 'Scoring account signals', 'Inspecting the photo with Gemini', 'Writing your report'];

export default function Scan() {
  const [mode, setMode] = useState('upload');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  const showResultArea = () =>
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );

  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const chooseFile = (f) => {
    setFile(f);
    setImageUrl('');
    setResult(null);
  };

  const useFetched = async (p) => {
    setDetails((d) => ({
      ...d,
      platform: p.platform !== 'Website' ? p.platform : d.platform,
      username: p.username || d.username,
      displayName: p.displayName || d.displayName,
      followers: p.followers ?? d.followers,
      following: p.following ?? d.following,
      posts: p.posts ?? d.posts,
      bio: p.bio || d.bio,
    }));
    setDetailsOpen(true);
    setResult(null);
    if (p.image) {
      try {
        setFile(await fetchImageAsFile(p.image));
        setImageUrl(p.image);
      } catch (e) {
        setError(`${e.message}. You can upload it manually.`);
      }
    }
    setMode('upload');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setResult(null);
    showResultArea();
    try {
      const fd = new FormData();
      if (file) {
        const prepared = await prepareForUpload(file);
        fd.append('image', prepared.file);
        fd.append('compressed', String(prepared.compressed));
      }
      Object.entries(details).forEach(([k, v]) => v !== '' && fd.append(k, String(v)));
      const res = await analyzeProfile(fd);
      setResult(res);
      saveToHistory({
        type: 'profile',
        createdAt: res.createdAt,
        score: res.score,
        band: res.band,
        verdict: res.verdict,
        title: details.username ? `@${details.username.replace(/^@/, '')}` : details.displayName || 'Uploaded photo',
        thumb: file ? await makeThumbnail(file) : null,
        imageUrl: imageUrl || null,
        result: res,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setImageUrl('');
    setDetails(EMPTY_DETAILS);
    setResult(null);
    setError('');
  };

  const canSubmit = file || Object.entries(details).some(([k, v]) => k !== 'isVerified' && v !== '');

  return (
    <div className="page">
      <div className="container">
        <header className="page__head no-print">
          <span className="eyebrow eyebrow--line">Profile scan</span>
          <h1>
            Check a profile <em>before</em> you trust it.
          </h1>
        </header>

        <div className="workspace">
          <form className="workspace__form no-print" onSubmit={submit}>
            <div className="tabs" role="tablist">
              <button type="button" role="tab" aria-selected={mode === 'upload'} className={mode === 'upload' ? 'is-active' : ''} onClick={() => setMode('upload')}>
                <ImageUp size={16} /> Upload photo
              </button>
              <button type="button" role="tab" aria-selected={mode === 'url'} className={mode === 'url' ? 'is-active' : ''} onClick={() => setMode('url')}>
                <Link2 size={16} /> From profile link
              </button>
            </div>

            {mode === 'upload' ? (
              <Dropzone file={file} previewUrl={preview} onFile={chooseFile} onClear={() => chooseFile(null)} />
            ) : (
              <ProfileFetcher onUse={useFetched} />
            )}

            {file && !result && (
              <ReverseSearch compact file={file} imageUrl={imageUrl} username={details.username} displayName={details.displayName} />
            )}

            <DetailsForm details={details} onChange={setDetails} open={detailsOpen} onToggle={() => setDetailsOpen((o) => !o)} />

            {error && <div className="alert">{error}</div>}

            <div className="form-actions">
              <button className="btn btn--dark btn--lg btn--block" disabled={!canSubmit || loading}>
                {loading ? 'Analysing…' : 'Analyse risk'} {!loading && <ArrowRight size={18} />}
              </button>
              {(file || result) && (
                <button type="button" className="btn btn--ghost btn--lg" onClick={reset} aria-label="Start over">
                  <RotateCcw size={17} />
                </button>
              )}
            </div>
            <p className="hint center">Your photo is sent to the server only for this analysis and is not saved.</p>
          </form>

          <div className="workspace__result" ref={resultRef}>
            {loading ? (
              <LoadingSteps steps={STEPS} preview={preview} />
            ) : result ? (
              <ProfileResult result={result} file={file} imageUrl={imageUrl} preview={preview} />
            ) : (
              <div className="empty">
                <div className="empty__art">
                  <ShieldCheck size={30} strokeWidth={1.4} />
                </div>
                <h3>Your report will appear here</h3>
                <p>Add a profile photo, a profile link or a few details, then press Analyse risk.</p>
                <ul className="empty__list">
                  <li>Risk percentage with a clear verdict</li>
                  <li>Each red flag explained in plain words</li>
                  <li>Photo, metadata and account signal breakdown</li>
                  <li>One-click reverse image search</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
