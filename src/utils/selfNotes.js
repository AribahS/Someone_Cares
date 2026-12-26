import { capWords } from './letterLink';

const NOTES_KEY = 'someone-cares-self-notes-v1';
const DELIVERY_KEY = 'someone-cares-self-note-delivery-v1';

export const MAX_SELF_NOTE_WORDS = 300;

function todayLocalKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getSelfNotes() {
  const parsed = safeRead(NOTES_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item) => item && item.type === 'self' && typeof item.body === 'string')
    .sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
}

export function saveSelfNote(body) {
  const clean = capWords(String(body || '').trim(), MAX_SELF_NOTE_WORDS);
  if (!clean) return null;
  const record = {
    id: `self_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'self',
    body: clean,
    created: new Date().toISOString(),
  };
  safeWrite(NOTES_KEY, [record, ...getSelfNotes()]);
  return record;
}

export function deleteSelfNote(id) {
  const next = getSelfNotes().filter((item) => item.id !== id);
  safeWrite(NOTES_KEY, next);
  return next;
}

/**
 * Picks at most one past-self note per day without repeating until all have been shown.
 * Never records or stores any feeling.
 */
export function getNextSelfNoteForToday() {
  const notes = getSelfNotes();
  if (notes.length === 0) return null;

  const state = safeRead(DELIVERY_KEY, { lastShownDate: '', shownIds: [] });
  const today = todayLocalKey();
  if (state?.lastShownDate === today) return null;

  const shownIds = Array.isArray(state?.shownIds) ? state.shownIds : [];
  const unseen = notes.filter((note) => !shownIds.includes(note.id));
  const pool = unseen.length > 0 ? unseen : notes;
  return pool[0];
}

export function markSelfNoteShown(id) {
  if (!id) return;
  const notes = getSelfNotes();
  const state = safeRead(DELIVERY_KEY, { lastShownDate: '', shownIds: [] });
  const today = todayLocalKey();
  const existingShown = Array.isArray(state?.shownIds)
    ? state.shownIds.filter((shownId) => notes.some((n) => n.id === shownId))
    : [];

  const allShownBefore = notes.length > 0 && notes.every((n) => existingShown.includes(n.id));
  const nextShown = allShownBefore
    ? [id]
    : existingShown.includes(id)
      ? existingShown
      : [...existingShown, id];

  safeWrite(DELIVERY_KEY, {
    lastShownDate: today,
    shownIds: nextShown,
  });
}
