import { ScanSearch, ArrowUpRight, Search } from 'lucide-react';
import { openGoogleLensWithFile, imageUrlSearches, nameSearches } from '../lib/search';

export default function ReverseSearch({ file, imageUrl, username, displayName, compact = false }) {
  const urlEngines = imageUrl ? imageUrlSearches(imageUrl) : [];
  const names = nameSearches({ username, displayName });
  if (!file && !imageUrl && !names.length) return null;

  return (
    <section className={`panel reverse ${compact ? 'reverse--compact' : ''}`}>
      <div className="panel__head">
        <span className="eyebrow">Reverse search</span>
        <h3>Find where else this photo appears</h3>
        <p>Stolen photos usually show up on other people's accounts, stock sites or modelling pages.</p>
      </div>

      {file ? (
        <button type="button" className="btn btn--dark btn--block" onClick={() => openGoogleLensWithFile(file)}>
          <ScanSearch size={17} /> Search this image on Google Lens
          <ArrowUpRight size={15} className="push-right" />
        </button>
      ) : (
        imageUrl && (
          <a className="btn btn--dark btn--block" href={urlEngines[0].href} target="_blank" rel="noreferrer">
            <ScanSearch size={17} /> Search this image on Google Lens
            <ArrowUpRight size={15} className="push-right" />
          </a>
        )
      )}

      {(urlEngines.length > 1 || names.length > 0) && (
        <div className="reverse__links">
          {urlEngines.slice(1).map((e) => (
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
