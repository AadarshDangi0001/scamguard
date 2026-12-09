const KEY = 'scamguard:history';
const LIMIT = 30;

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveToHistory(entry) {
  const item = { id: crypto.randomUUID(), ...entry };
  const list = [item, ...getHistory()].slice(0, LIMIT);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage full: drop thumbnails and retry
    localStorage.setItem(KEY, JSON.stringify(list.map((i) => ({ ...i, thumb: null })).slice(0, 15)));
  }
  return item;
}

export function removeFromHistory(id) {
  localStorage.setItem(KEY, JSON.stringify(getHistory().filter((i) => i.id !== id)));
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}
