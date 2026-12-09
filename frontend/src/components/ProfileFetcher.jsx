import { useState } from 'react';
import { Link2, LoaderCircle, ArrowRight, Info } from 'lucide-react';
import { fetchProfile, API_URL } from '../lib/api';
import { formatNumber } from '../lib/format';

export default function ProfileFetcher({ onUse }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [using, setUsing] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);

  // Not a <form>: this sits inside the Scan page's form, and nested forms make the browser reload the page
  const submit = async () => {
    if (!url.trim() || loading) return;
    setLoading(true);
    setError('');
    setProfile(null);
    try {
      setProfile(await fetchProfile(url.trim()));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const use = async () => {
    setUsing(true);
    try {
      await onUse(profile);
    } finally {
      setUsing(false);
    }
  };

  return (
    <div className="fetcher">
      <div className="url-input" role="search">
        <Link2 size={17} />
        <input
          type="text"
          inputMode="url"
          placeholder="https://instagram.com/username"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault(); // stop Enter from submitting the outer scan form
              submit();
            }
          }}
          aria-label="Profile URL"
        />
        <button type="button" className="btn btn--dark btn--sm" onClick={submit} disabled={loading || !url.trim()}>
          {loading ? <LoaderCircle size={15} className="spin" /> : 'Fetch'}
        </button>
      </div>
      <p className="hint">
        <Info size={13} /> Reads only the public link preview of the page. Some platforms hide details behind a login,
        then fill them in manually below.
      </p>
      {error && <p className="field-error">{error}</p>}

      {profile && (
        <div className="fetched">
          <div className="fetched__head">
            {profile.image ? (
              <img src={`${API_URL}/api/profile/image?url=${encodeURIComponent(profile.image)}`} alt="" />
            ) : (
              <div className="fetched__noimg">?</div>
            )}
            <div>
              <span className="chip">{profile.platform}</span>
              <h4>{profile.displayName || 'Unknown name'}</h4>
              {profile.username && <p className="mono">@{profile.username}</p>}
            </div>
          </div>
          <dl className="fetched__stats">
            <div>
              <dt>Followers</dt>
              <dd>{formatNumber(profile.followers)}</dd>
            </div>
            <div>
              <dt>Following</dt>
              <dd>{formatNumber(profile.following)}</dd>
            </div>
            <div>
              <dt>Posts</dt>
              <dd>{formatNumber(profile.posts)}</dd>
            </div>
          </dl>
          {profile.bio && <p className="fetched__bio">{profile.bio}</p>}
          <p className={`hint ${profile.partial ? 'hint--warn' : ''}`}>{profile.note}</p>
          <button type="button" className="btn btn--accent btn--block" onClick={use} disabled={using}>
            {using ? <LoaderCircle size={16} className="spin" /> : <ArrowRight size={16} />}
            Use this profile for the scan
          </button>
        </div>
      )}
    </div>
  );
}
