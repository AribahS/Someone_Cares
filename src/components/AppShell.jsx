import { useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, PenLine, Wind, Volume2, VolumeX, Sun, Moon, ArrowLeftRight, Settings, ArrowLeft } from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import { sfx, isSoundEnabled, toggleSound } from '../utils/sound';
import CompanionFigure from './CompanionFigure';
import { useOutfits } from '../context/OutfitContext';

const ITEMS=[{to:'/home',label:'Home',icon:Home},{to:'/letters',label:'Letters',icon:BookOpen},{to:'/write',label:'Write',icon:PenLine},{to:'/calm',label:'Calm',icon:Wind}];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

function BirthdayFields({label,value,onChange}) {
 const [savedMonth,savedDay]=value?value.split('-'):['',''];
 const [month,setMonth]=useState(savedMonth);
 const [day,setDay]=useState(savedDay);
 const days=month?new Date(2000,Number(month),0).getDate():31;
 const saveDate=(nextMonth,nextDay)=>{
  if(!nextMonth||!nextDay){onChange('');return;}
  const maximum=new Date(2000,Number(nextMonth),0).getDate();
  const adjusted=String(Math.min(Number(nextDay),maximum)).padStart(2,'0');
  setDay(adjusted);
  onChange(`${nextMonth}-${adjusted}`);
 };
 return <fieldset className="settings-birthday"><legend>{label}</legend><div className="settings-date-row">
  <select aria-label={`${label} month`} value={month} onChange={e=>{const next=e.target.value;setMonth(next);if(!next){setDay('');onChange('')}else if(day)saveDate(next,day)}}><option value="">Month</option>{MONTHS.map((name,index)=><option key={name} value={String(index+1).padStart(2,'0')}>{name}</option>)}</select>
  <select aria-label={`${label} day`} value={day} onChange={e=>{const next=e.target.value;setDay(next);if(month&&next)saveDate(month,next);else onChange('')}}><option value="">Day</option>{Array.from({length:days},(_,index)=>String(index+1).padStart(2,'0')).map(number=><option key={number} value={number}>{Number(number)}</option>)}</select>
 </div></fieldset>;
}

export default function AppShell({children, minimal=false, backTo='/home'}) {
 const navigate=useNavigate(), location=useLocation(); const {companion,resetCompanion}=useCompanion(); const {mode,toggleMode}=useTheme(); const [soundOn,setSoundOn]=useState(isSoundEnabled()); const [settingsOpen,setSettingsOpen]=useState(false);
 const {preferences:outfitPreferences,updatePreferences:updateOutfitPreferences}=useOutfits();
 const visibleItems=ITEMS;
 const active=companion||COMPANIONS.sunshine, home=location.pathname==='/home';
 const page=location.pathname.startsWith('/read/')||location.pathname.startsWith('/kept/')?'reader':location.pathname.slice(1);
 const title=({letters:'Letters',write:'Write & send',reply:'Write back',names:'Names',calm:'Calm',reader:'A letter for you',about:'About and privacy',open:'A letter for you'})[page];
 return <div className={`app-shell page-${page}`} data-companion={active.id} data-mode={mode}>
   <div className="aurora" aria-hidden="true"><i/><i/></div>
   <header className={`site-header ${minimal?'minimal-header':''}`}>
    {minimal ? <>
      <button className="minimal-back" aria-label="Back" onClick={()=>navigate(backTo)}><ArrowLeft size={21}/></button>
      <div className="header-tools">
        <button aria-label={soundOn?'Turn sound off':'Turn sound on'} aria-pressed={soundOn} onClick={()=>setSoundOn(toggleSound())}>{soundOn?<Volume2/>:<VolumeX/>}</button>
        <button aria-label={mode==='night'?'Switch to day':'Switch to night'} aria-pressed={mode==='night'} onClick={toggleMode}>{mode==='night'?<Sun/>:<Moon/>}</button>
      </div>
    </> : <>
    <Link to="/home" className="brand"><CompanionFigure companion={active.id} size={30} interactive={false}/><span>Someone Cares</span></Link>
    <nav className="desktop-tabs" aria-label="Primary navigation">{visibleItems.map(({to,label,icon:Icon})=><NavLink key={to} to={to} onClick={()=>sfx.click()}><Icon size={17}/>{label}</NavLink>)}</nav>
    <div className="header-tools">
      <button aria-label={soundOn?'Turn sound off':'Turn sound on'} aria-pressed={soundOn} onClick={()=>setSoundOn(toggleSound())}>{soundOn?<Volume2/>:<VolumeX/>}</button>
      <button aria-label={mode==='night'?'Switch to day':'Switch to night'} aria-pressed={mode==='night'} onClick={toggleMode}>{mode==='night'?<Sun/>:<Moon/>}</button>
      <button aria-label="Change companion" onClick={()=>{resetCompanion();navigate('/pick-companion')}}><ArrowLeftRight/></button>
      <div className="settings-wrap"><button aria-label="Settings" aria-expanded={settingsOpen} onClick={()=>setSettingsOpen(value=>!value)}><Settings/></button>{settingsOpen&&<div className="settings-menu"><button onClick={()=>{setSettingsOpen(false);navigate('/names')}}>Names</button><label className="settings-outfits"><input type="checkbox" checked={outfitPreferences.enabled} onChange={event=>updateOutfitPreferences({enabled:event.target.checked})}/>Outfits</label><BirthdayFields label="My birthday" id="my-birthday" value={outfitPreferences.myBirthday} onChange={myBirthday=>updateOutfitPreferences({myBirthday})}/><BirthdayFields label="Their birthday" id="their-birthday" value={outfitPreferences.theirBirthday} onChange={theirBirthday=>updateOutfitPreferences({theirBirthday})}/></div>}</div>
    </div>
    </>}
   </header>
   <main className={`scene-main ${home?'home-main':''} ${minimal?'minimal-main':''}`}>
    {home ? children : minimal ? <div className="minimal-content">{children}</div> : <><div className="ice-strip"><h1>{title}</h1><span>Take your time. You are welcome here.</span></div><section className="room-floor"><div className="content-wrap">{children}</div></section></>}
   </main>
   <nav className={`mobile-tabs ${minimal?'minimal-tabs':''}`} aria-label="Bottom navigation" style={{gridTemplateColumns:`repeat(${visibleItems.length},1fr)`}}>{visibleItems.map(({to,label,icon:Icon})=><NavLink key={to} to={to} onClick={()=>sfx.click()}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
 </div>
}
