// Shared favorites API.
// Storage: localStorage['cocktail-favorites-v1'] → JSON-encoded string[] of drink ids.
// Change propagation:
//   cross-tab: native `storage` event on window (browser-dispatched on localStorage writes from other tabs).
//   same-tab:  CustomEvent('favorites-change', { detail: { favorites } }) dispatched on window after every write.
//
// Design notes:
//   - We do NOT debounce or coalesce writes; favorite toggles are rare (user-driven clicks).
//   - We do NOT sort or dedupe; toggle is idempotent by design. If storage somehow contains duplicates,
//     a subsequent toggle will only remove the first occurrence — acceptable for this small API.
//   - We intentionally slice() the array in _read() and in _broadcast() so subscribers cannot
//     mutate our internal state.

export const STORAGE_KEY = 'cocktail-favorites-v1';
const EVENT_NAME = 'favorites-change';

function _read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice() : [];
  } catch (_) {
    return [];
  }
}

function _write(arr) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  } catch (_) {
    // storage quota exceeded or disabled — fail silently; favorites become ephemeral.
  }
  _broadcast(arr);
}

function _broadcast(arr) {
  try {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { favorites: arr.slice() } }));
  } catch (_) {}
}

export function getFavorites() {
  return _read();
}

export function isFavorite(id) {
  return _read().includes(id);
}

export function toggleFavorite(id) {
  const list = _read();
  const idx = list.indexOf(id);
  let nowFavorite;
  if (idx === -1) {
    list.push(id);
    nowFavorite = true;
  } else {
    list.splice(idx, 1);
    nowFavorite = false;
  }
  _write(list);
  return nowFavorite;
}

export function clearFavorites() {
  _write([]);
}

export function onChange(cb) {
  // Same-tab: our CustomEvent.
  const inPageHandler = (e) => {
    const favs = (e && e.detail && Array.isArray(e.detail.favorites)) ? e.detail.favorites : _read();
    try { cb(favs); } catch (_) {}
  };
  // Cross-tab: browser-dispatched storage event.
  const storageHandler = (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return; // null fires on clear()
    try { cb(_read()); } catch (_) {}
  };
  window.addEventListener(EVENT_NAME, inPageHandler);
  window.addEventListener('storage', storageHandler);
  return function unsubscribe() {
    window.removeEventListener(EVENT_NAME, inPageHandler);
    window.removeEventListener('storage', storageHandler);
  };
}
