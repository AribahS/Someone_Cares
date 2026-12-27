import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Heart, Wind } from 'lucide-react';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { classify, THEME_FEELING } from '../utils/listenMatcher';
import { generic, heavy, listenStatus, openings, themes } from '../data/listenLines';

const chips = [
  ['My day', 'day'], ['Something is bothering me', 'bothering'],
  ['Something good happened', 'good'], ['I just need to say it', 'say'],
];

function useLineBag() {
  const bags = useRef({});
  const recent = useRef({});
  return useCallback((key, lines) => {
    if (!bags.current[key]?.length) {
      const avoided = new Set(recent.current[key] || []);
      const fresh = lines.filter((line) => !avoided.has(line));
      const pool = fresh.length ? fresh : lines;
      bags.current[key] = [...pool].sort(() => Math.random() - 0.5);
    }
    const line = bags.current[key].pop();
    recent.current[key] = [...(recent.current[key] || []), line].slice(-3);
    return line;
  }, []);
}

export default function ListenScreen() {
  const { companion } = useCompanion();
  const active = companion || COMPANIONS.sunshine;
  const navigate = useNavigate();
  const textareaRef = useRef(null);
  const logRef = useRef(null);
  const timerRef = useRef(0);
  const sequence = useRef(0);
  const turnRef = useRef(0);
  const draw = useLineBag();
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [hug, setHug] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [heavyTurn, setHeavyTurn] = useState(false);
  const [lastFeeling, setLastFeeling] = useState(null);
  const reducedMotion = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);

  const appendPenguin = useCallback((text) => {
    const id = ++sequence.current;
    setMessages((items) => [...items, { id, role: 'penguin', text }]);
  }, []);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);
  useEffect(() => {
    const clearOnPageHide = () => { setDraft(''); setMessages([]); setThinking(false); };
    window.addEventListener('pagehide', clearOnPageHide);
    return () => window.removeEventListener('pagehide', clearOnPageHide);
  }, []);
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, thinking]);

  const askOpening = (key) => {
    appendPenguin(openings[key]);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const reply = (text, turn) => {
    const result = classify(text);
    if (result.heavy) {
      setHeavyTurn(true);
      setLastFeeling(null);
      return { lines: [draw('heavy', heavy)], heavy: true };
    }
    setHeavyTurn(false);
    const mainTheme = result.themes[0]?.id;
    setLastFeeling(THEME_FEELING[result.themes[0]?.id] || null);
    if (result.intent === 'thanks') return { lines: [draw('thanks', generic.thanks)], heavy: false };
    if (result.intent === 'advice') return { lines: [draw('advice', generic.advice)], heavy: false };
    if (result.intent === 'short') return { lines: [draw('short', generic.short)], heavy: false };
    const pool = themes[mainTheme] || generic;
    const lines = [draw(`${mainTheme || 'generic'}-ack`, pool.acknowledgements)];
    if (turn === 1) lines.push(draw(`${mainTheme || 'generic'}-follow`, pool.followUps));
    else if (turn === 2 || turn > 5 && turn % 3 === 0) lines.push(draw(`${mainTheme || 'generic'}-close`, pool.closers));
    else if (turn % 2 === 1) lines.push(draw(`${mainTheme || 'generic'}-follow`, pool.followUps));
    return { lines, heavy: false };
  };

  const send = () => {
    const text = draft.trim();
    if (!text || thinking || clearing) return;
    const id = ++sequence.current;
    setMessages((items) => [...items, { id, role: 'user', text }]);
    setDraft('');
    turnRef.current += 1;
    const turn = turnRef.current;
    const result = classify(text);
    const response = reply(text, turn);
    setThinking(true);
    timerRef.current = window.setTimeout(() => {
      setThinking(false);
      response.lines.forEach(appendPenguin);
      if (!result.heavy && turn >= 2 && !showOptions) setShowOptions(true);
    }, reducedMotion ? 0 : 700 + Math.random() * 400);
  };

  const letGo = () => {
    if (thinking || clearing) return;
    if (reducedMotion) { resetConversation(); return; }
    setClearing(true);
    window.setTimeout(resetConversation, 900);
  };

  const resetConversation = () => {
    setDraft(''); setMessages([]);
    setThinking(false); setClearing(false); setShowOptions(false); setHeavyTurn(false); setLastFeeling(null);
    turnRef.current = 0; sequence.current = 0;
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const hugOnce = () => {
    setHug(true);
    appendPenguin(listenStatus.hug);
    window.setTimeout(() => setHug(false), 1000);
  };

  const openLetter = () => lastFeeling
    ? navigate('/read', { state: { feeling: lastFeeling } })
    : navigate('/letters');

  return (
    <AppShell>
      <section className={`listen-page${messages.length === 0 ? ' listen-start' : ''}`} aria-label="Listen with the penguin">
        <div className="listen-welcome">
          <CompanionFigure companion={active.id} size={128} interactive={false} mood={hug ? 'hug' : 'listening'} className="listen-figure" />
          <p>{messages.length === 0 ? listenStatus.welcome : listenStatus.listening.replace('{name}', active.name)}</p>
        </div>
        <div className={`listen-log ${clearing ? 'listen-clearing' : ''}`} role="log" aria-live="polite" aria-relevant="additions text" ref={logRef}>
          {messages.map((message) => <div className={`listen-bubble listen-${message.role}`} key={message.id}>{message.role === 'penguin' && <span className="listen-speaker">{active.name}</span>}{message.text}</div>)}
          {thinking && <div className="listen-bubble listen-penguin-message listen-thinking" aria-label={`${active.name} is listening`}><i/><i/><i/></div>}
          {messages.length === 0 && !thinking && <div className="listen-chips" aria-label="Conversation starters">{chips.map(([label, key]) => <button type="button" className="btn-secondary" key={key} onClick={() => askOpening(key)}>{label}</button>)}</div>}
          {showOptions && !heavyTurn && <aside className="listen-options" aria-label="A few quiet options">
            <button type="button" className="btn-secondary" onClick={openLetter}><BookOpen size={17}/>Read a letter</button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/calm')}><Wind size={17}/>Breathe with me</button>
            <button type="button" className="btn-secondary" onClick={hugOnce}><Heart size={17}/>A hug</button>
          </aside>}
        </div>
        <div className="listen-compose">
          <label className="sr-only" htmlFor="listen-input">Write to {active.name}</label>
          <textarea id="listen-input" ref={textareaRef} value={draft} maxLength={1000} rows={3} spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="sentences" data-gramm="false" placeholder="Write whatever is on your mind" onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); send(); } }}/>
          <div className="listen-compose-actions">
            <span className="listen-counter" aria-live="polite">{draft.length > 800 ? `${draft.length} / 1000` : ''}</span>
            <button type="button" className="btn-primary" disabled={!draft.trim() || thinking || clearing} onClick={send}>Tell {active.name}</button>
            <button type="button" className="btn-secondary" disabled={thinking || clearing || messages.length === 0 && !draft} onClick={letGo}>Let it go</button>
          </div>
          <small className="listen-privacy">What you type here isn't saved or sent.</small>
        </div>
      </section>
    </AppShell>
  );
}
