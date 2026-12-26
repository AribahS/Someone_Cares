import { createContext, useContext, useMemo, useState } from 'react';
import { getOutfitPreferences, getSeasonalOutfit, saveOutfitPreferences } from '../utils/outfits';

const OutfitContext = createContext(null);

export function OutfitProvider({ children }) {
  const [preferences, setPreferences] = useState(getOutfitPreferences);
  const value = useMemo(() => ({
    preferences,
    updatePreferences: (changes) => setPreferences((previous) => {
      const next = saveOutfitPreferences({ ...previous, ...changes });
      return next;
    }),
    outfit: getSeasonalOutfit(preferences),
  }), [preferences]);
  return <OutfitContext.Provider value={value}>{children}</OutfitContext.Provider>;
}

export function useOutfits() {
  const context = useContext(OutfitContext);
  if (!context) throw new Error('useOutfits must be used within OutfitProvider');
  return context;
}
