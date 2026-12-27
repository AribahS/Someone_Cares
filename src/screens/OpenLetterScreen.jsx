import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkCheck,
  Check,
  Gem,
  MailOpen,
  PenLine,
  Printer,
  RotateCw,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import {
  decodePayload,
  envelopeColor,
  letterPaperColor,
  waxColor,
} from '../utils/letterLink';
import {
  getKeptItem,
  getKeptLetter,
  getKeptPostcard,
  keepLetter,
  keepPostcard,
  deleteKeptLetter,
  deleteKeptPostcard,
} from '../utils/keptLetters';
import { hasKeptPebble, keepPebbleGift, rewardReceivedLink } from '../utils/pebbleJar';
import InlineDelete from '../components/InlineDelete';
import { getNames, saveNames } from '../utils/personNames';
import { sfx } from '../utils/sound';
import { PaperStickers } from '../components/LetterStickers';
import { WaxSealShape } from '../components/WaxSeal';
import PebbleArt from '../components/PebbleArt';
import PostcardArt from '../components/PostcardArt';
import { useCompanion } from '../context/CompanionContext';

const BROKEN = "This keepsake didn't arrive in full. Ask them to send the link again.";

export default function OpenLetterScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const { companion } = useCompanion();
  const { encoded: keptId } = useParams();
  const isKept = Boolean(keptId);
  const encoded = isKept ? keptId : location.hash.slice(1);
  const payload = useMemo(
    () => (isKept ? getKeptItem(encoded) : decodePayload(encoded)),
    [encoded, isKept]
  );

  const kind = payload?.kind || 'letter';

  // Letter state
  const [phase, setPhase] = useState(isKept ? 'letter' : 'sealed');
  const [isSaved, setIsSaved] = useState(() => {
    if (!encoded) return false;
    if (isKept) return true;
    return Boolean(getKeptLetter(encoded) || getKeptPostcard(encoded));
  });
  const [animationDone, setAnimationDone] = useState(false);
  const rewarded = useRef(false);

  // Pebble state
  const [pebbleKept, setPebbleKept] = useState(() => hasKeptPebble(encoded));

  // Postcard state (false = front illustration, true = back message)
  const [cardFlipped, setCardFlipped] = useState(false);

  useEffect(() => {
    setPhase(isKept ? 'letter' : 'sealed');
    setIsSaved(isKept || Boolean(getKeptLetter(encoded) || getKeptPostcard(encoded)));
    setAnimationDone(false);
    setPebbleKept(hasKeptPebble(encoded));
    setCardFlipped(false);
    rewarded.current = false;
  }, [encoded, isKept]);

  useEffect(() => {
    if (payload && payload.to && payload.from && !getNames()) {
      saveNames(payload.to, payload.from);
    }
  }, [payload]);

  useEffect(() => {
    if (!payload) {
      document.title = 'Someone Cares';
    } else if (payload.kind === 'pebble') {
      document.title = 'A pebble for you · Someone Cares';
    } else if (payload.kind === 'postcard') {
      document.title = 'A postcard for you · Someone Cares';
    } else if (payload.label) {
      document.title = `${payload.label} · Someone Cares`;
    } else {
      document.title = 'A letter for you · Someone Cares';
    }
    return () => {
      document.title = 'Someone Cares';
    };
  }, [payload]);

  useEffect(() => {
    if (!isKept && (kind === 'letter' || kind === 'postcard')) rewardReceivedLink(encoded);
  }, [encoded, isKept, kind]);

  const finishOpening = () => {
    if (!rewarded.current) {
      rewarded.current = true;
      rewardReceivedLink(encoded);
    }
    setPhase('letter');
    setAnimationDone(true);
  };

  const openEnvelope = () => {
    if (!payload || payload.kind !== 'letter' || phase !== 'sealed') return;
    sfx.sealOpen();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finishOpening();
      return;
    }
    setPhase('opening');
    window.setTimeout(finishOpening, 1650);
  };

  const saveLetter = () => {
    if (!payload) return;
    keepLetter(payload, encoded);
    setIsSaved(true);
  };

  const savePostcard = () => {
    if (!payload) return;
    keepPostcard(payload, encoded);
    setIsSaved(true);
  };

  const removeKept = () => {
    if (kind === 'postcard') deleteKeptPostcard(encoded);
    else deleteKeptLetter(encoded);
    if (isKept) navigate('/letters');
    else setIsSaved(false);
  };

  const savePebbleGift = () => {
    if (!payload) return;
    keepPebbleGift(payload, encoded);
    setPebbleKept(true);
  };

  const homePath = '/home';

  return (
    <AppShell minimal backTo={homePath} hideTabsOnDesktop={!payload}>
      <div className="open-letter-screen">
        {!payload ? (
          <section className="broken-letter letter-paper" role="alert">
            <MailOpen size={34} />
            <h2>A little note for you</h2>
            <p>{BROKEN}</p>
            <button type="button" className="btn-primary" onClick={() => navigate(homePath)}>
              Back home
            </button>
          </section>
        ) : kind === 'pebble' ? (
          /* KIND: PEBBLE GIFT */
          <section className="pebble-open-stage">
            <p className="letter-sender-note">
              A pebble from {payload.from} for {payload.to}
            </p>

            <div className="pebble-jar-drop-scene" aria-label="A pebble landing softly in your jar">
              <div className="landing-jar-vessel">
                <span className="landing-jar-rim" />
                <div className="landing-jar-glass">
                  <div className="landing-jar-existing" aria-hidden="true">
                    <i />
                    <i />
                  </div>
                  <div className="landing-pebble-drop">
                    <PebbleArt color={payload.color} word={payload.word} size={118} />
                  </div>
                </div>
              </div>
            </div>

            {payload.note && <blockquote className="pebble-gift-note">“{payload.note}”</blockquote>}

            <div className="letter-actions print-hidden">
              <button
                type="button"
                className="btn-primary"
                onClick={savePebbleGift}
                disabled={pebbleKept}
              >
                {pebbleKept ? <Check size={17} /> : <Gem size={17} />}
                <span>{pebbleKept ? 'Kept in My pebbles' : 'Keep this pebble'}</span>
              </button>
              <button type="button" className="btn-secondary" onClick={() => navigate(homePath)}>
                <ArrowLeft size={17} />
                <span>Back home</span>
              </button>
            </div>
          </section>
        ) : kind === 'postcard' ? (
          /* KIND: PENGUIN POSTCARD */
          <section className="postcard-open-stage">
            <p className="letter-sender-note">A postcard from {payload.from}</p>

            <div className="postcard-scene">
              <div className={`postcard-card ${cardFlipped ? 'is-flipped' : ''}`}>
                {/* Front: Illustration */}
                <div
                  className="postcard-face postcard-front"
                  onClick={() => setCardFlipped(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCardFlipped(true);
                    }
                  }}
                  aria-label="Postcard front illustration. Activate to turn over."
                >
                  <PostcardArt art={payload.art} companion={companion?.id || 'sunshine'} className="postcard-svg" />
                  <div className="postcard-front-caption">
                    <span>For {payload.to}</span>
                    <span>Tap card to read</span>
                  </div>
                </div>

                {/* Back: Message */}
                <div
                  className="postcard-face postcard-back"
                  onClick={() => setCardFlipped(false)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCardFlipped(false);
                    }
                  }}
                  aria-label="Postcard message. Activate to see front illustration."
                >
                  <div className="postcard-back-stamp" aria-hidden="true">
                    <WaxSealShape shape="heart" size={16} />
                  </div>
                  <div className="postcard-back-message">
                    <p className="postcard-to-line">Dear {payload.to},</p>
                    <p className="postcard-body-text">{payload.body}</p>
                    <p className="postcard-signoff-line">
                      {payload.signoff || `With care, ${payload.from}`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="letter-actions print-hidden">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setCardFlipped((prev) => !prev)}
              >
                <RotateCw size={17} />
                <span>{cardFlipped ? 'See front picture' : 'Turn card over'}</span>
              </button>
              {isSaved ? <InlineDelete label="Kept on this phone · Remove" onDelete={removeKept} /> : <button type="button" className="btn-secondary" onClick={savePostcard}><BookmarkCheck size={17} />Keep this postcard</button>}
              <button type="button" className="btn-secondary" onClick={() => window.print()}>
                <Printer size={17} />
                <span>Save as PDF</span>
              </button>
              <button type="button" className="btn-secondary" onClick={() => navigate(homePath)}>
                <ArrowLeft size={17} />
                <span>Back home</span>
              </button>
            </div>

            {/* Print layout renders both front art and back message cleanly */}
            <article className="postcard-print-sheet open-letter-paper" aria-hidden="true">
              <div className="postcard-print-art">
                <PostcardArt art={payload.art} companion={companion?.id || 'sunshine'} />
              </div>
              <p className="postcard-to-line">Dear {payload.to},</p>
              <p className="letter-body-serif">{payload.body}</p>
              <p className="letter-from">{payload.signoff || `With care, ${payload.from}`}</p>
            </article>
          </section>
        ) : (
          /* KIND: LETTER (v1 or v2) */
          <>
            {phase !== 'letter' && (
              <section
                className={`sealed-letter-stage ${phase === 'opening' ? 'is-opening' : ''}`}
                aria-live="polite"
              >
                <p className="letter-sender-note">A letter from {payload.from}</p>
                <button
                  type="button"
                  className={`letter-envelope env-${payload.envelope} ${
                    phase === 'opening' ? 'envelope-opening' : ''
                  } ${payload.label ? 'has-open-when' : ''}`}
                  style={{
                    '--envelope-color': envelopeColor(payload.envelope),
                    '--wax-color': waxColor(payload.wax),
                  }}
                  onClick={openEnvelope}
                  aria-label="Break the seal and open your letter"
                >
                  <span className="letter-envelope-flap" />
                  <span className="letter-envelope-fold left" />
                  <span className="letter-envelope-fold right" />
                  {payload.label ? (
                    <span className="letter-envelope-address has-label">
                      <span className="envelope-open-when-label">{payload.label}</span>
                      <span className="envelope-recipient-sub">For {payload.to}</span>
                    </span>
                  ) : (
                    <span className="letter-envelope-address">A letter for {payload.to}</span>
                  )}
                  <span className="letter-wax-seal">
                    <WaxSealShape shape={payload.waxShape || 'heart'} size={21} />
                  </span>
                </button>
                <p>{phase === 'opening' ? 'Opening your letter…' : 'A sealed letter is waiting for you.'}</p>
                {phase === 'opening' && (
                  <button type="button" className="btn-secondary" onClick={finishOpening}>
                    Skip opening
                  </button>
                )}
                {phase === 'sealed' && (
                  <button type="button" className="btn-primary" onClick={openEnvelope}>
                    Break the seal
                  </button>
                )}
              </section>
            )}

            {phase === 'letter' && (
              <article
                className={`open-letter-paper letter-paper ${animationDone ? 'paper-unfolded' : ''}`}
                style={{ '--letter-paper-color': letterPaperColor(payload.paper) }}
              >
                <PaperStickers stickers={payload.stickers} />
                <div className="letter-actions print-hidden">
                  {isSaved ? <InlineDelete label="Kept on this phone · Remove" onDelete={removeKept} /> : <button type="button" className="btn-secondary" onClick={saveLetter}><BookmarkCheck size={17} />Keep this letter</button>}
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => navigate(`/reply#${encoded}`)}
                  >
                    <PenLine size={17} />
                    Write back
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => window.print()}>
                    <Printer size={17} />
                    Save as PDF
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => navigate(homePath)}>
                    <ArrowLeft size={17} />
                    Back home
                  </button>
                </div>

                {payload.label && <p className="letter-open-when-tag">{payload.label}</p>}
                <p className="letter-to">
                  A letter from {payload.from} for {payload.to}
                </p>
                <div className="letter-body-serif">
                  <p>{payload.body}</p>
                </div>
                <footer className="letter-from">
                  With care,
                  <br />
                  <strong>{payload.from}</strong>
                </footer>
              </article>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
