import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, PenLine, MessageCircleHeart, Wind, Volume2, VolumeX, Sun, Moon, ArrowLeftRight, Settings, ArrowLeft } from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import { sfx, isSoundEnabled, toggleSound } from '../utils/sound';
import CompanionFigure from './CompanionFigure';
import { useOutfits } from '../context/OutfitContext';

const ITEMS=[{to:'/home',label:'Home',icon:Home},{to:'/letters',label:'Letters',icon:BookOpen},{to:'/write',label:'Write',icon:PenLine},{to:'/listen',label:'Listen',icon:MessageCircleHeart},{to:'/calm',label:'Calm',icon:Wind}];
export default function AppShell({children, minimal=false, backTo='/home', hideTabsOnDesktop=false}) {
 const navigate=useNavigate(), location=useLocation(); const {companion,resetCompanion}=useCompanion(); const {mode,toggleMode}=useTheme(); const [soundOn,setSoundOn]=useState(isSoundEnabled()); const [settingsOpen,setSettingsOpen]=useState(false);
 const settingsRef=useRef(null);
 const [navNotice,setNavNotice]=useState('');
 useEffect(()=>{if(!settingsOpen)return undefined;const onPointerDown=event=>{if(!settingsRef.current?.contains(event.target))setSettingsOpen(false)};const onKeyDown=event=>{if(event.key==='Escape'){setSettingsOpen(false);settingsRef.current?.querySelector('button[aria-label="Settings"]')?.focus()}};document.addEventListener('pointerdown',onPointerDown);document.addEventListener('keydown',onKeyDown);return()=>{document.removeEventListener('pointerdown',onPointerDown);document.removeEventListener('keydown',onKeyDown)}},[settingsOpen]);
 const {preferences:outfitPreferences,updatePreferences:updateOutfitPreferences}=useOutfits();
 const visibleItems=ITEMS;
 const active=companion||COMPANIONS.sunshine, home=location.pathname==='/home';
 const page=location.pathname==='/read'||location.pathname.startsWith('/read/')||location.pathname.startsWith('/kept/')?'reader':location.pathname.slice(1);
 const title=({letters:'Letters',write:'Write & send',listen:'Listen',reply:'Write back',names:'Names',calm:'Calm',reader:'A letter for you',about:'About and privacy',open:'A letter for you'})[page];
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
    <Link to="/home" className="brand" onClick={()=>setNavNotice(location.pathname==='/home'?'Home is open.':'')}><CompanionFigure companion={active.id} size={30} interactive={false}/><span>Someone Cares</span></Link>
    <nav className="desktop-tabs" aria-label="Primary navigation">{visibleItems.map(({to,label,icon:Icon})=><NavLink key={to} to={to} onClick={()=>{sfx.click();setNavNotice(location.pathname===to?`${label} is open.`:'')}}><Icon size={17}/>{label}</NavLink>)}</nav>
    <div className="header-tools">
        <button aria-label={soundOn?'Turn sound off':'Turn sound on'} aria-pressed={soundOn} onClick={()=>{setSoundOn(toggleSound());setSettingsOpen(false)}}>{soundOn?<Volume2/>:<VolumeX/>}</button>
        <button aria-label={mode==='night'?'Switch to day':'Switch to night'} aria-pressed={mode==='night'} onClick={()=>{toggleMode();setSettingsOpen(false)}}>{mode==='night'?<Sun/>:<Moon/>}</button>
        <button aria-label="Change companion" onClick={()=>{setSettingsOpen(false);resetCompanion();navigate('/pick-companion')}}><ArrowLeftRight/></button>
      <div className="settings-wrap" ref={settingsRef}><button aria-label="Settings" aria-expanded={settingsOpen} onClick={()=>setSettingsOpen(value=>!value)}><Settings/></button>{settingsOpen&&<div className="settings-menu"><button className="settings-menu-item" onClick={()=>{setSettingsOpen(false);navigate('/names')}}>Names</button><Link to="/about" className="settings-menu-item" onClick={()=>setSettingsOpen(false)}>About and privacy</Link><button className="settings-menu-item" onClick={()=>{setSettingsOpen(false);navigate('/')}}>Start screen</button><label className="settings-outfits"><input type="checkbox" checked={outfitPreferences.enabled} onChange={event=>{updateOutfitPreferences({enabled:event.target.checked});setSettingsOpen(false)}}/>Outfits</label></div>}</div>
    </div>
    </>}
   </header>
   <main className={`scene-main ${home?'home-main':''} ${minimal?'minimal-main':''}`}>
    {home ? children : minimal ? <div className="minimal-content">{children}</div> : <><div className="ice-strip"><h1>{title}</h1><span>Take your time. You are welcome here.</span></div><section className="room-floor"><div className="content-wrap">{children}</div></section></>}
   </main>
   <nav className={`mobile-tabs ${minimal?'minimal-tabs':''} ${hideTabsOnDesktop?'hide-tabs-on-desktop':''}`} aria-label="Bottom navigation" style={{gridTemplateColumns:`repeat(${visibleItems.length},1fr)`}}>{visibleItems.map(({to,label,icon:Icon})=><NavLink key={to} to={to} onClick={()=>{sfx.click();setNavNotice(location.pathname===to?`${label} is open.`:'')}}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
   <span className="sr-only" role="status" aria-live="polite">{navNotice}</span>
 </div>
}
