import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Copy, Heart, Link as LinkIcon, Share2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useCompanion } from '../context/CompanionContext';
import { countWords, createLetterPayload, decodeLetter, envelopeColor, getLetterUrl, letterPaperColor, MAX_LETTER_WORDS, waxColor } from '../utils/letterLink';
import { getNames, saveNames } from '../utils/personNames';
import { keepWrittenLetter } from '../utils/writtenLetters';

export default function ReplyLetterScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const original = useMemo(() => decodeLetter(location.hash.slice(1)), [location.hash]);
  const savedNames = getNames();
  const myName = savedNames?.you || original?.to || '';
  const otherName = original?.from || savedNames?.other || '';
  const { companion } = useCompanion();
  const [body, setBody] = useState(() => `Dear ${otherName},\n\n`);
  const [paper, setPaper] = useState(companion?.id === 'moonlight' ? 'blush' : 'white');
  const [envelope, setEnvelope] = useState(() => companion?.id === 'moonlight' ? 'rose' : 'blue');
  const [wax, setWax] = useState('gold');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const words = countWords(body);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (original && !getNames()) saveNames(original.to, original.from);
  }, [original]);

  const createLink = () => {
    if (!body.trim() || words > MAX_LETTER_WORDS) return;
    const payload = createLetterPayload({ to: otherName, from: myName, occasion: 'Reply', paper, envelope, wax, body });
    const nextLink = getLetterUrl(payload);
    keepWrittenLetter(payload, new URL(nextLink).hash.slice(1));
    setLink(nextLink);
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(link); setStatus('Link copied.'); }
    catch { setStatus('Copy is unavailable here. Select the link above to copy it.'); }
  };
  const shareLink = async () => {
    if (!canShare) { setStatus('The share sheet is available on supported phones. You can copy the link on this device.'); return; }
    try { await navigator.share({ title: `A letter for ${otherName}`, text: 'A letter for you', url: link }); setStatus('Share sheet opened.'); }
    catch (error) { if (error.name !== 'AbortError') setStatus('Sharing is unavailable on this device.'); }
  };

  if (!original) return <AppShell minimal backTo="/letters"><section className="broken-letter letter-paper"><h2>Open a letter first</h2><p>This reply needs the original letter link.</p></section></AppShell>;

  return <AppShell minimal backTo={`/open#${location.hash.slice(1)}`}><section className="reply-screen">
    <h1>Reply to {otherName}</h1>
    <div className="reply-editor">
      <div className="reply-counter" aria-live="polite">{words} / {MAX_LETTER_WORDS} words</div>
      <textarea className="reply-textarea" aria-label="Reply text" value={body} onChange={event=>{setBody(event.target.value);setLink('');setStatus('');}} spellCheck="true" />
      <div className="reply-signature">With care,<br/><strong>{myName}</strong></div>
    </div>
    <details className="reply-customize">
      <summary>Change paper and envelope</summary>
      <div className="letter-style-options">
        <fieldset><legend>Paper</legend>{[['cream','Cream'],['white','Snow white'],['blush','Blush']].map(([value,label])=><button key={value} className="chip" aria-pressed={paper===value} onClick={()=>setPaper(value)}>{label}</button>)}</fieldset>
        <fieldset><legend>Envelope</legend>{[['rose','Rose'],['blue','Glacier blue'],['cream','Cream']].map(([value,label])=><button key={value} className="chip" aria-pressed={envelope===value} onClick={()=>setEnvelope(value)}>{label}</button>)}</fieldset>
        <fieldset><legend>Wax</legend>{[['gold','Amber gold'],['rose','Rose'],['sky','Sky']].map(([value,label])=><button key={value} className="chip" aria-pressed={wax===value} onClick={()=>setWax(value)}>{label}</button>)}</fieldset>
      </div>
      <div className="reply-envelope-preview" style={{ background: envelopeColor(envelope), '--wax-color': waxColor(wax), '--paper-color': letterPaperColor(paper) }}><i/><span>{otherName}</span></div>
    </details>
    {link ? <div className="reply-link-result"><label htmlFor="reply-link">Your reply link</label><textarea id="reply-link" value={link} readOnly rows={2} onFocus={event=>event.target.select()}/><p>{link.length.toLocaleString()} characters{link.length>2500?' · Some chat apps may cut long links off.':''}</p><div className="reply-actions"><button className="btn-primary" onClick={copyLink}><Copy size={17}/>Copy link</button><button className="btn-secondary" onClick={shareLink}><Share2 size={17}/>Share</button></div>{status&&<p role="status">{status}</p>}<p className="link-note"><Heart size={15}/> This reply travels inside its link.</p><button className="btn-secondary" onClick={()=>navigate('/letters')}>Back to letters</button></div> : <button className="btn-primary reply-create" onClick={createLink} disabled={!body.trim()||words>MAX_LETTER_WORDS}><LinkIcon size={18}/>Create link</button>}
  </section></AppShell>;
}


