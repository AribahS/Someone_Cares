const LETTERS_KEY = 'someone-cares-kept-letters-v1';
const POSTCARDS_KEY = 'someone-cares-kept-postcards-v1';
const PINNED_KEY = 'someone-cares-pinned-letters-v1';
export const MAX_PINNED_LETTERS = 5;

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getKeptLetters() {
  const parsed = safeGet(LETTERS_KEY, []);
  return Array.isArray(parsed) ? parsed.sort((a, b) => Date.parse(b.created) - Date.parse(a.created)) : [];
}

export function keepLetter(payload, encodedLink) {
  const letters = getKeptLetters();
  const existing = letters.find((letter) => letter.encodedLink === encodedLink);
  if (existing) return existing;
  const record = { ...payload, encodedLink, keptAt: new Date().toISOString() };
  safeSet(LETTERS_KEY, [record, ...letters]);
  return record;
}

export function getKeptLetter(encodedLink) {
  return getKeptLetters().find((letter) => letter.encodedLink === encodedLink) || null;
}

export function deleteKeptLetter(encodedLink) {
  const next = getKeptLetters().filter((letter) => letter.encodedLink !== encodedLink);
  safeSet(LETTERS_KEY, next);
  const pins = getPinnedIds().filter((id) => id !== encodedLink);
  safeSet(PINNED_KEY, pins);
  return next;
}

export function getPinnedIds() {
  const parsed = safeGet(PINNED_KEY, []);
  return Array.isArray(parsed) ? parsed.slice(0, MAX_PINNED_LETTERS) : [];
}

export function togglePinLetter(encodedLink) {
  const current = getPinnedIds();
  if (current.includes(encodedLink)) {
    const next = current.filter((id) => id !== encodedLink);
    safeSet(PINNED_KEY, next);
    return { pinnedIds: next, limitReached: false };
  }
  if (current.length >= MAX_PINNED_LETTERS) {
    return { pinnedIds: current, limitReached: true };
  }
  const next = [encodedLink, ...current];
  safeSet(PINNED_KEY, next);
  return { pinnedIds: next, limitReached: false };
}

export function getKeptPostcards() {
  const parsed = safeGet(POSTCARDS_KEY, []);
  return Array.isArray(parsed) ? parsed.sort((a, b) => Date.parse(b.created) - Date.parse(a.created)) : [];
}

export function keepPostcard(payload, encodedLink) {
  const postcards = getKeptPostcards();
  const existing = postcards.find((card) => card.encodedLink === encodedLink);
  if (existing) return existing;
  const record = { ...payload, kind: 'postcard', encodedLink, keptAt: new Date().toISOString() };
  safeSet(POSTCARDS_KEY, [record, ...postcards]);
  return record;
}

export function getKeptPostcard(encodedLink) {
  return getKeptPostcards().find((card) => card.encodedLink === encodedLink) || null;
}

export function deleteKeptPostcard(encodedLink) {
  const next = getKeptPostcards().filter((card) => card.encodedLink !== encodedLink);
  safeSet(POSTCARDS_KEY, next);
  return next;
}

export function getKeptItem(encodedLink) {
  return getKeptLetter(encodedLink) || getKeptPostcard(encodedLink) || null;
}
