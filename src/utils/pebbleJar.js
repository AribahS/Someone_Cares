import { hashString } from './letterLink';

const COUNT_KEY = 'someone-cares-pebbles';
const GIFTS_KEY = 'someone-cares-kept-pebbles-v1';
const GRATITUDE_KEY = 'someone-cares-gratitude-pebbles-v1';
const GOOD_MEMORY_KEY = 'someone-cares-good-memories-v1';
const REWARDED_LINKS_KEY = 'someone-cares-rewarded-link-hashes-v1';
const COMFORT_DAYS_KEY = 'someone-cares-comfort-pebble-days-v1';
const BREATH_DAYS_KEY = 'someone-cares-breath-pebble-days-v1';

export const MAX_GRATITUDE_CHARS = 80;
export const MAX_GOOD_MEMORY_CHARS = 100;

function todayLocalKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getEarnedPebbleCount() {
  try {
    return Number(localStorage.getItem(COUNT_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

export function addPebble() {
  const count = getEarnedPebbleCount() + 1;
  try {
    localStorage.setItem(COUNT_KEY, String(count));
  } catch {
    // Ignore storage errors
  }
  return count;
}

function localDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function rewardReceivedLink(encodedLink) {
  if (!encodedLink) return false;
  const hashes = safeReadJson(REWARDED_LINKS_KEY, []);
  const hash = hashString(encodedLink);
  if (Array.isArray(hashes) && hashes.includes(hash)) return false;
  safeWriteJson(REWARDED_LINKS_KEY, [...(Array.isArray(hashes) ? hashes : []), hash]);
  addPebble();
  return true;
}

export function addDailyPebble(kind) {
  const key = kind === 'breathing' ? BREATH_DAYS_KEY : COMFORT_DAYS_KEY;
  const dates = safeReadJson(key, []);
  const today = localDateKey();
  if (Array.isArray(dates) && dates.includes(today)) return false;
  safeWriteJson(key, [...(Array.isArray(dates) ? dates : []), today]);
  addPebble();
  return true;
}

export function getKeptPebbles() {
  const parsed = safeReadJson(GIFTS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.sort((a, b) => Date.parse(b.keptAt || b.created) - Date.parse(a.keptAt || a.created));
}

export function hasKeptPebble(encodedLink) {
  if (!encodedLink) return false;
  const linkHash = hashString(encodedLink);
  return getKeptPebbles().some((p) => p.hash === linkHash);
}

export function keepPebbleGift(payload, encodedLink) {
  const linkHash = hashString(encodedLink);
  const existingList = getKeptPebbles();
  const existing = existingList.find((p) => p.hash === linkHash);
  if (existing) {
    return { record: existing, alreadyKept: true };
  }
  const record = {
    hash: linkHash,
    color: payload.color,
    word: payload.word,
    note: payload.note || '',
    from: payload.from,
    to: payload.to,
    created: payload.created,
    keptAt: new Date().toISOString(),
  };
  safeWriteJson(GIFTS_KEY, [record, ...existingList]);
  return { record, alreadyKept: false };
}

export function deleteKeptPebble(hash) {
  const next = getKeptPebbles().filter((item) => item.hash !== hash);
  safeWriteJson(GIFTS_KEY, next);
  return next;
}

export function getGratitudePebbles() {
  const parsed = safeReadJson(GRATITUDE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
}

export function addGratitudePebble(text) {
  const clean = String(text || '').trim().slice(0, MAX_GRATITUDE_CHARS);
  if (!clean) return null;
  const record = {
    id: `gr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: clean,
    created: new Date().toISOString(),
  };
  const next = [record, ...getGratitudePebbles()];
  safeWriteJson(GRATITUDE_KEY, next);
  return record;
}

export function deleteGratitudePebble(id) {
  const next = getGratitudePebbles().filter((item) => item.id !== id);
  safeWriteJson(GRATITUDE_KEY, next);
  return next;
}

export function getGoodMemories() {
  const parsed = safeReadJson(GOOD_MEMORY_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
}

export function hasGoodMemoryToday() {
  const today = todayLocalKey();
  return getGoodMemories().some((item) => item.date === today);
}

export function addGoodMemory(text) {
  const clean = String(text || '').trim().slice(0, MAX_GOOD_MEMORY_CHARS);
  if (!clean) return { record: null, alreadyToday: false };
  const today = todayLocalKey();
  const list = getGoodMemories();
  const existing = list.find((item) => item.date === today);
  if (existing) {
    return { record: existing, alreadyToday: true };
  }
  const record = {
    id: `gm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: clean,
    date: today,
    created: new Date().toISOString(),
  };
  safeWriteJson(GOOD_MEMORY_KEY, [record, ...list]);
  return { record, alreadyToday: false };
}

export function deleteGoodMemory(id) {
  const next = getGoodMemories().filter((item) => item.id !== id);
  safeWriteJson(GOOD_MEMORY_KEY, next);
  return next;
}

export function getRandomGoodMemory() {
  const list = getGoodMemories();
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

export function getPebbleCount() {
  return (
    getEarnedPebbleCount() +
    getKeptPebbles().length +
    getGratitudePebbles().length +
    getGoodMemories().length
  );
}
