const KEY = 'someone-cares-names-v1';

export function cleanName(value) {
  return String(value || '').trim().slice(0, 20);
}

export function getNames() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    const you = cleanName(saved?.you);
    const other = cleanName(saved?.other);
    return you && other ? { you, other } : null;
  } catch {
    return null;
  }
}

export function saveNames(you, other) {
  const names = { you: cleanName(you), other: cleanName(other) };
  if (!names.you || !names.other) return null;
  localStorage.setItem(KEY, JSON.stringify(names));
  return names;
}
