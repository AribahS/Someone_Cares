import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, Copy, LayoutGrid, List, Pin, Share2, X } from 'lucide-react';
import letters, { FEELINGS } from '../data/letters';
import { sfx } from '../utils/sound';
import AppShell from '../components/AppShell';
import InlineDelete from '../components/InlineDelete';
import PostcardArt from '../components/PostcardArt';
import { useCompanion } from '../context/CompanionContext';
import {
  getKeptLetters,
  getKeptPostcards,
  getPinnedIds,
  MAX_PINNED_LETTERS,
  togglePinLetter,
  deleteKeptLetter,
  deleteKeptPostcard,
} from '../utils/keptLetters';
import { deleteWrittenLetter, getWrittenLetters } from '../utils/writtenLetters';
import { deleteSelfNote, getSelfNotes } from '../utils/selfNotes';
import { letterPaperColor } from '../utils/letterLink';

function ribbonColorForPaper(paper) {
  return ({
    cream: '#d8a66a',
    white: '#87a8c9',
    blush: '#cf7496',
    blue: '#5a94c9',
  })[paper] || '#d8a66a';
}

function ScrollCard({ letter, isPinned, onOpen, onTogglePin, onDelete }) {
  const longPressTimer = useRef(null);
  const longPressed = useRef(false);

  const handlePointerDown = () => {
    longPressed.current = false;
    longPressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      onTogglePin(letter.encodedLink);
    }, 550);
  };

  const clearTimer = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleClick = () => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    onOpen(letter);
  };

  const paperHex = letterPaperColor(letter.paper);
  const ribbonHex = ribbonColorForPaper(letter.paper);

  return (
    <div className="scroll-slot">
      <button
        type="button"
        className={`scroll-pin-btn ${isPinned ? 'is-pinned' : ''}`}
        aria-label={isPinned ? 'Unpin letter' : 'Pin letter to top shelf'}
        aria-pressed={isPinned}
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin(letter.encodedLink);
        }}
      >
        <Pin size={14} />
      </button>
      <InlineDelete label="Delete" onDelete={() => onDelete(letter.encodedLink)} />

      <button
        type="button"
        className="scroll-btn"
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={clearTimer}
        onPointerCancel={clearTimer}
        onPointerLeave={clearTimer}
      >
        <span className="scroll-graphic" aria-hidden="true">
          <svg viewBox="0 0 88 52" width="84" height="50" xmlns="http://www.w3.org/2000/svg">
            {/* Soft shelf shadow */}
            <ellipse cx="44" cy="46" rx="34" ry="4" fill="#3a281c" opacity="0.22" />
            {/* Rolled paper body */}
            <rect x="8" y="12" width="72" height="28" rx="14" fill={paperHex} stroke="#bfa992" strokeWidth="1.5" />
            {/* Left spiral end */}
            <ellipse cx="16" cy="26" rx="6" ry="13.5" fill={paperHex} stroke="#bfa992" strokeWidth="1.4" />
            <ellipse cx="16" cy="26" rx="2.5" ry="6" fill="#bfa992" opacity="0.5" />
            {/* Paper sheen */}
            <rect x="24" y="15" width="48" height="4" rx="2" fill="#ffffff" opacity="0.55" />
            {/* Ribbon tied around middle */}
            <rect x="38" y="11" width="12" height="30" rx="2" fill={ribbonHex} />
            <path d="M44 24 C36 16, 30 22, 37 27 Z" fill={ribbonHex} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" />
            <path d="M44 24 C52 16, 58 22, 51 27 Z" fill={ribbonHex} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" />
            <circle cx="44" cy="25" r="3.2" fill={ribbonHex} stroke="#fff" strokeOpacity="0.65" strokeWidth="0.9" />
          </svg>
        </span>
        <span className="scroll-caption">{letter.label || `From ${letter.from}`}</span>
        {letter.label && <span className="scroll-sub">From {letter.from}</span>}
      </button>
    </div>
  );
}

