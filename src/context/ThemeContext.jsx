import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('someone-cares-mode');
    if (saved === 'day' || saved === 'night') return saved;
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'day' : 'night';
  });

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    const updateFromClock = () => {
      if (localStorage.getItem('someone-cares-mode')) return;
      const hour = new Date().getHours();
      setMode(hour >= 6 && hour < 18 ? 'day' : 'night');
    };
    const timer = setInterval(updateFromClock, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'day' ? 'night' : 'day';
      localStorage.setItem('someone-cares-mode', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
