import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import CompanionFigure from '../components/CompanionFigure';

const landingOutfit = { scarf: true, beanie: false, snowflakePin: false };
const careMarks = ['♥', '✉', '✧', '❄', '✈', '▱', '✦'];
const careWords = ['I care for you', 'thinking of you', 'you matter', 'miss you', 'you are loved', 'xoxo', 'with love', 'stay warm', 'you are not alone', 'always here'];

function makeFloatItems(count, offset = 0) {
  return Array.from({ length: count }, (_, index) => {
    const seed = (index + offset) * 137 + 19;
    return {
      mark: careMarks[(index + offset) % careMarks.length],
      left: `${(seed * 31) % 100}%`,
      top: `${30 + (seed * 17) % 70}%`,
      delay: `${-(seed % 50) / 10}s`,
      duration: `${26 + (seed % 190) / 10}s`,
      size: `${12 + (seed % 17)}px`,
      drift: `${(seed % 70) - 35}px`,
    };
  });
}

export default function IntroScreen() {
  const { companion } = useCompanion();
  const { mode, toggleMode } = useTheme();
  const readTo = companion ? '/home' : '/pick-companion?next=%2Fhome';
  const writeTo = companion ? '/write' : '/pick-companion?next=%2Fwrite';
  const rootRef = useRef(null);
  const [bursts, setBursts] = useState([]);
  const farItems = useMemo(() => makeFloatItems(26, 3), []);
  const midItems = useMemo(() => makeFloatItems(18, 29), []);
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined;
    const move = (event) => {
      const bounds = root.getBoundingClientRect();
      root.style.setProperty('--pointer-x', `${(event.clientX / bounds.width - .5) * 2}`);
      root.style.setProperty('--pointer-y', `${(event.clientY / bounds.height - .5) * 2}`);
    };
    root.addEventListener('pointermove', move);
    return () => root.removeEventListener('pointermove', move);
  }, [reduced]);

  const sendHearts = (event) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scene = rootRef.current?.querySelector('.envelope-scene')?.getBoundingClientRect();
    if (!scene) return;
    const id = `${Date.now()}-${Math.random()}`;
    const startX = rect.left + rect.width / 2 - scene.left;
    const startY = rect.top + rect.height / 2 - scene.top;
    setBursts((previous) => [...previous, { id, startX, startY }]);
    window.setTimeout(() => setBursts((previous) => previous.filter((burst) => burst.id !== id)), 1500);
  };

  return <main ref={rootRef} className="envelope-landing" data-mode={mode}>
    <svg className="stationery-pattern" aria-hidden="true">
      <defs><pattern id="stationery-pattern-tile" width="112" height="96" patternUnits="userSpaceOnUse" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 22c-5-7-13 0 0 9 13-9 5-16 0-9Z"/><rect x="72" y="13" width="20" height="14" rx="2"/><path d="m73 15 9 7 9-7"/><path d="m24 73 18-10-5 13-3-5-6 5 2-7Z"/><path d="m79 64 1.6 4.8L85 70.5l-4.4 1.6L79 77l-1.6-4.9-4.4-1.6 4.4-1.7Z"/><circle cx="54" cy="32" r="1.4"/><circle cx="99" cy="79" r="1.6"/>
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#stationery-pattern-tile)"/>
    </svg>
    <div className="care-float-layer care-far" aria-hidden="true">{farItems.map((item, index) => <span key={index} className="care-float-mark" style={{ left: item.left, top: item.top, fontSize: item.size, animationDelay: item.delay, animationDuration: item.duration, '--float-drift': item.drift }}>{item.mark}</span>)}</div>
    <div className="care-float-layer care-mid" aria-hidden="true">
      {midItems.map((item, index) => <span key={`mark-${index}`} className="care-float-mark" style={{ left: item.left, top: item.top, fontSize: item.size, animationDelay: item.delay, animationDuration: item.duration, '--float-drift': item.drift }}>{item.mark}</span>)}
      {careWords.map((word, index) => <span key={word} className={`care-float-word care-word-${index}`} aria-hidden="true">{word}</span>)}
    </div>
    <button type="button" className="envelope-theme-toggle" onClick={toggleMode} aria-label={mode === 'day' ? 'Switch to night mode' : 'Switch to day mode'}>
      {mode === 'day' ? <Moon size={20} aria-hidden="true"/> : <Sun size={20} aria-hidden="true"/>}
    </button>

    <section className="envelope-content">
      <header className="envelope-heading">
        <h1>Someone Cares</h1>
        <p>I care for you.</p>
      </header>
      <div className={`envelope-scene ${reduced ? 'envelope-reduced' : 'envelope-opening'}`} aria-label="An open envelope with two letters and Sunshine and Moonlight">
        <svg className="envelope-back-art" viewBox="0 0 520 340" preserveAspectRatio="none" aria-hidden="true">
          <path className="env-back" d="M26 105 260 28 494 105 465 317 55 317Z"/>
          <path className="env-flap" d="M26 105 260 22 494 105 260 75Z"/>
          <path className="env-line" d="M27 105 260 219 493 105"/>
        </svg>
        <div className="envelope-letter letter-pink" aria-hidden="true"><span>♥</span></div>
        <div className="envelope-letter letter-blue" aria-hidden="true"><span>♥</span></div>
        <div className="envelope-character envelope-sunshine">
          <button type="button" className="envelope-penguin-button" aria-label="Sunshine" onClick={sendHearts}>
            <CompanionFigure companion="sunshine" size={160} interactive={false} outfitOverride={landingOutfit} className="envelope-companion"/>
          </button>
        </div>
        <div className="envelope-character envelope-moonlight">
          <button type="button" className="envelope-penguin-button" aria-label="Moonlight" onClick={sendHearts}>
            <CompanionFigure companion="moonlight" size={160} interactive={false} outfitOverride={landingOutfit} className="envelope-companion"/>
          </button>
        </div>
        <svg className="envelope-front-art" viewBox="0 0 520 340" preserveAspectRatio="none" aria-hidden="true">
          <path className="env-front" d="M28 115 260 238 492 115 466 318 54 318Z"/>
          <path className="env-line env-front-line" d="M29 115 260 238 491 115"/>
        </svg>
        <div className="envelope-bursts" aria-hidden="true">{bursts.map((burst) => Array.from({ length: 10 }, (_, index) => <span key={`${burst.id}-${index}`} className="burst-heart" style={{ left: burst.startX, top: burst.startY, '--burst-x': `${Math.cos(index * Math.PI / 5) * (26 + index % 3 * 8)}px`, '--burst-y': `${-40 - index % 4 * 12}px`, animationDelay: `${index * 25}ms` }}>♥</span>))}</div>
        <button type="button" className="envelope-seal" aria-label="Send hearts" onClick={sendHearts}><span aria-hidden="true">♥</span></button>
      </div>
      <nav className="envelope-actions" aria-label="Get started">
        <Link className="envelope-action-primary" to={readTo}>Read a letter</Link>
        <Link className="envelope-action-secondary" to={writeTo}>Write a letter</Link>
      </nav>
      <Link className="envelope-about" to="/about">About and privacy</Link>
    </section>
  </main>;
}
