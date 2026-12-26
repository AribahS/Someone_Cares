import { createContext, useContext, useEffect, useState } from 'react';

const CompanionContext = createContext();

const SHARED_LINES = {
  greeting: "Hey, you're here. Take your time.",
  homeGreeting: 'How are you feeling today?',
  hugMessage: 'A little hug, just for you.',
  letterSpeech: 'I picked this letter for you.',
  welcomeLines: [
    "Hey, you're here.",
    "I'm glad you stopped by.",
    'We can take things slowly.',
    "Take your time. I'm listening.",
  ],
  writeEncouragements: [
    'Your words will mean so much.',
    'Take your time. Say whatever feels true.',
    'Even a few kind sentences are enough.',
  ],
};

export const COMPANIONS = {
  sunshine: {
    id: 'sunshine',
    name: 'Sunshine',
    subtitle: 'Blue penguin',
    ...SHARED_LINES,
  },
  moonlight: {
    id: 'moonlight',
    name: 'Moonlight',
    subtitle: 'Pink penguin',
    ...SHARED_LINES,
  },
};

export function CompanionProvider({ children }) {
  const [companion, setCompanion] = useState(() => {
    const saved = localStorage.getItem('someone-cares-companion');
    if (saved && COMPANIONS[saved]) {
      return COMPANIONS[saved];
    }
    return null;
  });

  useEffect(() => {
    document.documentElement.dataset.companion = companion?.id || 'sunshine';
  }, [companion]);

  const pickCompanion = (id) => {
    const chosen = COMPANIONS[id] || COMPANIONS.sunshine;
    setCompanion(chosen);
    localStorage.setItem('someone-cares-companion', chosen.id);
  };

  const resetCompanion = () => {
    setCompanion(null);
    localStorage.removeItem('someone-cares-companion');
  };

  return (
    <CompanionContext.Provider value={{ companion, pickCompanion, resetCompanion }}>
      {children}
    </CompanionContext.Provider>
  );
}

export function useCompanion() {
  const context = useContext(CompanionContext);
  if (!context) {
    throw new Error('useCompanion must be used within a CompanionProvider');
  }
  return context;
}
