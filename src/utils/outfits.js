const KEY = 'someone-cares-outfits-v1';

export const DEFAULT_OUTFIT_PREFERENCES = {
  enabled: true,
  myBirthday: '',
  theirBirthday: '',
};

export function getOutfitPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return {
      enabled: saved?.enabled !== false,
      myBirthday: validMonthDay(saved?.myBirthday),
      theirBirthday: validMonthDay(saved?.theirBirthday),
    };
  } catch {
    return { ...DEFAULT_OUTFIT_PREFERENCES };
  }
}

function validMonthDay(value) {
  return /^\d{2}-\d{2}$/u.test(String(value || '')) ? value : '';
}

export function saveOutfitPreferences(preferences) {
  const safe = {
    enabled: preferences.enabled !== false,
    myBirthday: validMonthDay(preferences.myBirthday),
    theirBirthday: validMonthDay(preferences.theirBirthday),
  };
  localStorage.setItem(KEY, JSON.stringify(safe));
  return safe;
}

export function getSeasonalOutfit(preferences, date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const today = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const winter = (month === 12 && day >= 1) || month === 1 || (month === 2 && day <= 28);
  const snowflakeSeason = (month === 12 && day >= 24) || (month === 1 && day <= 1);
  return {
    enabled: preferences.enabled,
    scarf: preferences.enabled && winter,
    beanie: preferences.enabled && winter && preferences.myBirthday !== today && preferences.theirBirthday !== today,
    birthdayHat: preferences.enabled && (preferences.myBirthday === today || preferences.theirBirthday === today),
    snowflakePin: preferences.enabled && snowflakeSeason,
    todayIsMyBirthday: Boolean(preferences.myBirthday && preferences.myBirthday === today),
    todayIsTheirBirthday: Boolean(preferences.theirBirthday && preferences.theirBirthday === today),
  };
}
