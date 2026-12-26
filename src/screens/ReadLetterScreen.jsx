import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, ArrowLeft, Download, RefreshCw, Wind, Sparkles } from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { getRandomLetter, getLettersForFeeling, FEELINGS } from '../data/letters';
import { sfx } from '../utils/sound';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';
import { addPebble, getRandomGoodMemory } from '../utils/pebbleJar';

const GOOD_MEMORY_TRIGGERS = new Set(['sad', 'lonely', 'tired', 'overwhelmed']);

export default function ReadLetterScreen() {
  const { feeling } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { companion } = useCompanion();

  const activeCompanion = companion || COMPANIONS.sunshine;
  const fromCategory = searchParams.get('from');

  const [currentLetter, setCurrentLetter] = useState(null);
  const [opened, setOpened] = useState(false);
  const [goodMemory] = useState(() =>
    GOOD_MEMORY_TRIGGERS.has(feeling || '') ? getRandomGoodMemory() : null
  );

  const feelingMeta = FEELINGS.find((f) => f.id === feeling) || {
    id: feeling || 'sad',
    label: feeling || 'Sad',
    dotColor: '#7DAEE0',
  };

  useEffect(() => {
    const requestedId = searchParams.get('id');
    const pool = getLettersForFeeling(feeling || 'sad');
    let letter = null;
    if (requestedId) {
      letter = pool.find((l) => l.id === requestedId) || null;
    }
    if (!letter) {
      letter = getRandomLetter(feeling || 'sad');
    }
    setCurrentLetter(letter);
    setOpened(false);
  }, [feeling, searchParams]);

  const handleBackToLetters = () => {
    sfx.click();
    if (fromCategory === 'all') {
      navigate('/letters');
    } else {
      navigate(`/letters?feeling=${fromCategory || feelingMeta.id}`);
    }
  };

  const handleNextLetter = () => {
    sfx.pop();
    const next = getRandomLetter(feeling || 'sad', currentLetter?.id);
    setCurrentLetter(next);
  };

  const handleExportPDF = () => {
    sfx.click();
    window.print();
  };

  const openEnvelope = () => { if (!opened) addPebble(); setOpened(true); };

  return (
    <AppShell>
      <div className="max-w-[62ch] mx-auto space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={handleBackToLetters}
            className="btn-secondary"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to letters</span>
          </button>

          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
            <span
              style={{ backgroundColor: feelingMeta.dotColor }}
              className="w-2.5 h-2.5 rounded-full"
              aria-hidden="true"
            />
            <span>{feelingMeta.label}</span>
          </div>
        </div>

        {/* Complete Letter Paper */}
        {currentLetter && !opened && (
          <section className="reader-envelope-wrap" aria-label="Sealed letter">
            <button className="reader-envelope" type="button" onClick={openEnvelope} aria-label="Break the seal and unfold the letter">
              <span className="envelope-flap"/><span className="reader-seal"><Heart size={18} fill="currentColor"/></span><span className="envelope-address">A letter for you</span>
            </button>
            <p>A small letter is waiting.</p>
            <button className="btn-secondary" type="button" onClick={openEnvelope}>Skip the envelope</button>
          </section>
        )}
        {currentLetter && opened && (
          <article className="letter-paper p-7 sm:p-11">
            <div className="reader-peek" aria-hidden="true"><CompanionFigure companion={activeCompanion.id} size={64} interactive={false}/><span>{activeCompanion.name} is here with you.</span></div>
            <header className="border-b border-[var(--paper-border)] pb-5 mb-7">
              <p style={{ color: 'var(--paper-muted)' }} className="text-sm font-medium mb-1">
                {feelingMeta.label}
              </p>
              <h1
                style={{ fontFamily: 'var(--font-serif)', color: 'var(--paper-ink)' }}
                className="text-2xl sm:text-3xl font-medium"
              >
                {currentLetter.title}
              </h1>
            </header>

            <div className="letter-prose space-y-5">
              {currentLetter.body.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>

            <footer className="mt-10 pt-6 border-t border-[var(--paper-border)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CompanionFigure
                  companion={activeCompanion.id}
                  size={38}
                  interactive={false}
                />
                <p style={{ color: 'var(--paper-muted)' }} className="text-sm sm:text-base">
                  {activeCompanion.name} is glad you took a moment to read this.
                </p>
              </div>
            </footer>
          </article>
        )}

        {/* Quiet Actions */}
        {opened && goodMemory && (
          <aside className="good-memory-callout" aria-label="A good day you kept">
            <span className="good-memory-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>A good day you kept:</strong>
              <p>“{goodMemory.text}”</p>
              <span className="good-memory-date">
                {new Date(goodMemory.created).toLocaleDateString()}
              </span>
            </div>
          </aside>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleNextLetter}
              className="btn-secondary"
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>Read another</span>
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="btn-secondary"
            >
              <Download size={16} aria-hidden="true" />
              <span>Save as PDF</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              navigate('/calm');
            }}
            className="btn-primary"
          >
            <Wind size={16} aria-hidden="true" />
            <span>Breathe</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