export default function LettersScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { companion } = useCompanion();

  const initialFeeling = location.state?.feeling;
  const [selectedFeeling, setSelectedFeeling] = useState(FEELINGS.some((f) => f.id === initialFeeling) ? initialFeeling : 'all');
  const [keptLetters, setKeptLetters] = useState(getKeptLetters);
  const [keptPostcards, setKeptPostcards] = useState(getKeptPostcards);
  const [writtenLetters, setWrittenLetters] = useState(getWrittenLetters);
  const [selfNotes, setSelfNotes] = useState(getSelfNotes);
  const [pinnedIds, setPinnedIds] = useState(getPinnedIds);
  const [viewMode, setViewMode] = useState('shelf'); // 'shelf' | 'list'
  const [pinNotice, setPinNotice] = useState('');
  const [filterNotice, setFilterNotice] = useState('');
  const [readingSelfNote, setReadingSelfNote] = useState(null);

  const handleSelectCategory = (id) => {
    sfx.click();
    setSelectedFeeling(id);
    setFilterNotice(id === 'all' ? 'Showing all feelings.' : `Showing ${FEELINGS.find((item) => item.id === id)?.label || 'selected'} letters.`);
    navigate('.', { replace: true, state: { feeling: id } });
  };

  const handleTogglePin = (encodedLink) => {
    sfx.click();
    const res = togglePinLetter(encodedLink);
    setPinnedIds(res.pinnedIds);
    if (res.limitReached) {
      setPinNotice(`You can pin up to ${MAX_PINNED_LETTERS} scrolls on the top shelf.`);
    } else {
      setPinNotice('');
    }
  };

  const urlFor = (letter) => `${window.location.origin}/open#${letter.encodedLink}`;
  const copyAgain = async (letter) => {
    try { await navigator.clipboard.writeText(urlFor(letter)); }
    catch { window.prompt('Copy this link', urlFor(letter)); }
  };
  const shareAgain = async (letter) => {
    const url = urlFor(letter);
    const shareTitle = letter.label || (letter.kind === 'postcard' ? 'A postcard for you' : 'A letter for you');
    if (navigator.share) {
      try { await navigator.share({ title: shareTitle, text: shareTitle, url }); }
      catch (error) { if (error.name !== 'AbortError') window.prompt('Copy this link', url); }
    } else {
      window.prompt('Copy this link', url);
    }
  };
  const removeWritten = (letter) => {
    deleteWrittenLetter(letter.encodedLink);
    setWrittenLetters(getWrittenLetters());
  };
  const removeSelfNote = (id) => {
    setSelfNotes(deleteSelfNote(id));
    if (readingSelfNote?.id === id) setReadingSelfNote(null);
  };
  const removeKeptLetter = (encodedLink) => {
    setKeptLetters(deleteKeptLetter(encodedLink));
    setPinnedIds(getPinnedIds());
  };
  const removeKeptPostcard = (encodedLink) => setKeptPostcards(deleteKeptPostcard(encodedLink));

  const pinnedLetters = keptLetters.filter((l) => pinnedIds.includes(l.encodedLink));
  const regularLetters = keptLetters.filter((l) => !pinnedIds.includes(l.encodedLink));

  const visibleItems =
    selectedFeeling === 'all'
      ? FEELINGS.flatMap((f) =>
          (letters[f.id] || []).map((l) => ({
            ...l,
            feelingId: f.id,
            feelingLabel: f.label,
            dotColor: f.dotColor,
          }))
        )
      : (letters[selectedFeeling] || []).map((l) => {
          const meta = FEELINGS.find((f) => f.id === selectedFeeling);
          return {
            ...l,
            feelingId: selectedFeeling,
            feelingLabel: meta?.label || selectedFeeling,
            dotColor: meta?.dotColor || '#7DAEE0',
          };
        });

  return (
    <AppShell>
      <div className="space-y-8">
        {/* 1. SCRAPBOOK SHELF (Kept letters) */}
        <section className="kept-letters-section" aria-labelledby="kept-letters-heading">
          <div className="shelf-section-header">
            <h2 id="kept-letters-heading">Letters for you</h2>
            {keptLetters.length > 0 && (
              <div className="view-toggle-group" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={`chip view-toggle-btn ${viewMode === 'shelf' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'shelf'}
                  onClick={() => setViewMode('shelf')}
                >
                  <LayoutGrid size={15} />
                  <span>Shelf</span>
                </button>
                <button
                  type="button"
                  className={`chip view-toggle-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                >
                  <List size={15} />
                  <span>List view</span>
                </button>
              </div>
            )}
          </div>

          {pinNotice && (
            <p className="shelf-notice" role="status">
              {pinNotice}
            </p>
          )}

          {!keptLetters.length ? (
            <div className="empty-state-row">
              <p>Your shelf is waiting for its first kept letter.</p>
              <Link to="/write" className="btn-secondary">
                Write a letter
              </Link>
            </div>
          ) : viewMode === 'shelf' ? (
            <div className="igloo-scrapbook">
              {pinnedLetters.length > 0 && (
                <div className="wooden-shelf">
                  <div className="shelf-label">
                    <Pin size={14} />
                    <span>
                      Pinned ({pinnedLetters.length} / {MAX_PINNED_LETTERS})
                    </span>
                  </div>
                  <div className="shelf-scrolls-row">
                    {pinnedLetters.map((letter) => (
                      <ScrollCard
                        key={letter.encodedLink}
                        letter={letter}
                        isPinned
                        onOpen={(item) => navigate(`/kept/${item.encodedLink}`)}
                        onTogglePin={handleTogglePin}
                        onDelete={removeKeptLetter}
                      />
                    ))}
                  </div>
                  <div className="shelf-plank" aria-hidden="true" />
                </div>
              )}

              <div className="wooden-shelf">
                <div className="shelf-label">
                  <span>Kept scrolls</span>
                </div>
                {regularLetters.length > 0 ? (
                  <div className="shelf-scrolls-row">
                    {regularLetters.map((letter) => (
                      <ScrollCard
                        key={letter.encodedLink}
                        letter={letter}
                        isPinned={false}
                        onOpen={(item) => navigate(`/kept/${item.encodedLink}`)}
                        onTogglePin={handleTogglePin}
                        onDelete={removeKeptLetter}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="shelf-empty-plank">All kept scrolls are pinned on the top shelf.</p>
                )}
                <div className="shelf-plank" aria-hidden="true" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {keptLetters.map((letter) => {
                const isPinned = pinnedIds.includes(letter.encodedLink);
                return (
                  <div key={letter.encodedLink} className="letter-paper kept-list-row">
                    <button
                      type="button"
                      className="kept-list-open"
                      onClick={() => navigate(`/kept/${letter.encodedLink}`)}
                    >
                      <span className="kept-letter-label">
                        {isPinned && (
                          <span className="open-when-pill inline-pin">
                            <Pin size={12} /> Pinned
                          </span>
                        )}{' '}
                        {letter.label ? (
                          <span className="open-when-pill">{letter.label}</span>
                        ) : (
                          letter.occasion
                        )}{' '}
                        · {new Date(letter.created).toLocaleDateString()}
                      </span>
                      <strong>For {letter.to}</strong>
                      <span>{letter.body.replace(/\s+/gu, ' ').slice(0, 150)}</span>
                    </button>
                    <InlineDelete label="Delete" onDelete={() => removeKeptLetter(letter.encodedLink)} />
                    <button
                      type="button"
                      className={`btn-secondary list-pin-btn ${isPinned ? 'is-pinned' : ''}`}
                      aria-label={isPinned ? 'Unpin letter' : 'Pin letter'}
                      aria-pressed={isPinned}
                      onClick={() => handleTogglePin(letter.encodedLink)}
                    >
                      <Pin size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 2. FRAMED POSTCARDS ON SHELF */}
        <section className="kept-letters-section" aria-labelledby="kept-postcards-heading">
          <h2 id="kept-postcards-heading">Postcards</h2>
          {keptPostcards.length ? (
            <div className="wooden-shelf">
              <div className="framed-postcards-row">
                {keptPostcards.map((card) => (
                  <div key={card.encodedLink} className="framed-postcard-item">
                    <button type="button" className="framed-postcard-slot" onClick={() => navigate(`/kept/${card.encodedLink}`)}>
                      <span className="postcard-frame"><PostcardArt art={card.art} companion={companion?.id || 'sunshine'} /></span>
                      <span className="scroll-caption">From {card.from}</span>
                    </button>
                    <InlineDelete label="Delete" onDelete={() => removeKeptPostcard(card.encodedLink)} />
                  </div>
                ))}
              </div>
              <div className="shelf-plank" aria-hidden="true" />
            </div>
          ) : (
            <div className="empty-state-row">
              <p>Postcards you keep will sit framed on this shelf.</p>
              <Link to="/write?mode=postcard" className="btn-secondary">
                Send a postcard
              </Link>
            </div>
          )}
        </section>

        {/* 3. NOTES TO MYSELF */}
        <section id="notes" className="kept-letters-section" aria-labelledby="self-notes-heading">
          <h2 id="self-notes-heading">Notes to myself</h2>
          {selfNotes.length ? (
            <div className="grid grid-cols-1 gap-3">
              {selfNotes.map((note) => (
                <article key={note.id} className="written-letter-card self-note-card">
                  <div className="self-note-preview">
                    <span className="kept-letter-label">
                      Written {new Date(note.created).toLocaleDateString()} · Saved only on this device
                    </span>
                    <p>{note.body.replace(/\s+/gu, ' ').slice(0, 140)}</p>
                  </div>
                  <div className="written-letter-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setReadingSelfNote(note)}
                    >
                      <BookOpen size={16} />
                      Read
                    </button>
                    <InlineDelete label="Delete" onDelete={() => removeSelfNote(note.id)} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state-row">
              <p>Leave a kind note for your future self to find on a hard day.</p>
              <Link to="/write?mode=self" className="btn-secondary">
                Write to future me
              </Link>
            </div>
          )}
        </section>

        {/* 4. LETTERS YOU WROTE */}
        <section className="kept-letters-section" aria-labelledby="written-letters-heading">
          <h2 id="written-letters-heading">Letters you wrote</h2>
          {writtenLetters.filter((letter) => letter.kind !== 'postcard').length ? (
            <div className="written-letter-list">
              {writtenLetters.filter((letter) => letter.kind !== 'postcard').map((letter) => (
                <article className="written-letter-card" key={letter.encodedLink}>
                  <button
                    type="button"
                    className="written-letter-open"
                    onClick={() => navigate(`/open#${letter.encodedLink}`)}
                  >
                    <span className="kept-letter-label">
                      {letter.label ? (
                        <span className="open-when-pill">{letter.label}</span>
                      ) : (
                        letter.occasion
                      )}{' '}
                      · {new Date(letter.created).toLocaleDateString()}
                    </span>
                    <strong>To {letter.to}</strong>
                    <span>{letter.body.replace(/\s+/gu, ' ').slice(0, 130)}</span>
                  </button>
                  <div className="written-letter-actions">
                    <button type="button" className="btn-secondary" onClick={() => copyAgain(letter)}>
                      <Copy size={16} />
                      Copy link again
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => shareAgain(letter)}>
                      <Share2 size={16} />
                      Share again
                    </button>
                    <InlineDelete label="Delete" onDelete={() => removeWritten(letter)} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state-row">
              <p>Letters you write on this phone will appear here.</p>
              <Link to="/write" className="btn-secondary">
                Write a letter
              </Link>
            </div>
          )}
        </section>

        <section className="kept-letters-section" aria-labelledby="sent-postcards-heading">
          <h2 id="sent-postcards-heading">Postcards you sent</h2>
          {writtenLetters.filter((item) => item.kind === 'postcard').length ? (
            <div className="written-letter-list">{writtenLetters.filter((item) => item.kind === 'postcard').map((card) => (
              <article className="written-letter-card" key={card.encodedLink}>
                <strong>To {card.to}</strong><span>{card.body.replace(/\s+/gu, ' ').slice(0, 130)}</span>
                <div className="written-letter-actions">
                  <button type="button" className="btn-secondary" onClick={() => copyAgain(card)}><Copy size={16}/>Copy link again</button>
                  <button type="button" className="btn-secondary" onClick={() => shareAgain(card)}><Share2 size={16}/>Share again</button>
                  <InlineDelete label="Delete" onDelete={() => removeWritten(card)} />
                </div>
              </article>
            ))}</div>
          ) : <div className="empty-state-row"><p>Postcards you send on this phone will appear here.</p><Link to="/write?mode=postcard" className="btn-secondary">Send a postcard</Link></div>}
        </section>

        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Letters</h1>
          <p style={{ color: 'var(--ink-muted)' }} className="text-base max-w-xl">
            A quiet collection of letters for different days. Choose a feeling to filter, or browse everything below.
          </p>
        </header>

        <div role="group" aria-label="Filter letters by feeling" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={selectedFeeling === 'all'}
            onClick={() => handleSelectCategory('all')}
            className="chip"
          >
            All feelings
          </button>
          {FEELINGS.map((f) => (
            <button
              type="button"
              key={f.id}
              aria-pressed={selectedFeeling === f.id}
              onClick={() => handleSelectCategory(f.id)}
              className="chip feeling-chip"
              data-feeling={f.id}
              style={{
                '--chip-fill': {
                  sad: '#8DB8F5',
                  lonely: '#A9A5F2',
                  anxious: '#F6C65B',
                  tired: '#C79CF0',
                  angry: '#F58C8C',
                  missing: '#6FD0B0',
                  happy: '#FFE066',
                  overwhelmed: '#9AA8BC',
                }[f.id],
                '--chip-ink': {
                  sad: '#0E2347',
                  lonely: '#1F1A5C',
                  anxious: '#4A2F00',
                  tired: '#2E1050',
                  angry: '#4D0F0F',
                  missing: '#08362A',
                  happy: '#4A3A00',
                  overwhelmed: '#111B2C',
                }[f.id],
              }}
            >
              <span
                style={{ backgroundColor: f.dotColor }}
                className="w-2 h-2 rounded-full flex-shrink-0"
                aria-hidden="true"
              />
              <span>{f.label}</span>
            </button>
          ))}
        </div>
        {filterNotice && <p role="status" aria-live="polite" className="sr-only">{filterNotice}</p>}

        <div className="grid grid-cols-1 gap-3.5">
          {visibleItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                sfx.pop();
                navigate('/read', { state: { feeling: item.feelingId, letterId: item.id, from: selectedFeeling } });
              }}
              className="letter-paper w-full text-left p-5 sm:p-6 transition-colors hover:border-[var(--border-strong)] cursor-pointer flex items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--paper-muted)' }}>
                  <span
                    style={{ backgroundColor: item.dotColor }}
                    data-feeling={item.feelingId}
                    className="w-2 h-2 rounded-full"
                    aria-hidden="true"
                  />
                  <span>{item.feelingLabel}</span>
                </div>
                <h2
                  style={{ fontFamily: 'var(--font-serif)', color: 'var(--paper-ink)' }}
                  className="text-lg sm:text-xl font-medium"
                >
                  {item.title}
                </h2>
                <p style={{ color: 'var(--paper-muted)' }} className="text-sm sm:text-base line-clamp-2">
                  {item.body.replace(/\n+/g, ' ')}
                </p>
              </div>
              <ArrowRight
                size={18}
                style={{ color: 'var(--paper-muted)' }}
                className="flex-shrink-0 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Modal reader for a Note to myself */}
      {readingSelfNote && (
        <div className="modal-scrim" role="presentation" onClick={() => setReadingSelfNote(null)}>
          <section
            className="pebble-modal self-note-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="self-note-dialog-title"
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
            <h2 id="self-note-dialog-title">From your past self</h2>
            <p className="self-note-date">
              Written {new Date(readingSelfNote.created).toLocaleDateString()}
            </p>
            <div className="self-note-full letter-paper">
              <p>{readingSelfNote.body}</p>
            </div>
            <div className="self-note-modal-actions">
              <InlineDelete label="Delete" onDelete={() => removeSelfNote(readingSelfNote.id)} />
              <button
                type="button"
                className="btn-primary"
                onClick={() => setReadingSelfNote(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
