import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Gem,
  Heart,
  Image as ImageIcon,
  Link as LinkIcon,
  PenLine,
  Share2,
  X,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import {
  CUSTOM_OPEN_WHEN_STARTER,
  FEELING_TEMPLATES,
  OCCASION_TEMPLATES,
  OPEN_WHEN_TEMPLATES,
} from '../data/templates';
import {
  capWords,
  charCount,
  countWords,
  createLetterPayload,
  createPebblePayload,
  createPostcardPayload,
  envelopeColor,
  getShareUrl,
  letterPaperColor,
  limitChars,
  MAX_LABEL_CHARS,
  MAX_LETTER_WORDS,
  MAX_PEBBLE_NOTE_CHARS,
  MAX_PEBBLE_WORD_CHARS,
  MAX_POSTCARD_WORDS,
  MAX_STICKERS,
  PEBBLE_COLORS,
  POSTCARD_ARTS,
  waxColor,
} from '../utils/letterLink';
import { getNames } from '../utils/personNames';
import { keepWrittenLetter } from '../utils/writtenLetters';
import { MAX_SELF_NOTE_WORDS, saveSelfNote } from '../utils/selfNotes';
import { useCompanion } from '../context/CompanionContext';
import { PaperStickers, STICKER_CATALOG, STICKER_SPOTS_META, StickerGraphic } from '../components/LetterStickers';
import { WAX_SHAPE_LIST, WaxSealShape } from '../components/WaxSeal';
import PebbleArt from '../components/PebbleArt';
import PostcardArt from '../components/PostcardArt';

const ALL_TEMPLATES = [...OPEN_WHEN_TEMPLATES, ...OCCASION_TEMPLATES, ...FEELING_TEMPLATES];
const CUSTOM_OPEN_ID = 'open_custom';

function makeStarter(starterText, recipient) {
  const lines = starterText.split('\n');
  const firstLine = lines[0].replace('[Name]', recipient);
  const rest = lines.slice(1).join('\n').replace(/^\n+/u, '');
  return `${firstLine}\n\n${rest}`;
}

