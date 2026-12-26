const KEY = 'someone-cares-written-letters-v1';

export function getWrittenLetters() {
  try {
    const letters = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(letters) ? letters.sort((a, b) => Date.parse(b.created) - Date.parse(a.created)) : [];
  } catch {
    return [];
  }
}

export function keepWrittenLetter(payload, encodedLink) {
  try {
    const letters = getWrittenLetters();
    if (letters.some((letter) => letter.encodedLink === encodedLink)) return;
    localStorage.setItem(KEY, JSON.stringify([{ ...payload, encodedLink }, ...letters]));
  } catch {
    // Ignore storage errors
  }
}

export function deleteWrittenLetter(encodedLink) {
  try {
    localStorage.setItem(KEY, JSON.stringify(getWrittenLetters().filter((letter) => letter.encodedLink !== encodedLink)));
  } catch {
    // Ignore storage errors
  }
}
