import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudRain,
  Moon,
  Wind,
  Heart,
  Flame,
  Sun,
  Waves,
  Coffee,
  Lamp,
  Gem,
  Snowflake,
  Mail,
  Sparkles,
  X,
  Archive,
  BookOpen,
} from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { FEELINGS } from '../data/letters';
import {
  addGoodMemory,
  deleteGoodMemory,
  deleteGratitudePebble,
  getGoodMemories,
  getGratitudePebbles,
  getKeptPebbles,
  getPebbleCount,
  getEarnedPebbleCount,
  deleteKeptPebble,
  hasGoodMemoryToday,
  MAX_GOOD_MEMORY_CHARS,
} from '../utils/pebbleJar';
import { getNextSelfNoteForToday, markSelfNoteShown } from '../utils/selfNotes';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';
import PebbleArt from '../components/PebbleArt';
import InlineDelete from '../components/InlineDelete';

const FEELING_ICONS = [CloudRain, Moon, Wind, Moon, Flame, Heart, Sun, Waves];
const SELF_NOTE_TRIGGERS = new Set(['sad', 'overwhelmed', 'lonely', 'anxious']);
const REACTIONS = {
  sad: ['It is okay to let the tears come.', 'cocoa', Coffee],
  lonely: ['You do not have to be alone in this moment.', 'lantern', Lamp],
  anxious: ['One small breath at a time.', 'pebble', Gem],
  tired: ['Blanket time. You can rest.', 'blanket', Archive],
  angry: ['Let the heat pass through, slowly.', 'ice cube', Snowflake],
  missing: ['Love keeps a little place for itself.', 'letter with heart', Mail],
  happy: ['Let this bright moment stay a while.', 'confetti', Sparkles],
  overwhelmed: ['You only need the next small step.', 'one single pebble', Gem],
};

function Stone({ feeling, index, onChoose, selected }) {
  const Icon = FEELING_ICONS[index];
  return (
    <button
      type="button"
      className={`feeling-stone stone-${index + 1}`}
      onClick={onChoose}
      aria-pressed={selected}
    >
      <Icon size={19} strokeWidth={2} />
      <span>{feeling.label}</span>
    </button>
  );
}

