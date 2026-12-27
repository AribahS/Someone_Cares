import { useCallback, useEffect, useRef, useState } from 'react';
import { Smartphone, Snowflake } from 'lucide-react';
import CompanionFigure from './CompanionFigure';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';

const PARTICLE_COUNT = 180;
const makeParticles = () => Array.from({ length: PARTICLE_COUNT }, () => ({
  x: Math.random(), y: Math.random(), vx: 0, vy: 0, targetY: .78 + Math.random() * .16, radius: 1.2 + Math.random() * 2,
}));

function reducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
}

export default function SnowGlobe({ fullScreen = false }) {
  const { companion } = useCompanion();
  const active = companion || COMPANIONS.sunshine;
  const globeRef = useRef(null);
  const canvasRef = useRef(null);
  const particles = useRef(makeParticles());
  const mode = useRef('settled');
  const pointer = useRef(null);
  const timeout = useRef(null);
  const frame = useRef(0);
  const wakeRenderer = useRef(null);
  const sensorThrottle = useRef(0);
  const settleStartedAt = useRef(0);
  const [status, setStatus] = useState('The snow is resting quietly.');
  const [phoneMotion, setPhoneMotion] = useState(false);
  const [motionUnavailable, setMotionUnavailable] = useState(false);
  const [reduce, setReduce] = useState(reducedMotion);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const update = () => setReduce(query.matches);
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const globe = globeRef.current;
    if (!canvas || !globe) return;
    const bounds = globe.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(bounds.width * ratio) || canvas.height !== Math.round(bounds.height * ratio)) {
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);
    }
    const context = canvas.getContext('2d');
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, bounds.width, bounds.height);
    context.fillStyle = 'rgba(255,255,255,.9)';
    for (const flake of particles.current) {
      context.beginPath();
      context.arc(flake.x * bounds.width, flake.y * bounds.height, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }, []);

  const settle = useCallback((announce = true) => {
    clearTimeout(timeout.current);
    mode.current = reduce ? 'settled' : 'settling';
    if (reduce) {
      particles.current.forEach((flake) => {
        flake.y = 0.84 + Math.random() * 0.13;
        flake.vx = 0;
        flake.vy = 0;
      });
      draw();
    } else {
      settleStartedAt.current = performance.now();
      wakeRenderer.current?.();
    }
    if (announce) setStatus(reduce ? 'The snow has settled.' : 'The snow is settling.');
  }, [draw, reduce]);

  const swirl = useCallback((kickX = 0, kickY = 0) => {
    const wasSwirling = mode.current === 'swirling';
    mode.current = reduce ? 'scattered' : 'swirling';
    if (reduce) {
      particles.current.forEach((flake) => {
        flake.x = Math.min(.92, Math.max(.08, flake.x + (Math.random() - .5) * .5 + kickX * .12));
        flake.y = Math.min(.84, Math.max(.08, flake.y + (Math.random() - .5) * .55 + kickY * .12));
      });
      draw();
    } else {
      particles.current.forEach((flake) => {
        flake.vx += (Math.random() - .5) * .025 + kickX * .001;
        flake.vy += (Math.random() - .5) * .025 + kickY * .001 - .006;
      });
      wakeRenderer.current?.();
    }
    setStatus(reduce ? 'The snow is lifted and still.' : 'The snow is swirling gently.');
    if (!wasSwirling) {
      clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => settle(), 60_000);
    }
  }, [draw, reduce, settle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const render = () => {
      frame.current = 0;
      if (reduce) { draw(); return; }
      const bounds = globeRef.current?.getBoundingClientRect();
      if (!bounds) return;
      if (mode.current === 'swirling' || mode.current === 'settling') {
        const settling = mode.current === 'settling';
        particles.current.forEach((flake) => {
          if (settling) {
            flake.vy += (flake.targetY - flake.y) * .00016;
            flake.vx *= .94;
            flake.vy *= .94;
            flake.x += flake.vx;
            flake.y += flake.vy;
            if (Math.abs(flake.targetY - flake.y) < .009 && Math.abs(flake.vy) < .0008) {
              flake.y = flake.targetY;
              flake.vx = 0;
              flake.vy = 0;
            }
          } else {
            flake.vy += .00003;
            flake.vx *= .992;
            flake.vy *= .992;
            flake.x += flake.vx;
            flake.y += flake.vy;
            if (flake.x < .025 || flake.x > .975) flake.vx *= -.7;
            if (flake.y > .94) { flake.y = .94; flake.vy *= -.22; }
            if (flake.y < .02) { flake.y = .02; flake.vy = Math.abs(flake.vy) * .5; }
          }
          flake.x = Math.min(.98, Math.max(.02, flake.x));
        });
        if (settling && performance.now() - settleStartedAt.current > 5200) {
          particles.current.forEach((flake) => { flake.y = flake.targetY; flake.vx = 0; flake.vy = 0; });
        }
        if (settling && particles.current.every((flake) => Math.abs(flake.targetY - flake.y) < .009 && Math.abs(flake.vx) < .0008 && Math.abs(flake.vy) < .0008)) {
          mode.current = 'settled';
          setStatus('The snow has settled.');
        }
      }
      draw();
      if (mode.current !== 'settled' && mode.current !== 'scattered') frame.current = requestAnimationFrame(render);
    };
    wakeRenderer.current = () => { if (!frame.current) frame.current = requestAnimationFrame(render); };
    const onVisibilityChange = () => {
      if (document.hidden) { if (frame.current) cancelAnimationFrame(frame.current); frame.current = 0; }
      else if (mode.current !== 'settled' && mode.current !== 'scattered') wakeRenderer.current?.();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    const observer = new ResizeObserver(() => draw());
    if (globeRef.current) observer.observe(globeRef.current);
    draw();
    if (!reduce && mode.current !== 'settled' && mode.current !== 'scattered') wakeRenderer.current();
    return () => { cancelAnimationFrame(frame.current); frame.current = 0; wakeRenderer.current = null; observer.disconnect(); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, [draw, reduce]);

  useEffect(() => () => clearTimeout(timeout.current), []);

  useEffect(() => {
    if (!phoneMotion) return undefined;
    const onMotion = (event) => {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;
      const now = Date.now();
      const magnitude = Math.hypot(acceleration.x || 0, acceleration.y || 0, acceleration.z || 0);
      if (magnitude > 13 && now - sensorThrottle.current > 220) {
        sensorThrottle.current = now;
        swirl((acceleration.x || 0) / 15, (acceleration.y || 0) / 15);
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [phoneMotion, swirl]);

  const enablePhoneMotion = async () => {
    setMotionUnavailable(false);
    const Motion = window.DeviceMotionEvent;
    const needsPermission = typeof Motion?.requestPermission === 'function';
    const touchDevice = (navigator.maxTouchPoints || 0) > 0 || window.matchMedia?.('(pointer: coarse)').matches;
    if (!Motion || (!touchDevice && !needsPermission)) {
      setMotionUnavailable(true);
      setStatus('Drag the globe to swirl the snow.');
      return;
    }
    if (needsPermission) {
      try {
        const permission = await Motion.requestPermission();
        if (permission !== 'granted') { setMotionUnavailable(true); return; }
      } catch { setMotionUnavailable(true); return; }
    }
    setPhoneMotion(true);
    setStatus('Shake gently to wake the snow.');
  };

  const onPointerDown = (event) => {
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Optional capture. */ }
    swirl();
  };
  const onPointerMove = (event) => {
    if (pointer.current?.id !== event.pointerId) return;
    const deltaX = event.clientX - pointer.current.x;
    const deltaY = event.clientY - pointer.current.y;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (Math.abs(deltaX) + Math.abs(deltaY) > 1) swirl(deltaX, deltaY);
  };

  return <section className={`snow-globe-section ${fullScreen ? 'full-snow-globe-section' : ''}`} aria-label={fullScreen ? 'Snow globe experience' : 'Snow globe experience'}>
    {!fullScreen && <div><h2 id="snow-globe-heading">A snow-globe moment</h2><p>Drag through the snow, or invite it to swirl on your phone.</p></div>}
    <div ref={globeRef} className={`snow-globe companion-${active.id}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={()=>{pointer.current=null}} onPointerCancel={()=>{pointer.current=null}} onLostPointerCapture={()=>{pointer.current=null}} role="img" aria-label="A snow globe with your penguin and falling snow">
      <div className="snow-globe-glow"/><CompanionFigure companion={active.id} size={126} interactive={false} className="snow-globe-penguin"/><canvas ref={canvasRef} className="snow-globe-canvas" aria-hidden="true"/><div className="snow-globe-base" aria-hidden="true"/>
    </div>
    {fullScreen ? <p className="snow-globe-status fullscreen-globe-hint">Drag to swirl the snow.</p> : <p className="snow-globe-status" aria-live="polite">{status}</p>}
    <div className="snow-globe-actions"><button type="button" className="btn-primary" onClick={phoneMotion?()=>{setPhoneMotion(false);setStatus('Phone shake paused.');}:enablePhoneMotion}><Smartphone size={18}/>{phoneMotion?'Stop phone shake':'Shake with my phone'}</button><button type="button" className="btn-secondary" onClick={()=>settle()}><Snowflake size={18}/>Settle</button></div>
    {!fullScreen && motionUnavailable&&<p className="snow-globe-status" role="status">Phone motion is unavailable here. You can still drag the globe.</p>}
  </section>;
}
