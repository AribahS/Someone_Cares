import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import CompanionFigure from './CompanionFigure';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { getNames } from '../utils/personNames';

export default function HugComfort({ fullScreen = false }) {
  const { companion } = useCompanion();
  const active = companion || COMPANIONS.sunshine;
  const timer = useRef(null);
  const resetTimer = useRef(null);
  const releaseTimer = useRef(null);
  const holdActive = useRef(false);
  const [holding, setHolding] = useState(false);
  const [received, setReceived] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [line, setLine] = useState('');

  const finish = () => {
    if (!holdActive.current) return;
    holdActive.current = false;
    setHolding(false);
    setReceived(true);
    setLine(`${getNames()?.other || active.name} is thinking of you too.`);
    try { navigator.vibrate?.([30, 40, 30]); } catch { /* Vibration is optional. */ }
    resetTimer.current = window.setTimeout(() => {
      setReceived(false);
      setLine('');
    }, 1600);
  };

  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(resetTimer.current);
    clearTimeout(releaseTimer.current);
  }, []);

  const start = (event) => {
    if (event.type === 'pointerdown') {
      event.preventDefault();
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Capture may be unavailable. */ }
    } else if (event.repeat) return;
    if (timer.current || holding) return;
    clearTimeout(resetTimer.current);
    clearTimeout(releaseTimer.current);
    setReleasing(false);
    holdActive.current = true;
    setHolding(true);
    setReceived(false);
    setLine('');
    timer.current = window.setTimeout(() => {
      timer.current = null;
      finish();
    }, 2000);
  };

  const release = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      holdActive.current = false;
      setHolding(false);
      setReleasing(true);
      releaseTimer.current = window.setTimeout(() => setReleasing(false), 900);
    }
  };

  return <section className={`hug-comfort ${fullScreen ? 'full-hug-comfort' : ''} ${holding || received ? 'hug-active' : ''}`} aria-labelledby="hug-heading"
    onPointerDown={fullScreen ? start : undefined} onPointerUp={fullScreen ? release : undefined} onPointerCancel={fullScreen ? release : undefined}>
    {!fullScreen && <h2 id="hug-heading">A little comfort</h2>}
    <p id="hug-heading">{fullScreen ? 'Hold anywhere for two seconds.' : 'Stay here and hold for two seconds.'}</p>
    <div className={`hug-figure-wrap companion-${active.id}`}>
      <CompanionFigure companion={active.id} size={fullScreen ? 230 : 100} interactive={false}/>
    </div>
    <button type="button" className="btn-primary hug-hold-button" onPointerDown={start} onPointerUp={release} onPointerCancel={release} onKeyDown={event=>{if(event.key===' '||event.key==='Enter'){event.preventDefault();start(event)}}} onKeyUp={event=>{if(event.key===' '||event.key==='Enter')release()}} onContextMenu={event=>event.preventDefault()}>
      <Heart size={19} aria-hidden="true"/>{holding?'Hold gently�':fullScreen ? 'Hold anywhere' : 'Hold for a hug'}
    </button>
    <p className="hug-reply" aria-live="polite">{line}</p>
    <div className={`hug-overlay ${holding?'is-holding':''} ${received?'is-received':''} ${releasing?'is-releasing':''} companion-${active.id}`} aria-hidden="true">
      <div className="hug-warmth"/>
      <svg className="hug-flipper hug-flipper-left" viewBox="0 0 200 1000" preserveAspectRatio="none"><path d="M-8 0 C70 90 145 250 160 440 C177 655 112 870 -8 1000 Z"/></svg>
      <svg className="hug-flipper hug-flipper-right" viewBox="0 0 200 1000" preserveAspectRatio="none"><path d="M208 0 C130 90 55 250 40 440 C23 655 88 870 208 1000 Z"/></svg>
      <Heart className="hug-heart-pulse" fill="currentColor"/>
    </div>
  </section>;
}
