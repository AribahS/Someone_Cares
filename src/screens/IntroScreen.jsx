import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import CompanionFigure from '../components/CompanionFigure';

const landingOutfit = { scarf: true, beanie: false, snowflakePin: false };
const desktopNotes = [
  { id: 'outer-left', text: 'thinking of you', fraction: 0.08, drop: 18, rot: -2, delay: '0s' },
  { id: 'inner-left', text: 'you matter', fraction: 0.22, drop: 38, rot: 1.5, delay: '-1.4s' },
  { id: 'inner-right', text: 'stay warm', fraction: 0.78, drop: 38, rot: -1.5, delay: '-1.4s' },
  { id: 'outer-right', text: 'always here', fraction: 0.92, drop: 18, rot: 2, delay: '0s' },
];
const mobileNotes = [
  { id: 'outer-left', text: 'thinking of you', fraction: 0.24, drop: 18, rot: -2, delay: '0s' },
  { id: 'outer-right', text: 'always here', fraction: 0.76, drop: 18, rot: 2, delay: '0s' },
];
const snowFar = Array.from({ length: 16 }, (_, index) => {
  const seed = index * 67 + 7;
  return {
    left: `${(seed * 31) % 100}%`,
    size: `${2 + (seed % 2)}px`,
    delay: `${-(seed % 140) / 10}s`,
    duration: `${16 + (seed % 7)}s`,
    drift: `${(seed % 20) - 10}px`,
    opacity: 0.3 + (seed % 3) * 0.08,
    mobile: index % 2 === 0,
  };
});

const snowNear = Array.from({ length: 14 }, (_, index) => {
  const seed = index * 89 + 19;
  return {
    left: `${(seed * 23) % 100}%`,
    size: `${4 + (seed % 3)}px`,
    delay: `${-(seed % 90) / 10}s`,
    duration: `${8.5 + (seed % 5)}s`,
    drift: `${(seed % 30) - 15}px`,
    opacity: 0.55 + (seed % 3) * 0.1,
    mobile: index % 2 === 0,
  };
});

const doodleItems = [
  { id: 'h1', kind: 'heart', left: '7%', top: '30%', size: 28, opacity: 0.34, delay: '-4s', dur: '19s', mobile: true },
  { id: 'e1', kind: 'envelope', left: '14%', top: '52%', size: 34, opacity: 0.3, delay: '-9s', dur: '23s', mobile: true },
  { id: 'h2', kind: 'heart', left: '84%', top: '34%', size: 24, opacity: 0.32, delay: '-2s', dur: '21s', mobile: true },
  { id: 'e2', kind: 'envelope', left: '90%', top: '58%', size: 30, opacity: 0.28, delay: '-12s', dur: '24s', mobile: true },
  { id: 'h3', kind: 'heart', left: '22%', top: '70%', size: 22, opacity: 0.26, delay: '-7s', dur: '20s', mobile: false },
  { id: 'e3', kind: 'envelope', left: '76%', top: '72%', size: 32, opacity: 0.28, delay: '-15s', dur: '22s', mobile: false },
  { id: 'h4', kind: 'heart', left: '4%', top: '76%', size: 34, opacity: 0.25, delay: '-11s', dur: '25s', mobile: false },
  { id: 'e4', kind: 'envelope', left: '93%', top: '24%', size: 26, opacity: 0.26, delay: '-5s', dur: '20s', mobile: false },
  { id: 's1', kind: 'sparkle', left: '11%', top: '22%', size: 18, opacity: 0.52, delay: '-1.2s', dur: '3.4s', mobile: true },
  { id: 's2', kind: 'sparkle', left: '88%', top: '20%', size: 20, opacity: 0.48, delay: '-2.1s', dur: '3.8s', mobile: true },
  { id: 's3', kind: 'sparkle', left: '26%', top: '28%', size: 15, opacity: 0.44, delay: '-0.6s', dur: '3.1s', mobile: false },
  { id: 's4', kind: 'sparkle', left: '73%', top: '27%', size: 16, opacity: 0.46, delay: '-2.8s', dur: '4.1s', mobile: false },
  { id: 's5', kind: 'sparkle', left: '17%', top: '64%', size: 19, opacity: 0.42, delay: '-1.7s', dur: '3.6s', mobile: false },
  { id: 's6', kind: 'sparkle', left: '81%', top: '63%', size: 15, opacity: 0.45, delay: '-0.9s', dur: '3.3s', mobile: false },
  { id: 'f1', kind: 'flake', left: '5%', top: '42%', size: 22, opacity: 0.3, delay: '-3s', dur: '22s', mobile: true },
  { id: 'f2', kind: 'flake', left: '92%', top: '44%', size: 24, opacity: 0.28, delay: '-10s', dur: '24s', mobile: false },
  { id: 'f3', kind: 'flake', left: '28%', top: '48%', size: 18, opacity: 0.24, delay: '-6s', dur: '21s', mobile: false },
];

