import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, UsersRound } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useCompanion } from '../context/CompanionContext';
import { getNames, saveNames } from '../utils/personNames';

export default function NamesScreen() {
  const existing = getNames();
  const [you, setYou] = useState(existing?.you || '');
  const [other, setOther] = useState(existing?.other || '');
  const [error, setError] = useState('');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { companion } = useCompanion();
  const requested = params.get('next');
  const next = ['/home', '/write', '/letters', '/calm'].includes(requested) ? requested : '/home';
  const submit = (event) => {
    event.preventDefault();
    const saved = saveNames(you, other);
    if (!saved) { setError('Please enter both names.'); return; }
    if (!companion) navigate(`/pick-companion?next=${encodeURIComponent(next)}`, { replace: true });
    else navigate(next, { replace: true });
  };

  return <AppShell><section className="names-card">
    <UsersRound size={30} aria-hidden="true" />
    <h2>Who is this letter for?</h2>
    <p>What should we call you? Who are you writing to?</p>
    <form onSubmit={submit}>
      <label htmlFor="your-name">What should we call you?</label>
      <input id="your-name" maxLength={20} value={you} onChange={event => { setYou(event.target.value); setError(''); }} autoComplete="given-name" required />
      <label htmlFor="other-name">Who are you writing to?</label>
      <input id="other-name" maxLength={20} value={other} onChange={event => { setOther(event.target.value); setError(''); }} required />
      {error && <p className="write-error" role="alert">{error}</p>}
      <button className="btn-primary" type="submit">Save names <ArrowRight size={17}/></button>
    </form>
  </section></AppShell>;
}
