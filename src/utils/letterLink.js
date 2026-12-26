import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';

export const MAX_LETTER_WORDS = 500;
export const MAX_POSTCARD_WORDS = 20;
export const MAX_LABEL_CHARS = 40;
export const MAX_PEBBLE_WORD_CHARS = 12;
export const MAX_PEBBLE_NOTE_CHARS = 60;
export const MAX_STICKERS = 3;

const PAPERS = new Set(['cream', 'white', 'blush', 'blue']);
const ENVELOPES = new Set(['rose', 'blue', 'cream', 'navy']);
const WAXES = new Set(['gold', 'rose', 'sky', 'blue', 'violet']);
export const WAX_SHAPES = new Set(['heart', 'snowflake', 'moon', 'sun']);

export const STICKER_IDS = ['ht', 'sf', 'sc', 'mn', 'su', 'pb', 'st', 'pw'];
export const STICKER_SPOTS = ['tl', 'tc', 'tr', 'bl', 'bc', 'br'];
const STICKER_ID_SET = new Set(STICKER_IDS);
const STICKER_SPOT_SET = new Set(STICKER_SPOTS);

export const PEBBLE_COLORS = [
  { id: 'sky', label: 'Glacier blue', fill: '#c8e1f7', edge: '#98bddf', highlight: '#eef6fd', ink: '#142b47' },
  { id: 'rose', label: 'Soft rose', fill: '#f4cddb', edge: '#d39bb0', highlight: '#fdf0f4', ink: '#4a1b30' },
  { id: 'lavender', label: 'Lavender', fill: '#dcd6f6', edge: '#b2a8db', highlight: '#f3f1fe', ink: '#282052' },
  { id: 'sage', label: 'Seafoam sage', fill: '#cce7da', edge: '#95bfa9', highlight: '#eef9f3', ink: '#133a27' },
  { id: 'butter', label: 'Warm butter', fill: '#fbe7b2', edge: '#d8bc73', highlight: '#fff9e1', ink: '#493506' },
  { id: 'sand', label: 'Warm stone', fill: '#ead8c7', edge: '#c2a78e', highlight: '#fbf3ec', ink: '#3b2817' },
];
const PEBBLE_COLOR_SET = new Set(PEBBLE_COLORS.map((c) => c.id));

export const POSTCARD_ARTS = [
  { id: 'heart', label: 'With a heart' },
  { id: 'snowflake', label: 'With a snowflake' },
  { id: 'scarf', label: 'In a scarf' },
  { id: 'asleep', label: 'Fast asleep' },
  { id: 'waving', label: 'Waving hello' },
  { id: 'pebble', label: 'Holding a pebble' },
];
const POSTCARD_ART_SET = new Set(POSTCARD_ARTS.map((a) => a.id));

export function countWords(text = '') {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}

export function charCount(text = '') {
  return Array.from(String(text || '')).length;
}

export function limitChars(text = '', max = 40) {
  return Array.from(String(text || '')).slice(0, max).join('');
}

export function capWords(value = '', maxWords = MAX_LETTER_WORDS) {
  const matches = [...String(value).matchAll(/\S+/gu)];
  if (matches.length <= maxWords) return String(value);
  return String(value).slice(0, matches[maxWords].index).trimEnd();
}

export function hashString(input = '') {
  let hash = 2166136261;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function encodePayload(payload) {
  const bytes = deflateSync(strToU8(JSON.stringify(payload)), { level: 9 });
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export const encodeLetter = encodePayload;

function normalizeStickers(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw) || raw.length > MAX_STICKERS) return null;
  const seenSpots = new Set();
  const result = [];
  for (const entry of raw) {
    const id = Array.isArray(entry) ? entry[0] : entry?.i;
    const spot = Array.isArray(entry) ? entry[1] : entry?.s;
    if (!STICKER_ID_SET.has(id) || !STICKER_SPOT_SET.has(spot) || seenSpots.has(spot)) {
      return null;
    }
    seenSpots.add(spot);
    result.push([id, spot]);
  }
  return result;
}

