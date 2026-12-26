import { useNavigate } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import CompanionFigure from '../components/CompanionFigure';

export default function PickCompanionScreen(){const navigate=useNavigate();const{companion,pickCompanion}=useCompanion();const{mode}=useTheme();return <main className="pick-room" data-companion={companion?.id||'sunshine'} data-mode={mode}><div className="pick-lights"><i/><i/><i/><i/><i/></div><h1>Choose your companion</h1><p>One shared, gentle world. Choose who will sit with you.</p><div className="pick-cards">{Object.values(COMPANIONS).map(c=>{const Icon=c.id==='sunshine'?Sun:Moon;return <article key={c.id} data-companion={c.id} className={`pick-card ${c.id}`}><Icon size={32} className="pick-symbol"/><CompanionFigure companion={c.id} size={150} interactive={false}/><h2>{c.name}</h2><p>{c.id==='sunshine'?'A little sunshine for every kind of day.':'A gentle glow for the quieter hours.'}</p><button className="btn-primary" onClick={()=>{pickCompanion(c.id);navigate('/home',{replace:true})}}>Continue with {c.name}</button></article>})}</div></main>}
