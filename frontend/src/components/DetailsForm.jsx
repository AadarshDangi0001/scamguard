import { ChevronDown } from 'lucide-react';

export const EMPTY_DETAILS = {
  platform: '',
  username: '',
  displayName: '',
  followers: '',
  following: '',
  posts: '',
  accountAgeMonths: '',
  isVerified: false,
  bio: '',
  caption: '',
  notes: '',
};

const PLATFORMS = ['Instagram', 'Facebook', 'X (Twitter)', 'LinkedIn', 'Threads', 'TikTok', 'Telegram', 'WhatsApp', 'Dating app', 'Other'];

export default function DetailsForm({ details, onChange, open, onToggle }) {
  const set = (key) => (e) => onChange({ ...details, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const filled = Object.entries(details).filter(([k, v]) => k !== 'isVerified' && v !== '').length;

  return (
    <div className={`details ${open ? 'is-open' : ''}`}>
      <button type="button" className="details__toggle" onClick={onToggle} aria-expanded={open}>
        <div>
          <strong>Profile details</strong>
          <span>Optional · more details give a more accurate score</span>
        </div>
        {filled > 0 && <span className="chip chip--accent">{filled} added</span>}
        <ChevronDown size={18} className="details__chev" />
      </button>

      {open && (
        <div className="details__body">
          <div className="grid-2">
            <label className="field">
              <span>Platform</span>
              <select value={details.platform} onChange={set('platform')}>
                <option value="">Select</option>
                {PLATFORMS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Username</span>
              <input placeholder="@username" value={details.username} onChange={set('username')} />
            </label>
            <label className="field field--full">
              <span>Display name</span>
              <input placeholder="Name shown on profile" value={details.displayName} onChange={set('displayName')} />
            </label>
          </div>

          <div className="grid-3">
            <label className="field">
              <span>Followers</span>
              <input type="number" min="0" inputMode="numeric" placeholder="0" value={details.followers} onChange={set('followers')} />
            </label>
            <label className="field">
              <span>Following</span>
              <input type="number" min="0" inputMode="numeric" placeholder="0" value={details.following} onChange={set('following')} />
            </label>
            <label className="field">
              <span>Posts</span>
              <input type="number" min="0" inputMode="numeric" placeholder="0" value={details.posts} onChange={set('posts')} />
            </label>
          </div>

          <div className="grid-2 grid-2--center">
            <label className="field">
              <span>Account age (months)</span>
              <input type="number" min="0" inputMode="numeric" placeholder="e.g. 2" value={details.accountAgeMonths} onChange={set('accountAgeMonths')} />
            </label>
            <label className="check">
              <input type="checkbox" checked={details.isVerified} onChange={set('isVerified')} />
              <span>Has a verified badge</span>
            </label>
          </div>

          <label className="field">
            <span>Bio</span>
            <textarea rows={3} placeholder="Copy the profile bio here" value={details.bio} onChange={set('bio')} maxLength={1500} />
          </label>
          <label className="field">
            <span>Recent caption or post text</span>
            <textarea rows={2} placeholder="Text from one of their posts" value={details.caption} onChange={set('caption')} maxLength={1500} />
          </label>
          <label className="field">
            <span>How did they contact you?</span>
            <textarea
              rows={2}
              placeholder="e.g. Sent a friend request, then asked to move to WhatsApp for an investment plan"
              value={details.notes}
              onChange={set('notes')}
              maxLength={1000}
            />
          </label>
        </div>
      )}
    </div>
  );
}
