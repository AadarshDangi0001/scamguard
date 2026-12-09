import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, MessageSquareText, ChevronDown } from 'lucide-react';
import { getHistory, removeFromHistory, clearHistory } from '../lib/history';
import { formatDate } from '../lib/format';
import ProfileResult from '../components/ProfileResult';
import MessageResult from '../components/MessageResult';

export default function History() {
  const [items, setItems] = useState(getHistory);
  const [openId, setOpenId] = useState(null);

  const remove = (id) => {
    removeFromHistory(id);
    setItems(getHistory());
  };

  const stats = {
    total: items.length,
    risky: items.filter((i) => i.score > 60).length,
    avg: items.length ? Math.round(items.reduce((s, i) => s + i.score, 0) / items.length) : 0,
  };

  return (
    <div className="page">
      <div className="container container--narrow">
        <header className="page__head page__head--split no-print">
          <div>
            <span className="eyebrow eyebrow--line">History</span>
            <h1>Your past scans</h1>
            <p className="muted">Saved only in this browser.</p>
          </div>
          {items.length > 0 && (
            <button
              className="btn btn--ghost"
              onClick={() => {
                if (confirm('Delete all saved scans?')) {
                  clearHistory();
                  setItems([]);
                }
              }}
            >
              <Trash2 size={16} /> Clear all
            </button>
          )}
        </header>

        {items.length > 0 && (
          <div className="stat-row no-print">
            <div>
              <span className="mono">{stats.total}</span>
              <p>Scans</p>
            </div>
            <div>
              <span className="mono">{stats.risky}</span>
              <p>Flagged as likely fake</p>
            </div>
            <div>
              <span className="mono">{stats.avg}%</span>
              <p>Average risk</p>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="empty empty--page">
            <h3>No scans yet</h3>
            <p>Results are saved here automatically after each scan.</p>
            <Link to="/scan" className="btn btn--dark">
              Scan a profile
            </Link>
          </div>
        ) : (
          <ul className="history">
            {items.map((item) => {
              const open = openId === item.id;
              return (
                <li key={item.id} className={open ? 'is-open' : ''}>
                  <div className="history__row no-print">
                    <button className="history__main" onClick={() => setOpenId(open ? null : item.id)} aria-expanded={open}>
                      {item.thumb ? (
                        <img src={item.thumb} alt="" />
                      ) : (
                        <span className="history__icon">
                          <MessageSquareText size={18} />
                        </span>
                      )}
                      <div className="history__text">
                        <strong>{item.title}</strong>
                        <span>
                          {item.type === 'message' ? 'Message' : 'Profile'} · {formatDate(item.createdAt)}
                        </span>
                      </div>
                      <span className={`score-pill band-${item.band}`}>
                        <b className="mono">{item.score}%</b> {item.verdict}
                      </span>
                      <ChevronDown size={18} className="history__chev" />
                    </button>
                    <button className="icon-btn" onClick={() => remove(item.id)} aria-label="Delete scan">
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {open && (
                    <div className="history__detail">
                      {item.type === 'message' ? (
                        <MessageResult result={item.result} />
                      ) : (
                        <ProfileResult result={item.result} imageUrl={item.imageUrl} preview={item.thumb} />
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
