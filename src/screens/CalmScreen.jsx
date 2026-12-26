import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, RefreshCw, Sparkles } from 'lucide-react';
import { PEBBLES, getTodaysPebble } from '../data/pebbles';
import { sfx } from '../utils/sound';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';
import HugComfort from '../components/HugComfort';
import SnowGlobe from '../components/SnowGlobe';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import {
  addGratitudePebble,
  addDailyPebble,
  getGratitudePebbles,
  MAX_GRATITUDE_CHARS,
} from '../utils/pebbleJar';

const PACES = {
  normal: [{ name: 'Inhale', seconds: 4, scale: 1.35 }, { name: 'Hold', seconds: 1, scale: 1.35 }, { name: 'Exhale', seconds: 6, scale: 1 }],
  slower: [{ name: 'Inhale', seconds: 6, scale: 1.35 }, { name: 'Hold', seconds: 2, scale: 1.35 }, { name: 'Exhale', seconds: 8, scale: 1 }],
};

export default function CalmScreen() {
  const { companion } = useCompanion();
  const activeCompanion = companion || COMPANIONS.sunshine;
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState('normal');
  const phases = PACES[speed];
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(phases[0].seconds);
  const [pebbleIndex, setPebbleIndex] = useState(() => {
    const today = getTodaysPebble();
    const idx = PEBBLES.findIndex((pebble) => pebble.day === today.day);
    return idx >= 0 ? idx : 0;
  });
  const [gratitudeText, setGratitudeText] = useState('');
  const [gratitudeDropKey, setGratitudeDropKey] = useState(0);
  const [gratitudeCount, setGratitudeCount] = useState(() => getGratitudePebbles().length);
  const [gratitudeSavedMsg, setGratitudeSavedMsg] = useState('');
  const [breathingNotice, setBreathingNotice] = useState('');

  useEffect(() => {
    if (!isRunning) return undefined;
    const timer = window.setTimeout(() => {
      if (secondsLeft > 1) { setSecondsLeft(secondsLeft - 1); return; }
      if (phaseIndex === phases.length - 1) {
        setIsRunning(false);
        setPhaseIndex(0);
        setSecondsLeft(phases[0].seconds);
        addDailyPebble('breathing');
        return;
      }
      const next = phaseIndex + 1;
      setPhaseIndex(next);
      setSecondsLeft(phases[next].seconds);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isRunning, secondsLeft, phaseIndex, phases]);

  const currentPhase = phases[phaseIndex];
  const currentPebble = PEBBLES[pebbleIndex] || PEBBLES[0];
  const handleSpeed = (nextSpeed) => {
    sfx.click();
    setIsRunning(false);
    setSpeed(nextSpeed);
    setPhaseIndex(0);
    setSecondsLeft(PACES[nextSpeed][0].seconds);
  };
  const handleToggle = () => { sfx.click(); setIsRunning((previous) => !previous); };
  const handleReset = () => {
    sfx.click(); setIsRunning(false); setPhaseIndex(0); setSecondsLeft(phases[0].seconds);
    setBreathingNotice('Breathing reset.');
  };
  const handleAnotherPebble = () => {
    sfx.click();
    if (PEBBLES.length <= 1) return;
    let next;
    do { next = Math.floor(Math.random() * PEBBLES.length); } while (next === pebbleIndex);
    setPebbleIndex(next);
  };

  const handleSaveGratitude = (e) => {
    e.preventDefault();
    const saved = addGratitudePebble(gratitudeText);
    if (!saved) return;
    sfx.pop();
    setGratitudeText('');
    setGratitudeCount(getGratitudePebbles().length);
    setGratitudeDropKey((k) => k + 1);
    setGratitudeSavedMsg('Dropped a gratitude pebble into your jar.');
  };

  return <AppShell>
    <div className="calm-page">
      <header className="calm-heading"><h1>Calm</h1><p>A quiet breathing pace and a single thought to carry with you.</p></header>

      <section aria-labelledby="breathing-heading" className="breathing-card">
        <div className="breathing-heading"><h2 id="breathing-heading">Breathe with {activeCompanion.name}</h2><p>Inhale {phases[0].seconds} seconds · Hold {phases[1].seconds} seconds · Exhale {phases[2].seconds} seconds</p></div>
        <div className="breathing-orbit" style={{'--breath-scale': isRunning ? currentPhase.scale : 1}}>
          <div className={`breathing-circle ${isRunning?'is-breathing':''}`} style={{'--breath-scale':isRunning?currentPhase.scale:1,transitionDuration:isRunning?`${currentPhase.seconds}s`:'.35s'}}>
            <CompanionFigure companion={activeCompanion.id} size={102} interactive={false} breathPhase={isRunning?currentPhase.name:null} breathDuration={currentPhase.seconds}/>
            <span className="breathing-phase" aria-live="polite">{currentPhase.name}</span>
            <span className="breathing-countdown">{secondsLeft}s</span>
          </div>
        </div>
        <div className="breathing-speeds" role="group" aria-label="Breathing speed">
          <button type="button" className="chip" aria-pressed={speed==='normal'} onClick={()=>handleSpeed('normal')}>Normal</button>
          <button type="button" className="chip" aria-pressed={speed==='slower'} onClick={()=>handleSpeed('slower')}>Slower</button>
        </div>
        <div className="breathing-actions">
          <button type="button" onClick={handleToggle} className="btn-primary min-w-[120px]">{isRunning?<><Pause size={16}/><span>Pause</span></>:<><Play size={16}/><span>{phaseIndex===0&&secondsLeft===phases[0].seconds?'Start':'Resume'}</span></>}</button>
          <button type="button" onClick={handleReset} className="btn-secondary"><RotateCcw size={16}/><span>Reset</span></button>
        </div>
        {breathingNotice && <p role="status" className="sr-only">{breathingNotice}</p>}
      </section>

      <HugComfort/>
      <SnowGlobe/>

      <section aria-labelledby="gratitude-heading" className="gratitude-card">
        <div className="gratitude-heading">
          <div>
            <h2 id="gratitude-heading">Tiny gratitude note</h2>
            <p>One small thing worth keeping from today. Saved only in your jar on this device.</p>
          </div>
          <div className="mini-gratitude-jar" aria-hidden="true">
            <span className="mini-jar-lid" />
            <span className="mini-jar-body">
              <i className="mini-jar-base-a" />
              <i className="mini-jar-base-b" />
              {gratitudeDropKey > 0 && <i key={gratitudeDropKey} className="mini-jar-falling" />}
            </span>
          </div>
        </div>
        <form onSubmit={handleSaveGratitude} className="gratitude-form">
          <div className="gratitude-input-row">
            <input
              type="text"
              aria-label="Gratitude note"
              maxLength={MAX_GRATITUDE_CHARS}
              value={gratitudeText}
              onChange={(e) => {
                setGratitudeText(e.target.value.slice(0, MAX_GRATITUDE_CHARS));
                setGratitudeSavedMsg('');
              }}
              placeholder="A warm cup of tea by the window"
            />
            <button type="submit" className="btn-primary" disabled={!gratitudeText.trim()}>
              <Sparkles size={16} />
              <span>Keep pebble</span>
            </button>
          </div>
          <div className="gratitude-meta">
            <span>{gratitudeText.length} / {MAX_GRATITUDE_CHARS}</span>
            <span aria-live="polite">
              {gratitudeSavedMsg || `${gratitudeCount} gratitude ${gratitudeCount === 1 ? 'pebble' : 'pebbles'} in jar`}
            </span>
          </div>
        </form>
      </section>

      <section aria-labelledby="pebble-heading" className="pebble-day">
        <div className="pebble-day-heading"><h2 id="pebble-heading">Pebble of the day</h2><button type="button" onClick={handleAnotherPebble} className="btn-secondary"><RefreshCw size={15}/><span>Another pebble</span></button></div>
        <blockquote className="pebble-note"><p>“{currentPebble.quote}”</p><footer>— {currentPebble.author}</footer></blockquote>
      </section>
    </div>
  </AppShell>;
}