function DoodleSvg({ kind }) {
  if (kind === 'heart') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.2C4.5 14.5 3.2 8.2 7.2 5.6c2.3-1.5 4.1-.2 4.8 1.2.7-1.4 2.5-2.7 4.8-1.2 4 2.6 2.7 8.9-4.8 14.6Z" />
      </svg>
    );
  }
  if (kind === 'envelope') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="2.2" />
        <path d="m3.5 6.5 8.5 6.8 8.5-6.8" />
      </svg>
    );
  }
  if (kind === 'sparkle') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.5 13.9 8.6 20 10.5l-6.1 1.9L12 18.5l-1.9-6.1L4 10.5l6.1-1.9Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9.5 4.2 12 6.6l2.5-2.4M9.5 19.8 12 17.4l2.5 2.4" />
    </svg>
  );
}

function buildSwagPath(width, swagCount) {
  if (width <= 0) return 'M0,10 Q250,26 500,10';
  const swagW = width / swagCount;
  let d = 'M0,10';
  for (let i = 0; i < swagCount; i += 1) {
    const cx = (i + 0.5) * swagW;
    const x1 = (i + 1) * swagW;
    d += ` Q${cx.toFixed(2)},26 ${x1.toFixed(2)},10`;
  }
  return d;
}

export default function IntroScreen() {
  const { companion } = useCompanion();
  const { mode, toggleMode } = useTheme();
  const readTo = companion ? '/home' : '/pick-companion?next=%2Fhome';
  const writeTo = companion ? '/write' : '/pick-companion?next=%2Fwrite';
  const rootRef = useRef(null);
  const lightsBarRef = useRef(null);
  const wirePathRef = useRef(null);
  const [barWidth, setBarWidth] = useState(1200);
  const [bulbs, setBulbs] = useState([]);
  const [noteAnchors, setNoteAnchors] = useState([]);
  const [bursts, setBursts] = useState([]);
  const [doodleBursts, setDoodleBursts] = useState([]);
  const [bouncingNote, setBouncingNote] = useState(null);
  const bounceTimerRef = useRef(null);
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined;
    const move = (event) => {
      const bounds = root.getBoundingClientRect();
      root.style.setProperty('--pointer-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 2}`);
      root.style.setProperty('--pointer-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 2}`);
    };
    root.addEventListener('pointermove', move);
    return () => root.removeEventListener('pointermove', move);
  }, [reduced]);

  const isPhone = barWidth < 620;
  const swagCount = isPhone ? 4 : 6;
  const wirePath = useMemo(() => buildSwagPath(barWidth, swagCount), [barWidth, swagCount]);
  const activeNotes = isPhone ? mobileNotes : desktopNotes;

  useEffect(() => {
    const bar = lightsBarRef.current;
    if (!bar) return undefined;
    const updateSize = () => {
      const nextWidth = Math.max(200, Math.round(bar.getBoundingClientRect().width));
      setBarWidth(nextWidth);
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(bar);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  useEffect(() => {
    const pathEl = wirePathRef.current;
    if (!pathEl) return;
    const totalLength = pathEl.getTotalLength();
    if (!totalLength) return;

    const bulbCount = isPhone ? 9 : 13;
    const nextBulbs = Array.from({ length: bulbCount }, (_, i) => {
      const pt = pathEl.getPointAtLength(((i + 0.5) / bulbCount) * totalLength);
      return { x: pt.x, y: pt.y, alt: i % 2 === 1 };
    });
    setBulbs(nextBulbs);

    const nextAnchors = activeNotes.map((note) => {
      const pt = pathEl.getPointAtLength(note.fraction * totalLength);
      return { ...note, x: pt.x, y: pt.y };
    });
    setNoteAnchors(nextAnchors);
  }, [wirePath, isPhone, activeNotes]);

  useEffect(() => () => {
    if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
  }, []);

  const bounceNote = (id) => {
    if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
    setBouncingNote(id);
    bounceTimerRef.current = window.setTimeout(() => setBouncingNote(null), 550);
  };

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

  const popDoodle = (event) => {
    const rootRect = rootRef.current?.getBoundingClientRect();
    if (!rootRect) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const id = `${Date.now()}-${Math.random()}`;
    const x = rect.left + rect.width / 2 - rootRect.left;
    const y = rect.top + rect.height / 2 - rootRect.top;
    setDoodleBursts((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => setDoodleBursts((prev) => prev.filter((item) => item.id !== id)), 950);
  };

  return <main ref={rootRef} className="envelope-landing" data-mode={mode}>
    <div className="aurora" aria-hidden="true"><i /><i /></div>
    <div className="intro-snow-layer intro-snow-far" aria-hidden="true">
      {snowFar.map((flake, index) => (
        <span
          key={index}
          className={`intro-snowflake${flake.mobile ? '' : ' doodle-desktop-only'}`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            '--snow-drift': flake.drift,
          }}
        />
      ))}
    </div>
    <div className="intro-doodles-layer" aria-hidden="false">
      {doodleItems.map((item) => {
        const interactive = item.kind === 'heart' || item.kind === 'envelope';
        const cls = `intro-doodle doodle-${item.kind}${item.mobile ? '' : ' doodle-desktop-only'}`;
        const style = {
          left: item.left,
          top: item.top,
          width: `${item.size}px`,
          height: `${item.size}px`,
          '--doodle-op': item.opacity,
          animationDelay: item.delay,
          animationDuration: item.dur,
        };
        if (interactive) {
          return (
            <button
              key={item.id}
              type="button"
              className={`${cls} intro-doodle-btn`}
              style={style}
              aria-label={item.kind === 'heart' ? 'Pop floating heart' : 'Pop floating envelope'}
              onClick={popDoodle}
            >
              <DoodleSvg kind={item.kind} />
            </button>
          );
        }
        return (
          <span key={item.id} className={cls} style={style} aria-hidden="true">
            <DoodleSvg kind={item.kind} />
          </span>
        );
      })}
      <div className="intro-plane" aria-hidden="true">
        <svg viewBox="0 0 28 24">
          <path d="M2 14 25 4 17 20 13 14 6 18 9 11Z" />
          <path d="M25 4 13 14" />
        </svg>
      </div>
    </div>
    <div className="intro-snow-layer intro-snow-near" aria-hidden="true">
      {snowNear.map((flake, index) => (
        <span
          key={index}
          className={`intro-snowflake${flake.mobile ? '' : ' doodle-desktop-only'}`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            '--snow-drift': flake.drift,
          }}
        />
      ))}
    </div>
    <div className="intro-doodle-bursts" aria-hidden="true">
      {doodleBursts.map((burst) =>
        Array.from({ length: 6 }, (_, i) => (
          <span
            key={`${burst.id}-${i}`}
            className="doodle-pop-heart"
            style={{
              left: `${burst.x}px`,
              top: `${burst.y}px`,
              '--pop-x': `${Math.cos((i * Math.PI) / 3) * (20 + (i % 2) * 10)}px`,
              '--pop-y': `${Math.sin((i * Math.PI) / 3) * (20 + (i % 2) * 10) - 10}px`,
            }}
          >
            ♥
          </span>
        ))
      )}
    </div>
    <div className="intro-snow-hills" aria-hidden="true">
      <div className="intro-snow-hill intro-snow-hill-back" />
      <div className="intro-snow-hill intro-snow-hill-mid" />
      <div className="intro-snow-hill intro-snow-hill-front" />
      <svg className="intro-footprints" viewBox="0 0 180 70" aria-hidden="true">
        <g transform="translate(18,46) rotate(-14)">
          <ellipse cx="0" cy="0" rx="5" ry="3.2" />
          <circle cx="-4" cy="-4.5" r="1.3" /><circle cx="0" cy="-5.2" r="1.3" /><circle cx="4" cy="-4.5" r="1.3" />
        </g>
        <g transform="translate(46,35) rotate(-10)">
          <ellipse cx="0" cy="0" rx="5" ry="3.2" />
          <circle cx="-4" cy="-4.5" r="1.3" /><circle cx="0" cy="-5.2" r="1.3" /><circle cx="4" cy="-4.5" r="1.3" />
        </g>
        <g transform="translate(76,30) rotate(-6)">
          <ellipse cx="0" cy="0" rx="5" ry="3.2" />
          <circle cx="-4" cy="-4.5" r="1.3" /><circle cx="0" cy="-5.2" r="1.3" /><circle cx="4" cy="-4.5" r="1.3" />
        </g>
        <g transform="translate(108,21) rotate(-3)">
          <ellipse cx="0" cy="0" rx="5" ry="3.2" />
          <circle cx="-4" cy="-4.5" r="1.3" /><circle cx="0" cy="-5.2" r="1.3" /><circle cx="4" cy="-4.5" r="1.3" />
        </g>
      </svg>
    </div>
    <div ref={lightsBarRef} className="intro-lights-bar" aria-hidden="false">
      <svg className="intro-lights-svg" viewBox={`0 0 ${barWidth} 44`} preserveAspectRatio="none" aria-hidden="true">
        <path ref={wirePathRef} className="intro-lights-wire" d={wirePath} />
        {bulbs.map((bulb, index) => (
          <g key={index} className={`intro-bulb${bulb.alt ? ' is-alt' : ''}`} transform={`translate(${bulb.x.toFixed(2)}, ${bulb.y.toFixed(2)})`}>
            <circle className="intro-bulb-glow" r="11" />
            <circle className="intro-bulb-core" r="5" />
          </g>
        ))}
      </svg>
      <div className="hanging-notes-row">
        {noteAnchors.map((note) => (
          <div
            key={note.id}
            className="hanging-note-anchor"
            style={{
              left: `${note.x}px`,
              top: `${note.y}px`,
              '--note-rot': `${note.rot}deg`,
              '--note-delay': note.delay,
            }}
          >
            <span className="hanging-note-string" style={{ height: `${note.drop}px` }} aria-hidden="true" />
            <button
              type="button"
              className={`hanging-note${bouncingNote === note.id ? ' is-bouncing' : ''}`}
              style={{ top: `${note.drop}px` }}
              onClick={() => bounceNote(note.id)}
            >
              <span>{note.text}</span>
            </button>
          </div>
        ))}
      </div>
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
        <div className="envelope-snow-shadow" aria-hidden="true" />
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
        <Link className="btn-primary" to={readTo}>Read a letter</Link>
        <Link className="btn-secondary" to={writeTo}>Write a letter</Link>
      </nav>
      <Link className="envelope-about" to="/about">About and privacy</Link>
    </section>
  </main>;
}
