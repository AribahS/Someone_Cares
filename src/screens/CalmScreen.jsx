import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wind, Heart, Snowflake, Sparkles, RefreshCw } from 'lucide-react';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';
import { PEBBLES, getTodaysPebble } from '../data/pebbles';
import { sfx } from '../utils/sound';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { addGratitudePebble, getGratitudePebbles, MAX_GRATITUDE_CHARS } from '../utils/pebbleJar';

const experiences = [
  { id: 'breathe', path: '/calm/breathe', title: 'Breathe with', description: 'Follow a gentle breathing rhythm.', icon: Wind },
  { id: 'hug', path: '/calm/hug', title: 'A hug', description: 'Hold for a quiet, comforting hug.', icon: Heart },
  { id: 'globe', path: '/calm/globe', title: 'Snow globe', description: 'Swirl the snow, then let it settle.', icon: Snowflake },
  { id: 'play', path: '/calm/play', title: 'Play in the snow', description: 'Meet the penguins in a quiet snowfall.', icon: Sparkles, fresh: true },
];

export default function CalmScreen() {
  const { companion } = useCompanion();
  const active = companion || COMPANIONS.sunshine;
  const [pebbleIndex, setPebbleIndex] = useState(() => {
    const today = getTodaysPebble(); const index = PEBBLES.findIndex((pebble) => pebble.day === today.day); return index >= 0 ? index : 0;
  });
  const [gratitudeText, setGratitudeText] = useState('');
  const [gratitudeCount, setGratitudeCount] = useState(() => getGratitudePebbles().length);
  const [savedMessage, setSavedMessage] = useState('');
  const [dropKey, setDropKey] = useState(0);
  const pebble = PEBBLES[pebbleIndex] || PEBBLES[0];

  const saveGratitude = (event) => {
    event.preventDefault();
    if (!addGratitudePebble(gratitudeText)) return;
    sfx.pop(); setGratitudeText(''); setGratitudeCount(getGratitudePebbles().length); setDropKey((key) => key + 1); setSavedMessage('Dropped a gratitude pebble into your jar.');
  };
  const anotherPebble = () => {
    sfx.click(); if (PEBBLES.length < 2) return;
    let next; do { next = Math.floor(Math.random() * PEBBLES.length); } while (next === pebbleIndex); setPebbleIndex(next);
  };

  return <AppShell>
    <div className="calm-page calm-hub">
      <header className="calm-heading"><h1>Calm</h1><p>Choose a quiet moment with {active.name}.</p></header>
      <section className="calm-experience-grid" aria-label="Calm experiences">
        {experiences.map(({ id, path, title, description, icon: Icon, fresh }) => (
          <Link id={`calm-card-${id}`} key={id} to={path} className={`calm-experience-card calm-card-${id}`}>
            {fresh && <span className="calm-new-badge">New</span>}
            <span className="calm-card-art" aria-hidden="true">
              {id === 'breathe' && <CompanionFigure companion={active.id} size={56} interactive={false}/>}
              {id === 'hug' && <><CompanionFigure companion={active.id} size={48} interactive={false}/><Heart className="calm-card-heart" fill="currentColor" size={20}/></>}
              {id === 'globe' && <span className="calm-mini-globe"><CompanionFigure companion={active.id} size={43} interactive={false}/><i/><i/><i/></span>}
              {id === 'play' && <><CompanionFigure companion="sunshine" size={43} interactive={false}/><CompanionFigure companion="moonlight" size={43} interactive={false}/></>}
              {id !== 'breathe' && id !== 'hug' && id !== 'globe' && id !== 'play' && <Icon/>}
            </span>
            <span className="calm-card-copy"><strong>{title}{id === 'breathe' ? ` ${active.name}` : ''}</strong><small>{description}</small></span>
            <Icon className="calm-card-icon" size={20} aria-hidden="true"/>
          </Link>
        ))}
      </section>

      <section aria-labelledby="gratitude-heading" className="gratitude-card">
        <div className="gratitude-heading"><div><h2 id="gratitude-heading">Tiny gratitude note</h2><p>One small thing worth keeping from today. Saved only in your jar on this device.</p></div>
          <div className="mini-gratitude-jar" aria-hidden="true"><span className="mini-jar-lid"/><span className="mini-jar-body"><i className="mini-jar-base-a"/><i className="mini-jar-base-b"/>{dropKey > 0 && <i key={dropKey} className="mini-jar-falling"/>}</span></div>
        </div>
        <form onSubmit={saveGratitude} className="gratitude-form"><div className="gratitude-input-row">
          <input type="text" aria-label="Gratitude note" maxLength={MAX_GRATITUDE_CHARS} value={gratitudeText} onChange={(event) => { setGratitudeText(event.target.value.slice(0, MAX_GRATITUDE_CHARS)); setSavedMessage(''); }} placeholder="A warm cup of tea by the window"/>
          <button type="submit" className="btn-primary" disabled={!gratitudeText.trim()}><Sparkles size={16}/><span>Keep pebble</span></button>
        </div><div className="gratitude-meta"><span>{gratitudeText.length} / {MAX_GRATITUDE_CHARS}</span><span aria-live="polite">{savedMessage || `${gratitudeCount} gratitude ${gratitudeCount === 1 ? 'pebble' : 'pebbles'} in jar`}</span></div></form>
      </section>

      <section aria-labelledby="pebble-heading" className="pebble-day">
        <div className="pebble-day-heading"><h2 id="pebble-heading">Pebble of the day</h2><button type="button" onClick={anotherPebble} className="btn-secondary"><RefreshCw size={15}/><span>Another pebble</span></button></div>
        <blockquote className="pebble-note"><p>“{pebble.quote}”</p><footer>— {pebble.author}</footer></blockquote>
      </section>
    </div>
  </AppShell>;
}