export function decodePayload(fragment) {
  try {
    const encoded = String(fragment || '').replace(/^#/, '');
    if (!encoded || !/^[\w-]+$/.test(encoded)) return null;
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - encoded.length % 4) % 4);
    const binary = atob(base64);
    const compressed = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const data = JSON.parse(strFromU8(inflateSync(compressed)));
    if (!data || typeof data !== 'object') return null;

    // Legacy v1 link support
    if (data.version === 1) {
      if (typeof data.body !== 'string' || typeof data.to !== 'string' || typeof data.from !== 'string') return null;
      if (typeof data.occasion !== 'string' || typeof data.created !== 'string') return null;
      if (!PAPERS.has(data.paper) || !ENVELOPES.has(data.envelope) || !WAXES.has(data.wax)) return null;
      if (countWords(data.body) > MAX_LETTER_WORDS) return null;
      return {
        ...data,
        v: 1,
        kind: 'letter',
        waxShape: 'heart',
        stickers: [],
      };
    }

    // Version 2 payloads
    if (data.v !== 2) return null;
    if (typeof data.from !== 'string' || typeof data.to !== 'string' || typeof data.created !== 'string') return null;

    if (data.kind === 'letter') {
      if (typeof data.body !== 'string' || !data.body.trim()) return null;
      if (countWords(data.body) > MAX_LETTER_WORDS) return null;
      if (!PAPERS.has(data.paper) || !ENVELOPES.has(data.envelope) || !WAXES.has(data.wax)) return null;
      const waxShape = data.waxShape || 'heart';
      if (!WAX_SHAPES.has(waxShape)) return null;
      const label = typeof data.label === 'string' ? limitChars(data.label.trim(), MAX_LABEL_CHARS) : '';
      const occasion = typeof data.occasion === 'string' ? data.occasion : (label || 'Just because');
      const stickers = normalizeStickers(data.stickers ?? data.st);
      if (!stickers) return null;
      return {
        v: 2,
        kind: 'letter',
        from: data.from,
        to: data.to,
        occasion,
        label,
        paper: data.paper,
        envelope: data.envelope,
        wax: data.wax,
        waxShape,
        stickers,
        body: data.body,
        created: data.created,
      };
    }

    if (data.kind === 'pebble') {
      if (!PEBBLE_COLOR_SET.has(data.color)) return null;
      if (typeof data.word !== 'string') return null;
      const word = data.word.trim();
      if (!word || charCount(word) > MAX_PEBBLE_WORD_CHARS) return null;
      const note = typeof data.note === 'string' ? data.note.trim() : '';
      if (charCount(note) > MAX_PEBBLE_NOTE_CHARS) return null;
      return {
        v: 2,
        kind: 'pebble',
        from: data.from,
        to: data.to,
        color: data.color,
        word,
        note,
        created: data.created,
      };
    }

    if (data.kind === 'postcard') {
      if (!POSTCARD_ART_SET.has(data.art)) return null;
      if (typeof data.body !== 'string' || !data.body.trim()) return null;
      if (countWords(data.body) > MAX_POSTCARD_WORDS) return null;
      const signoff = typeof data.signoff === 'string' ? limitChars(data.signoff.trim(), 48) : '';
      return {
        v: 2,
        kind: 'postcard',
        from: data.from,
        to: data.to,
        art: data.art,
        body: data.body,
        signoff,
        created: data.created,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export const decodeLetter = decodePayload;

export function createLetterPayload({
  to,
  from,
  occasion,
  label = '',
  paper,
  envelope,
  wax,
  waxShape = 'heart',
  stickers = [],
  body,
}) {
  const cleanLabel = limitChars(String(label || '').trim(), MAX_LABEL_CHARS);
  const payload = {
    v: 2,
    kind: 'letter',
    to,
    from,
    occasion,
    paper,
    envelope,
    wax,
    waxShape,
    body,
    created: new Date().toISOString(),
  };
  if (cleanLabel) payload.label = cleanLabel;
  if (stickers?.length) payload.st = stickers;
  return payload;
}

export function createPebblePayload({ to, from, color, word, note = '' }) {
  const payload = {
    v: 2,
    kind: 'pebble',
    to,
    from,
    color,
    word: limitChars(String(word || '').trim(), MAX_PEBBLE_WORD_CHARS),
    created: new Date().toISOString(),
  };
  const cleanNote = limitChars(String(note || '').trim(), MAX_PEBBLE_NOTE_CHARS);
  if (cleanNote) payload.note = cleanNote;
  return payload;
}

export function createPostcardPayload({ to, from, art, body, signoff = '' }) {
  const payload = {
    v: 2,
    kind: 'postcard',
    to,
    from,
    art,
    body: capWords(String(body || '').trim(), MAX_POSTCARD_WORDS),
    created: new Date().toISOString(),
  };
  const cleanSignoff = limitChars(String(signoff || '').trim(), 48);
  if (cleanSignoff) payload.signoff = cleanSignoff;
  return payload;
}

export function getShareUrl(payload) {
  return `${window.location.origin}/open#${encodePayload(payload)}`;
}

export const getLetterUrl = getShareUrl;

export function letterPaperColor(paper) {
  return ({ cream: '#fff9ec', white: '#ffffff', blush: '#f6e0e8', blue: '#eaf4fb' })[paper] || '#fff9ec';
}

export function envelopeColor(envelope) {
  return ({ rose: '#d987aa', blue: '#b9d9ed', cream: '#f2e4c8', navy: '#243b5c' })[envelope] || '#b9d9ed';
}

export function waxColor(wax) {
  return ({ gold: '#e7b452', rose: '#c95c84', sky: '#70aee8', blue: '#5988bd', violet: '#8e7bd1' })[wax] || '#e7b452';
}

export function getPebblePalette(colorId) {
  return PEBBLE_COLORS.find((c) => c.id === colorId) || PEBBLE_COLORS[0];
}
