import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Maximize, Minimize2, Volume2, VolumeX } from 'lucide-react';
import CompanionFigure from './CompanionFigure';
import HugComfort from './HugComfort';
import SnowGlobe from './SnowGlobe';
import PlayInSnow from './PlayInSnow';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import { isSoundEnabled, toggleSound } from '../utils/sound';
import { addDailyPebble } from '../utils/pebbleJar';

const PACES = {
  normal: [{ name: 'Inhale', seconds: 4, scale: 1.28 }, { name: 'Hold', seconds: 1, scale: 1.28 }, { name: 'Exhale', seconds: 6, scale: 1 }],
  slower: [{ name: 'Inhale', seconds: 6, scale: 1.28 }, { name: 'Hold', seconds: 2, scale: 1.28 }, { name: 'Exhale', seconds: 8, scale: 1 }],
};

function BreatheExperience({ companion }) {
  const [speed, setSpeed] = useState('normal');
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const phases = PACES[speed];
  const [seconds, setSeconds] = useState(phases[0].seconds);
  const phase = phases[phaseIndex];
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => {
      if (seconds > 1) { setSeconds(seconds - 1); return; }
      if (phaseIndex >= phases.length - 1) { setRunning(false); setPhaseIndex(0); setSeconds(phases[0].seconds); addDailyPebble('breathing'); return; }
      const next = phaseIndex + 1; setPhaseIndex(next); setSeconds(phases[next].seconds);
    }, 1000);
    return () => clearTimeout(timer);
  }, [running, seconds, phaseIndex, phases]);
  const chooseSpeed = (value) => { setRunning(false); setSpeed(value); setPhaseIndex(0); setSeconds(PACES[value][0].seconds); };
  return <section className={`fullscreen-breathe ${running ? `breath-${phase.name.toLowerCase()}` : ''}`}>
    <div className="breathe-orb" style={{ '--breath-scale': running ? phase.scale : 1, '--breath-seconds': `${phase.seconds}s` }}>
      <CompanionFigure companion={companion.id} size={190} interactive={false} breathPhase={running ? phase.name : null} breathDuration={phase.seconds} />
      <div className="breathe-count"><strong aria-live="polite">{phase.name}</strong><span>{seconds}</span></div>
    </div>
    <p className="fullscreen-subtitle">Breathe with {companion.name}</p>
    <div className="fullscreen-controls breathe-controls">
      <div className="breathing-speeds" role="group" aria-label="Breathing speed">
        <button type="button" className="chip" aria-pressed={speed === 'normal'} onClick={() => chooseSpeed('normal')}>Normal</button>
        <button type="button" className="chip" aria-pressed={speed === 'slower'} onClick={() => chooseSpeed('slower')}>Slower</button>
      </div>
      <button type="button" className="btn-primary" onClick={() => setRunning((value) => !value)}>{running ? 'Pause' : phaseIndex === 0 && seconds === phases[0].seconds ? 'Start' : 'Resume'}</button>
      <button type="button" className="btn-secondary" onClick={() => { setRunning(false); setPhaseIndex(0); setSeconds(phases[0].seconds); }}>Reset</button>
    </div>
  </section>;
}

export default function FullScreenCalm({ experience }) {
  const navigate = useNavigate();
  const { companion } = useCompanion();
  const { mode } = useTheme();
  const active = companion || COMPANIONS.sunshine;
  const screenRef = useRef(null);
  const [soundOn, setSoundOn] = useState(isSoundEnabled());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullScreenSupported, setFullScreenSupported] = useState(false);
  const title = { breathe: 'Breathe', hug: 'A hug', globe: 'Snow globe', play: 'Play in the snow' }[experience];
  const close = useCallback(() => navigate('/calm', { replace: true }), [navigate]);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const rootEl = document.documentElement;
    const canFullscreen =
      document.fullscreenEnabled !== false &&
      Boolean(rootEl.requestFullscreen || rootEl.webkitRequestFullscreen) &&
      !/iPhone|iPad|iPod/i.test(navigator.userAgent);
    setFullScreenSupported(canFullscreen);
    setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    requestAnimationFrame(() => screenRef.current?.focus());
    const keydown = (event) => {
      if (event.key === 'Escape' && !document.fullscreenElement && !document.webkitFullscreenElement) {
        close();
      }
    };
    document.addEventListener('keydown', keydown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', keydown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      window.setTimeout(() => document.getElementById(`calm-card-${experience}`)?.focus(), 70);
    };
  }, [close, experience]);

  const toggleMute = () => setSoundOn(toggleSound());
  const toggleFullScreen = async () => {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        const target = screenRef.current || document.documentElement;
        if (target.requestFullscreen) await target.requestFullscreen();
        else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
      }
    } catch { /* Fullscreen remains optional. */ }
  };

  return <main ref={screenRef} tabIndex={-1} className={`fullscreen-calm full-${experience}`} data-companion={active.id} data-mode={mode} aria-label={title}>
    <header className="fullscreen-topbar">
      <button type="button" className="fullscreen-round" onClick={close} aria-label="Back to Calm"><ArrowLeft size={21}/><span className="sr-only">Back to Calm</span></button>
      <h1>{title}</h1>
      <div className="fullscreen-top-actions">
        {fullScreenSupported && (
          <button
            type="button"
            className="fullscreen-round"
            onClick={toggleFullScreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? <Minimize2 size={19} /> : <Maximize size={19} />}
          </button>
        )}
        <button
          type="button"
          className="fullscreen-round"
          onClick={toggleMute}
          aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
          aria-pressed={soundOn}
        >
          {soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
      </div>
    </header>
    <div className="fullscreen-content">
      {experience === 'breathe' && <BreatheExperience companion={active}/>}
      {experience === 'hug' && <HugComfort fullScreen/>}
      {experience === 'globe' && <SnowGlobe fullScreen/>}
      {experience === 'play' && <PlayInSnow chosen={active}/>}
    </div>
    <span className="sr-only">{mode} mode</span>
  </main>;
}
