const KEY = 'someone-cares-outfits-v1';

export const DEFAULT_OUTFIT_PREFERENCES = {
  enabled: true,
};

export function getOutfitPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    const safe = { enabled: saved?.enabled !== false };
    localStorage.setItem(KEY, JSON.stringify(safe));
    return safe;
  } catch {
    return { ...DEFAULT_OUTFIT_PREFERENCES };
  }
}

export function saveOutfitPreferences(preferences) {
  const safe = { enabled: preferences.enabled !== false };
  localStorage.setItem(KEY, JSON.stringify(safe));
  return safe;
}

export function getSeasonalOutfit(preferences, date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const winter = (month === 12 && day >= 1) || month === 1 || (month === 2 && day <= 28);
  const snowflakeSeason = (month === 12 && day >= 24) || (month === 1 && day <= 1);
  return {
    enabled: preferences.enabled,
    scarf: preferences.enabled && winter,
    beanie: preferences.enabled && winter,
    snowflakePin: preferences.enabled && snowflakeSeason,
  };
}