export default function WriteLetterScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode');
  const [writeMode, setWriteMode] = useState(
    initialMode === 'pebble' || initialMode === 'postcard' || initialMode === 'self'
      ? initialMode
      : 'letter'
  );

  const names = getNames();
  const { companion } = useCompanion();
  const recipientName = names?.other || 'you';
  const senderName = names?.you || 'Someone who cares';

  // Letter state
  const [step, setStep] = useState(1);
  const [templateId, setTemplateId] = useState(OCCASION_TEMPLATES[0].id);
  const [customLabel, setCustomLabel] = useState('');
  const [body, setBody] = useState(() => makeStarter(OCCASION_TEMPLATES[0].starter, recipientName));
  const [paper, setPaper] = useState(companion?.id === 'moonlight' ? 'blush' : 'white');
  const [envelope, setEnvelope] = useState(() => (companion?.id === 'moonlight' ? 'rose' : 'blue'));
  const [wax, setWax] = useState('gold');
  const [waxShape, setWaxShape] = useState('heart');
  const [stickers, setStickers] = useState([]); // Array of [stickerId, spotId]
  const [activeSticker, setActiveSticker] = useState(null);
  const [stickerNotice, setStickerNotice] = useState('');

  // Pebble gift state
  const [pebbleColor, setPebbleColor] = useState(PEBBLE_COLORS[0].id);
  const [pebbleWord, setPebbleWord] = useState('');
  const [pebbleNote, setPebbleNote] = useState('');

  // Postcard state
  const [postcardArt, setPostcardArt] = useState(POSTCARD_ARTS[0].id);
  const [postcardBody, setPostcardBody] = useState('');
  const [postcardSignoff, setPostcardSignoff] = useState(senderName);

  // Past-self note state
  const [selfBody, setSelfBody] = useState('');
  const [selfSavedRecord, setSelfSavedRecord] = useState(null);

  // Shared link/share feedback
  const [link, setLink] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [error, setError] = useState('');

  const selectedTemplate = useMemo(
    () => ALL_TEMPLATES.find((item) => item.id === templateId) || null,
    [templateId]
  );

  const isOpenWhenTemplate = OPEN_WHEN_TEMPLATES.some((item) => item.id === templateId);
  const effectiveLabel =
    templateId === CUSTOM_OPEN_ID
      ? customLabel.trim()
      : isOpenWhenTemplate && selectedTemplate
        ? selectedTemplate.label
        : '';

  const words = countWords(body);
  const postcardWords = countWords(postcardBody);
  const selfWords = countWords(selfBody);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const switchMode = (nextMode) => {
    setWriteMode(nextMode);
    setLink('');
    setCopyStatus('');
    setShareStatus('');
    setError('');
    setSelfSavedRecord(null);
    if (nextMode === 'letter') {
      setSearchParams({});
    } else {
      setSearchParams({ mode: nextMode });
    }
  };

  const handleSaveSelfNote = () => {
    if (!selfBody.trim()) {
      setError('Write a few words for your future self before saving.');
      return;
    }
    if (selfWords > MAX_SELF_NOTE_WORDS) {
      setError(`Keep your note within ${MAX_SELF_NOTE_WORDS} words.`);
      return;
    }
    const saved = saveSelfNote(selfBody);
    if (saved) {
      setSelfSavedRecord(saved);
      setSelfBody('');
      setError('');
    }
  };

  const chooseTemplate = (item) => {
    setTemplateId(item.id);
    setBody(makeStarter(item.starter, recipientName));
    setLink('');
    setError('');
  };

  const chooseCustomOpenWhen = () => {
    setTemplateId(CUSTOM_OPEN_ID);
    setBody(makeStarter(CUSTOM_OPEN_WHEN_STARTER, recipientName));
    setLink('');
    setError('');
  };

  const next = () => {
    setError('');
    if (step === 1 && templateId === CUSTOM_OPEN_ID && !customLabel.trim()) {
      setError('Write a label for your "Open when…" envelope, or pick a chip above.');
      return;
    }
    setLink('');
    setCopyStatus('');
    setShareStatus('');
    setStep((current) => Math.min(4, current + 1));
  };

  const back = () => {
    setError('');
    setLink('');
    setCopyStatus('');
    setShareStatus('');
    setStep((current) => Math.max(1, current - 1));
  };

  const handleSpotTap = (spotId) => {
    setStickerNotice('');
    const existingIdx = stickers.findIndex(([, s]) => s === spotId);

    if (activeSticker) {
      if (existingIdx >= 0) {
        const updated = [...stickers];
        updated[existingIdx] = [activeSticker, spotId];
        setStickers(updated);
      } else {
        if (stickers.length >= MAX_STICKERS) {
          setStickerNotice('Up to 3 stickers per letter. Tap a placed sticker spot to replace or remove it.');
          return;
        }
        setStickers([...stickers, [activeSticker, spotId]]);
      }
      setActiveSticker(null);
      setLink('');
      return;
    }

    if (existingIdx >= 0) {
      setStickers(stickers.filter(([, s]) => s !== spotId));
      setLink('');
    }
  };

  const createLetterLink = () => {
    if (!body.trim()) {
      setError('Write a few words before creating the link.');
      return;
    }
    if (words > MAX_LETTER_WORDS) {
      setError(`Please keep the letter within ${MAX_LETTER_WORDS} words.`);
      return;
    }
    const payload = createLetterPayload({
      to: recipientName,
      from: senderName,
      occasion: effectiveLabel || selectedTemplate?.label || 'Just because',
      label: effectiveLabel,
      paper,
      envelope,
      wax,
      waxShape,
      stickers,
      body,
    });
    const nextLink = getShareUrl(payload);
    setLink(nextLink);
    setError('');
  };

  const createPebbleLink = () => {
    if (!pebbleWord.trim()) {
      setError('Add a word or emoji for your pebble before creating the link.');
      return;
    }
    const payload = createPebblePayload({
      to: recipientName,
      from: senderName,
      color: pebbleColor,
      word: pebbleWord,
      note: pebbleNote,
    });
    const nextLink = getShareUrl(payload);
    setLink(nextLink);
    setError('');
  };

  const createPostcardLink = () => {
    if (!postcardBody.trim()) {
      setError('Write a short message (up to 20 words) for your postcard.');
      return;
    }
    if (postcardWords > MAX_POSTCARD_WORDS) {
      setError(`Keep your postcard within ${MAX_POSTCARD_WORDS} words.`);
      return;
    }
    const payload = createPostcardPayload({
      to: recipientName,
      from: senderName,
      art: postcardArt,
      body: postcardBody,
      signoff: postcardSignoff,
    });
    const nextLink = getShareUrl(payload);
    keepWrittenLetter(payload, new URL(nextLink).hash.slice(1));
    setLink(nextLink);
    setError('');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopyStatus('Link copied.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = link;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      setCopyStatus(ok ? 'Link copied.' : 'Copy is unavailable here. Select the link above to copy it.');
    }
  };

  const shareLink = async () => {
    if (!canShare) {
      setShareStatus('The share sheet is available on supported phones. You can copy the link on this device.');
      return;
    }
    const defaultTitle =
      writeMode === 'pebble'
        ? 'A pebble for you'
        : writeMode === 'postcard'
          ? 'A penguin postcard for you'
          : effectiveLabel || 'A letter for you';
    const shareText =
      writeMode === 'letter' && effectiveLabel
        ? `${effectiveLabel} — a letter for ${recipientName}`
        : defaultTitle;
    try {
      await navigator.share({ title: defaultTitle, text: shareText, url: link });
      setShareStatus('Share sheet opened.');
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setShareStatus('Sharing is unavailable on this device.');
    }
  };

  const renderLinkPanel = (kindLabel) =>
    link && (
      <div className="created-link-panel">
        <label htmlFor="created-link">Your {kindLabel} link</label>
        <textarea
          id="created-link"
          value={link}
          readOnly
          rows={kindLabel === 'letter' ? 3 : 2}
          onFocus={(event) => event.target.select()}
        />
        <p>
          {link.length.toLocaleString()} characters
          {link.length > 2500
            ? ' · This is longer than about 2,500 characters. Some chat apps may cut long links off.'
            : ''}
        </p>
        <div className="writer-share-actions">
          <button type="button" className="btn-primary" onClick={copyLink}>
            <Copy size={17} />
            {copyStatus ? 'Link copied' : 'Copy link'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={shareLink}
            aria-label={canShare ? `Share this ${kindLabel}` : `Share this ${kindLabel} when using a supported phone`}
          >
            <Share2 size={17} />
            Share
          </button>
        </div>
        {copyStatus && <p role="status">{copyStatus}</p>}
        {shareStatus && <p role="status">{shareStatus}</p>}
        <p className="link-note">
          <Heart size={15} /> This {kindLabel} travels inside its link. It is not stored on a server.
        </p>
      </div>
    );

  return (
    <AppShell>
      <div className="writer-flow">
        {/* Top kind switcher */}
        <div className="write-kind-bar" role="tablist" aria-label="Choose what to send">
          <button
            type="button"
            role="tab"
            aria-selected={writeMode === 'letter'}
            className={`kind-tab ${writeMode === 'letter' ? 'is-active' : ''}`}
            onClick={() => switchMode('letter')}
          >
            <PenLine size={17} />
            <span>Write a letter</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={writeMode === 'pebble'}
            className={`kind-tab ${writeMode === 'pebble' ? 'is-active' : ''}`}
            onClick={() => switchMode('pebble')}
          >
            <Gem size={17} />
            <span>Send a pebble</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={writeMode === 'postcard'}
            className={`kind-tab ${writeMode === 'postcard' ? 'is-active' : ''}`}
            onClick={() => switchMode('postcard')}
          >
            <ImageIcon size={17} />
            <span>Send a postcard</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={writeMode === 'self'}
            className={`kind-tab ${writeMode === 'self' ? 'is-active' : ''}`}
            onClick={() => switchMode('self')}
          >
            <Bookmark size={17} />
            <span>Write to future me</span>
          </button>
        </div>

        {/* MODE 1: LETTER WIZARD */}
        {writeMode === 'letter' && (
          <>
            <header className="writer-progress">
              <div>
                <h2>Write a letter</h2>
                <span>Step {step} of 4</span>
              </div>
              <div className="writer-progress-track">
                <i style={{ width: `${step * 25}%` }} />
              </div>
            </header>

            {step === 1 && (
              <section className="writer-panel">
                <h2>Choose a feeling or occasion</h2>
                <p>Choose a starting point. You can edit every word next.</p>

                <div className="template-group">
                  <h3>Open when…</h3>
                  <div className="template-choices">
                    {OPEN_WHEN_TEMPLATES.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="chip"
                        aria-pressed={templateId === item.id}
                        onClick={() => chooseTemplate(item)}
                      >
                        {templateId === item.id && <Check size={15} />} {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={templateId === CUSTOM_OPEN_ID}
                      onClick={chooseCustomOpenWhen}
                    >
                      {templateId === CUSTOM_OPEN_ID && <Check size={15} />} Write your own label
                    </button>
                  </div>

                  {templateId === CUSTOM_OPEN_ID && (
                    <div className="custom-open-when-field">
                      <label htmlFor="custom-open-label">
                        Envelope label ({charCount(customLabel)} / {MAX_LABEL_CHARS})
                      </label>
                      <input
                        id="custom-open-label"
                        type="text"
                        value={customLabel}
                        onChange={(e) => {
                          setCustomLabel(limitChars(e.target.value, MAX_LABEL_CHARS));
                          setError('');
                        }}
                        placeholder="Open when you need a quiet minute"
                      />
                    </div>
                  )}
                </div>

                {[OCCASION_TEMPLATES, FEELING_TEMPLATES].map((group, index) => (
                  <div className="template-group" key={index}>
                    <h3>{index === 0 ? 'Occasions' : 'Feelings'}</h3>
                    <div className="template-choices">
                      {group.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className="chip"
                          aria-pressed={templateId === item.id}
                          onClick={() => chooseTemplate(item)}
                        >
                          {templateId === item.id && <Check size={15} />} {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {error && (
                  <p className="write-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="writer-step-actions">
                  <span />
                  <button type="button" className="btn-primary" onClick={next}>
                    Write letter <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="writer-panel">
                <h2>
                  Your letter to {recipientName}
                  {effectiveLabel ? ` · ${effectiveLabel}` : ''}
                </h2>
                <p>Keep it under {MAX_LETTER_WORDS} words. Any language and characters are welcome.</p>
                <div className="letter-counter" aria-live="polite">
                  {words} / {MAX_LETTER_WORDS} words
                </div>
                <textarea
                  className="letter-paper letter-prose writer-textarea"
                  aria-label="Letter text"
                  value={body}
                  onChange={(event) => {
                    setBody(capWords(event.target.value, MAX_LETTER_WORDS));
                    setLink('');
                  }}
                  spellCheck="true"
                />
                <div className="writer-step-actions">
                  <button type="button" className="btn-secondary" onClick={back}>
                    <ArrowLeft size={17} />
                    Back
                  </button>
                  <button type="button" className="btn-primary" onClick={next} disabled={!body.trim()}>
                    Choose paper <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="writer-panel">
                <h2>Choose the paper and envelope</h2>
                <p>Pick a few small details, a wax seal shape, and up to {MAX_STICKERS} stickers.</p>

                <div className="letter-style-options">
                  <fieldset>
                    <legend>Paper</legend>
                    {[
                      ['cream', 'Cream'],
                      ['white', 'Snow white'],
                      ['blush', 'Blush'],
                    ].map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        className="chip"
                        aria-pressed={paper === value}
                        onClick={() => setPaper(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>

                  <fieldset>
                    <legend>Envelope</legend>
                    {[
                      ['rose', 'Rose'],
                      ['blue', 'Glacier blue'],
                      ['cream', 'Cream'],
                    ].map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        className="chip"
                        aria-pressed={envelope === value}
                        onClick={() => setEnvelope(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>

                  <fieldset>
                    <legend>Wax</legend>
                    {[
                      ['gold', 'Amber gold'],
                      ['rose', 'Rose'],
                      ['sky', 'Sky'],
                    ].map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        className="chip"
                        aria-pressed={wax === value}
                        onClick={() => setWax(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>

                  <fieldset>
                    <legend>Seal shape</legend>
                    {WAX_SHAPE_LIST.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="chip"
                        aria-pressed={waxShape === item.id}
                        onClick={() => setWaxShape(item.id)}
                      >
                        <WaxSealShape shape={item.id} size={16} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </fieldset>
                </div>

                {/* Live mini envelope + seal preview */}
                <div className="mini-envelope-wrap" aria-hidden="true">
                  <div
                    className="envelope-preview"
                    style={{ backgroundColor: envelopeColor(envelope) }}
                  >
                    <span className="wax" style={{ backgroundColor: waxColor(wax), color: '#fff' }}>
                      <WaxSealShape shape={waxShape} size={17} />
                    </span>
                  </div>
                </div>

                {/* Stickers section */}
                <div className="stickers-picker-section">
                  <div className="stickers-picker-header">
                    <h3>Stickers ({stickers.length} / {MAX_STICKERS})</h3>
                    {stickers.length > 0 && (
                      <button
                        type="button"
                        className="sticker-clear-btn"
                        onClick={() => {
                          setStickers([]);
                          setActiveSticker(null);
                          setStickerNotice('');
                        }}
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <p className="stickers-hint">
                    {activeSticker
                      ? `Now tap one of the 6 paper spots below to place your ${
                          STICKER_CATALOG.find((s) => s.id === activeSticker)?.label.toLowerCase()
                        }.`
                      : 'Tap a sticker, then tap a spot on the paper corners or edges.'}
                  </p>

                  <div className="stickers-palette" role="group" aria-label="Sticker choices">
                    {STICKER_CATALOG.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className={`sticker-pick-btn ${activeSticker === item.id ? 'is-selected' : ''}`}
                        aria-pressed={activeSticker === item.id}
                        onClick={() => {
                          setStickerNotice('');
                          setActiveSticker((prev) => (prev === item.id ? null : item.id));
                        }}
                      >
                        <StickerGraphic id={item.id} size={32} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  {stickerNotice && (
                    <p className="write-error" role="status">
                      {stickerNotice}
                    </p>
                  )}

                  {/* 6-spot placement paper canvas */}
                  <div
                    className="sticker-board"
                    style={{ backgroundColor: letterPaperColor(paper) }}
                    aria-label="Letter paper sticker spots"
                  >
                    <p className="sticker-board-lines">
                      {activeSticker ? 'Tap a spot to stick it' : 'Tap any placed sticker to remove it'}
                    </p>
                    {STICKER_SPOTS_META.map((spot) => {
                      const placed = stickers.find(([, s]) => s === spot.id);
                      return (
                        <button
                          type="button"
                          key={spot.id}
                          className={`sticker-spot-btn spot-${spot.id} ${placed ? 'has-sticker' : ''} ${
                            activeSticker ? 'is-targetable' : ''
                          }`}
                          aria-label={
                            placed
                              ? `${spot.label}: ${
                                  STICKER_CATALOG.find((c) => c.id === placed[0])?.label
                                } placed. Tap to ${activeSticker ? 'replace' : 'remove'}`
                              : `Place sticker at ${spot.label}`
                          }
                          onClick={() => handleSpotTap(spot.id)}
                        >
                          {placed ? (
                            <>
                              <StickerGraphic id={placed[0]} size={32} />
                              {!activeSticker && (
                                <span className="spot-remove-badge" aria-hidden="true">
                                  <X size={11} />
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="spot-dot" aria-hidden="true">
                              +
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="writer-step-actions">
                  <button type="button" className="btn-secondary" onClick={back}>
                    <ArrowLeft size={17} />
                    Back
                  </button>
                  <button type="button" className="btn-primary" onClick={next}>
                    Preview letter <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}

            {step === 4 && (
              <section className="writer-panel">
                <div className="preview-heading">
                  <div>
                    <h2>Preview for {recipientName}</h2>
                    <p>
                      {effectiveLabel || selectedTemplate?.label || 'Letter'} · {words} words
                      {stickers.length > 0 ? ` · ${stickers.length} sticker${stickers.length > 1 ? 's' : ''}` : ''}
                    </p>
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                    Edit words
                  </button>
                </div>

                <article
                  className="writer-preview letter-paper"
                  style={{ backgroundColor: letterPaperColor(paper) }}
                >
                  <PaperStickers stickers={stickers} />
                  {effectiveLabel && <p className="letter-open-when-tag">{effectiveLabel}</p>}
                  <div className="letter-body-serif">
                    <p>{body}</p>
                  </div>
                  <footer className="letter-from">
                    With care,
                    <br />
                    <strong>{senderName}</strong>
                  </footer>
                </article>

                {error && (
                  <p className="write-error" role="alert">
                    {error}
                  </p>
                )}

                {!link ? (
                  <button type="button" className="btn-primary" onClick={createLetterLink}>
                    <LinkIcon size={18} />
                    Create link
                  </button>
                ) : (
                  renderLinkPanel('letter')
                )}

                <div className="writer-step-actions">
                  <button type="button" className="btn-secondary" onClick={back}>
                    <ArrowLeft size={17} />
                    Back
                  </button>
                  <span />
                </div>
              </section>
            )}
          </>
        )}

        {/* MODE 2: SEND A PEBBLE */}
        {writeMode === 'pebble' && (
          <section className="writer-panel">
            <div>
              <h2>Send a pebble to {recipientName}</h2>
              <p>A tiny pocket keepsake with one word or emoji to sit in their jar.</p>
            </div>

            <div className="pebble-preview-stage">
              <PebbleArt color={pebbleColor} word={pebbleWord.trim() || 'âœ¨'} size={136} />
              {pebbleNote.trim() && <p className="pebble-preview-note">“{pebbleNote.trim()}”</p>}
            </div>

            <div className="template-group">
              <h3>Pebble colour</h3>
              <div className="pebble-color-grid">
                {PEBBLE_COLORS.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className="chip pebble-color-chip"
                    aria-pressed={pebbleColor === item.id}
                    onClick={() => {
                      setPebbleColor(item.id);
                      setLink('');
                    }}
                  >
                    <span
                      className="pebble-swatch"
                      style={{ backgroundColor: item.fill, borderColor: item.edge }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-open-when-field">
              <label htmlFor="pebble-word-input">
                One word or emoji ({charCount(pebbleWord)} / {MAX_PEBBLE_WORD_CHARS})
              </label>
              <input
                id="pebble-word-input"
                type="text"
                value={pebbleWord}
                onChange={(e) => {
                  setPebbleWord(limitChars(e.target.value, MAX_PEBBLE_WORD_CHARS));
                  setLink('');
                  setError('');
                }}
                placeholder="Breathe"
              />
            </div>

            <div className="custom-open-when-field">
              <label htmlFor="pebble-note-input">
                Optional note ({charCount(pebbleNote)} / {MAX_PEBBLE_NOTE_CHARS})
              </label>
              <input
                id="pebble-note-input"
                type="text"
                value={pebbleNote}
                onChange={(e) => {
                  setPebbleNote(limitChars(e.target.value, MAX_PEBBLE_NOTE_CHARS));
                  setLink('');
                }}
                placeholder="Found this calm stone and thought of you."
              />
            </div>

            {error && (
              <p className="write-error" role="alert">
                {error}
              </p>
            )}

            {!link ? (
              <button
                type="button"
                className="btn-primary"
                onClick={createPebbleLink}
                disabled={!pebbleWord.trim()}
              >
                <LinkIcon size={18} />
                Create link
              </button>
            ) : (
              renderLinkPanel('pebble')
            )}
          </section>
        )}

        {/* MODE 3: SEND A POSTCARD */}
        {writeMode === 'postcard' && (
          <section className="writer-panel">
            <div>
              <h2>Send a penguin postcard to {recipientName}</h2>
              <p>Pick an original illustration and write up to {MAX_POSTCARD_WORDS} words.</p>
            </div>

            <div className="template-group">
              <h3>Choose a penguin illustration</h3>
              <div className="postcard-art-grid">
                {POSTCARD_ARTS.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`postcard-art-option ${postcardArt === item.id ? 'is-selected' : ''}`}
                    aria-pressed={postcardArt === item.id}
                    onClick={() => {
                      setPostcardArt(item.id);
                      setLink('');
                    }}
                  >
                    <PostcardArt art={item.id} companion={companion?.id || 'sunshine'} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-open-when-field">
              <div className="postcard-counter-row">
                <label htmlFor="postcard-body-input">Short message</label>
                <span aria-live="polite">
                  {postcardWords} / {MAX_POSTCARD_WORDS} words
                </span>
              </div>
              <textarea
                id="postcard-body-input"
                className="letter-paper letter-prose postcard-textarea"
                rows={4}
                value={postcardBody}
                onChange={(e) => {
                  setPostcardBody(capWords(e.target.value, MAX_POSTCARD_WORDS));
                  setLink('');
                  setError('');
                }}
                placeholder="Just sending a cozy penguin wave across the miles today."
                spellCheck="true"
              />
            </div>

            <div className="custom-open-when-field">
              <label htmlFor="postcard-signoff-input">Optional sign-off</label>
              <input
                id="postcard-signoff-input"
                type="text"
                maxLength={48}
                value={postcardSignoff}
                onChange={(e) => {
                  setPostcardSignoff(limitChars(e.target.value, 48));
                  setLink('');
                }}
                placeholder={`Warmly, ${senderName}`}
              />
            </div>

            {error && (
              <p className="write-error" role="alert">
                {error}
              </p>
            )}

            {!link ? (
              <button
                type="button"
                className="btn-primary"
                onClick={createPostcardLink}
                disabled={!postcardBody.trim()}
              >
                <LinkIcon size={18} />
                Create link
              </button>
            ) : (
              renderLinkPanel('postcard')
            )}
          </section>
        )}

        {/* MODE 4: WRITE TO FUTURE ME (LOCAL ONLY) */}
        {writeMode === 'self' && (
          <section className="writer-panel">
            <div>
              <h2>Write to future me</h2>
              <p>
                Saved only on this device—never turned into a link. On a heavy day, one gentle note can wait for you before a letter.
              </p>
            </div>

            {selfSavedRecord ? (
              <div className="created-link-panel self-saved-box" role="status">
                <strong>Saved for future you.</strong>
                <p>
                  Written on {new Date(selfSavedRecord.created).toLocaleDateString()}. Stored only on this device under “Notes to myself”.
                </p>
                <div className="writer-share-actions">
                  <Link to="/letters#notes" className="btn-primary">
                    View Notes to myself
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setSelfSavedRecord(null)}
                  >
                    Write another note
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="letter-counter" aria-live="polite">
                  {selfWords} / {MAX_SELF_NOTE_WORDS} words
                </div>
                <textarea
                  className="letter-paper letter-prose writer-textarea"
                  aria-label="Note to future self"
                  value={selfBody}
                  onChange={(event) => {
                    setSelfBody(capWords(event.target.value, MAX_SELF_NOTE_WORDS));
                    setError('');
                  }}
                  placeholder="Dear future me, remember that hard days pass softly too…"
                  spellCheck="true"
                />
                {error && (
                  <p className="write-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSaveSelfNote}
                  disabled={!selfBody.trim()}
                >
                  <Bookmark size={18} />
                  Save note for future me
                </button>
              </>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}