export default function HomeScreen() {
  const { companion } = useCompanion();
  const active = companion || COMPANIONS.sunshine;

  // Feeling stays strictly in React memory — NEVER stored anywhere
  const [feeling, setFeeling] = useState(null);
  const [hug, setHug] = useState(false);
  const [showJar, setShowJar] = useState(false);
  const [showGoodModal, setShowGoodModal] = useState(false);
  const [goodText, setGoodText] = useState('');
  const [goodStatus, setGoodStatus] = useState('');
  const [jarTick, setJarTick] = useState(0);
  const jarDialogRef = useRef(null);
  const jarTriggerRef = useRef(null);

  // Past-self note prompt (in-memory trigger only)
  const [pendingSelfNote, setPendingSelfNote] = useState(null);
  const [readingSelfNote, setReadingSelfNote] = useState(null);

  const reaction = feeling ? REACTIONS[feeling.id] : null;
  const ComfortIcon = reaction?.[2];
  const localHour = new Date().getHours();
  const day = localHour >= 6 && localHour < 18;

  const choose = (item) => {
    setFeeling(item);
    if (SELF_NOTE_TRIGGERS.has(item.id)) {
      const candidate = getNextSelfNoteForToday();
      setPendingSelfNote(candidate);
    } else {
      setPendingSelfNote(null);
    }
  };

  const handleReadPastSelf = () => {
    if (!pendingSelfNote) return;
    markSelfNoteShown(pendingSelfNote.id);
    setReadingSelfNote(pendingSelfNote);
    setPendingSelfNote(null);
  };

  const handleDismissPastSelf = () => {
    setPendingSelfNote(null);
  };
  const closeJar = () => {
    setShowJar(false);
    requestAnimationFrame(() => jarTriggerRef.current?.focus());
  };

  const handleSaveGoodMoment = (e) => {
    e.preventDefault();
    const res = addGoodMemory(goodText);
    if (res.alreadyToday) {
      setGoodStatus('You already kept a good moment today. Come back tomorrow for another gold pebble.');
      return;
    }
    if (res.record) {
      setGoodText('');
      setGoodStatus('Saved as a gold pebble in your jar.');
      setJarTick((t) => t + 1);
    }
  };

  const totalPebbles = jarTick >= 0 ? getPebbleCount() : 0;
  const keptPebbles = showJar ? getKeptPebbles() : [];
  const gratitudePebbles = showJar ? getGratitudePebbles() : [];
  const goodMemories = showJar ? getGoodMemories() : [];
  const alreadyMarkedToday = hasGoodMemoryToday();
  const earnedCount = getEarnedPebbleCount();
  const pebbleBreakdown = [
    earnedCount ? `${earnedCount} earned by reading and breathing` : '',
    gratitudePebbles.length ? `${gratitudePebbles.length} gratitude ${gratitudePebbles.length === 1 ? 'note' : 'notes'}` : '',
    goodMemories.length ? `${goodMemories.length} good ${goodMemories.length === 1 ? 'moment' : 'moments'}` : '',
    keptPebbles.length ? `${keptPebbles.length} ${keptPebbles.length === 1 ? 'gift' : 'gifts'}` : '',
  ].filter(Boolean);

  useEffect(() => {
    if (!showJar) return undefined;
    const dialog = jarDialogRef.current;
    dialog?.querySelector('button')?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { setShowJar(false); requestAnimationFrame(() => jarTriggerRef.current?.focus()); return; }
      if (event.key !== 'Tab' || !dialog) return;
      const items = [...dialog.querySelectorAll('button:not([disabled]),a[href],input,textarea,select,[tabindex="0"]')];
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showJar]);

  return (
    <AppShell>
      <div className="home-room">
        <div className="dome">
          <div className="dome-lines" />
          <div className="fairy-lights">
            <i /><i /><i /><i /><i /><i /><i /><i />
          </div>
          <div className="jar-corner">
            <button
              type="button"
              className="pebble-jar"
              ref={jarTriggerRef}
              onClick={() => setShowJar(true)}
              aria-label={`Open My pebbles (${totalPebbles})`}
            >
              <span className="jar-neck" />
              <span className="jar-stones">
                <i /><i /><i />
              </span>
              {totalPebbles > 0 && <span className="jar-count">{totalPebbles}</span>}
              <small>My pebbles</small>
            </button>
            <button
              type="button"
              className="mark-good-btn"
              onClick={() => {
                setGoodStatus('');
                setShowGoodModal(true);
              }}
            >
              <Sparkles size={13} />
              <span>Mark a good moment</span>
            </button>
          </div>
          <div className="window" aria-label={`The window shows ${day ? 'day' : 'night'}`}>
            <div className={day ? 'window-day' : 'window-night'}>
              {day ? <Sun size={31} /> : <Moon size={31} />}
              <span />
            </div>
          </div>
          <div className="speech" aria-live="polite">
            {hug
              ? 'Hug received.'
              : reaction
                ? reaction[0]
                : 'How are you feeling?'}
          </div>
          <div className="room-rug" aria-hidden="true" />
          <button
            type="button"
            className={`penguin-stage ${hug ? 'squish' : ''}`}
            onClick={() => {
              setHug(true);
              setTimeout(() => setHug(false), 850);
            }}
            aria-label="Tap for a hug"
          >
            <CompanionFigure companion={active.id} size={142} interactive={false} />
          </button>
          {reaction && (
            <div className="comfort-prop">
              <ComfortIcon size={22} />
              <span>{reaction[1]}</span>
            </div>
          )}
          <div className="lamp-glow" aria-hidden="true" />
        </div>

        <section className="room-floor home-floor">
          <p className="home-intro">
            {active.name} is here with you. Choose a stone, or just stay a moment.
          </p>
          <div className="stones-grid" aria-label="Choose how you are feeling">
            {FEELINGS.map((item, index) => (
              <Stone
                key={item.id}
                feeling={item}
                index={index}
                selected={feeling?.id === item.id}
                onChoose={() => choose(item)}
              />
            ))}
          </div>

          {pendingSelfNote && (
            <aside className="past-self-card" aria-label="Note from your past self">
              <p className="past-self-title">You left a note for a day like this.</p>
              <div className="past-self-actions">
                <button type="button" className="btn-primary" onClick={handleReadPastSelf}>
                  Read it
                </button>
                <button type="button" className="btn-secondary" onClick={handleDismissPastSelf}>
                  Not now
                </button>
              </div>
            </aside>
          )}

          {feeling && (
            <Link className="btn-primary read-feeling" to="/read" state={{ feeling: feeling.id, from: 'home' }}>
              <BookOpen size={18} />
              Read a letter for {feeling.label.toLowerCase()}
            </Link>
          )}
          <div className="home-footer-links">
            <Link to="/write">Write a letter</Link>
            <Link to="/listen">Talk it out</Link>
            <Link to="/about">About and privacy</Link>
          </div>
        </section>

        {/* My pebbles Jar Modal */}
        {showJar && (
          <div className="modal-scrim" role="presentation" onClick={closeJar}>
            <section
              className="pebble-modal jar-modal-wide"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pebble-title"
              ref={jarDialogRef}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="modal-close" onClick={closeJar} aria-label="Close">
                <X />
              </button>
              <Gem size={26} />
              <h2 id="pebble-title">My pebbles ({totalPebbles})</h2>
              <p>{totalPebbles} pebbles{pebbleBreakdown.length ? `: ${pebbleBreakdown.join(', ')}` : ''}.</p>
              <p>Earned pebbles are a count and have no text.</p>

              {/* Empty state with clear action when no saved lists exist */}
              {goodMemories.length === 0 && gratitudePebbles.length === 0 && keptPebbles.length === 0 && (
                <Link to="/calm" className="btn-secondary" onClick={() => setShowJar(false)}>
                  Add a gratitude note
                </Link>
              )}

              {/* Gold good-memory pebbles */}
              {goodMemories.length > 0 && (
                <div className="pebble-shelf" aria-label="Good-memory gold pebbles">
                  <h3 className="pebble-shelf-title">Good moments (gold pebbles)</h3>
                  <ul className="pebble-shelf-list">
                    {goodMemories.map((item) => (
                      <li key={item.id} className="pebble-shelf-item gold-item">
                        <span className="gold-dot" aria-hidden="true">
                          <Sparkles size={14} />
                        </span>
                        <div className="pebble-shelf-meta">
                          <p className="pebble-shelf-note">“{item.text}”</p>
                          <span className="pebble-shelf-sender">
                            {new Date(item.created).toLocaleDateString()}
                          </span>
                        </div>
                        <InlineDelete label="Delete" onDelete={() => { deleteGoodMemory(item.id); setJarTick((t) => t + 1); }} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Gratitude pebbles */}
              {gratitudePebbles.length > 0 && (
                <div className="pebble-shelf" aria-label="Gratitude pebbles">
                  <h3 className="pebble-shelf-title">Gratitude pebbles</h3>
                  <ul className="pebble-shelf-list">
                    {gratitudePebbles.map((item) => (
                      <li key={item.id} className="pebble-shelf-item">
                        <div className="pebble-shelf-meta">
                          <p className="pebble-shelf-note">“{item.text}”</p>
                          <span className="pebble-shelf-sender">
                            {new Date(item.created).toLocaleDateString()}
                          </span>
                        </div>
                        <InlineDelete label="Delete" onDelete={() => { deleteGratitudePebble(item.id); setJarTick((t) => t + 1); }} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Received pebble gifts */}
              {keptPebbles.length > 0 && (
                <div className="pebble-shelf" aria-label="Kept pebble gifts">
                  <h3 className="pebble-shelf-title">Pebble gifts</h3>
                  <ul className="pebble-shelf-list">
                    {keptPebbles.map((item) => (
                      <li key={item.hash} className="pebble-shelf-item">
                        <PebbleArt color={item.color} word={item.word} size={74} />
                        <div className="pebble-shelf-meta">
                          {item.note && <p className="pebble-shelf-note">“{item.note}”</p>}
                          <span className="pebble-shelf-sender">
                            From {item.from} · {new Date(item.keptAt || item.created).toLocaleDateString()}
                          </span>
                        </div>
                        <InlineDelete label="Delete" onDelete={() => { deleteKeptPebble(item.hash); setJarTick((t) => t + 1); }} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button type="button" className="btn-secondary" onClick={closeJar}>
                Close
              </button>
            </section>
          </div>
        )}

        {/* Mark a good moment modal */}
        {showGoodModal && (
          <div className="modal-scrim" role="presentation" onClick={() => setShowGoodModal(false)}>
            <section
              className="pebble-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="good-moment-title"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowGoodModal(false)}
                aria-label="Close"
              >
                <X />
              </button>
              <Sparkles size={26} />
              <h2 id="good-moment-title">Mark a good moment</h2>
              {alreadyMarkedToday ? (
                <p>You already kept a gold pebble today. One bright memory a day is tucked in your jar.</p>
              ) : (
                <form onSubmit={handleSaveGoodMoment} className="good-moment-form">
                  <p>Save one good thing from today as a gold pebble (max 100 characters).</p>
                  <textarea
                    rows="3"
                    maxLength={MAX_GOOD_MEMORY_CHARS}
                    value={goodText}
                    onChange={(e) => {
                      setGoodText(e.target.value.slice(0, MAX_GOOD_MEMORY_CHARS));
                      setGoodStatus('');
                    }}
                    placeholder="Laughed with a friend until my cheeks hurt."
                  />
                  <span className="good-moment-count">
                    {goodText.length} / {MAX_GOOD_MEMORY_CHARS}
                  </span>
                  <button type="submit" className="btn-primary" disabled={!goodText.trim()}>
                    Keep gold pebble
                  </button>
                </form>
              )}
              {goodStatus && <p role="status">{goodStatus}</p>}
              <button type="button" className="btn-secondary" onClick={() => setShowGoodModal(false)}>
                Close
              </button>
            </section>
          </div>
        )}

        {/* Past-self note reader modal */}
        {readingSelfNote && (
          <div className="modal-scrim" role="presentation" onClick={() => setReadingSelfNote(null)}>
            <section
              className="pebble-modal self-note-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="past-self-reader-title"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                onClick={() => setReadingSelfNote(null)}
                aria-label="Close"
              >
                <X />
              </button>
              <h2 id="past-self-reader-title">From your past self</h2>
              <p className="self-note-date">
                Written {new Date(readingSelfNote.created).toLocaleDateString()}
              </p>
              <div className="self-note-full letter-paper">
                <p>{readingSelfNote.body}</p>
              </div>
              <button type="button" className="btn-primary" onClick={() => setReadingSelfNote(null)}>
                Close
              </button>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}

