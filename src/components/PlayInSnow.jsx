import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RotateCcw, Snowflake } from 'lucide-react';
import CompanionFigure from './CompanionFigure';
import { sfx } from '../utils/sound';

const FLAKE_COUNTS = { light: 26, medium: 95, heavy: 220 };
const REDUCED_FLAKE_COUNTS = { light: 10, medium: 32, heavy: 68 };

const makeFlake = (w, h, y = Math.random() * h) => ({
  x: Math.random() * w,
  y,
  r: 1.0 + Math.random() * 2.2,
  vy: 14 + Math.random() * 26,
  vx: -6 + Math.random() * 12,
  depth: Math.random() > 0.72,
});

const SNOWMAN_STEP_LINES = {
  1: 'Snowman started again — tap to build!',
  2: 'Added the middle!',
  3: 'Now a head!',
  4: 'Hat and scarf — all bundled up!',
};

const PENGUIN_LINES = ['Hi!', 'Brr!', 'Nice snow!'];

function SnowmanGraphic({ step = 4 }) {
  return (
    <svg viewBox="0 0 88 128" width="88" height="128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="44" cy="121" rx="34" ry="6" fill="#192e45" opacity="0.22" />
      {/* Step 1+: Base */}
      {step >= 1 && (
        <circle cx="44" cy="92" r="30" fill="#f7fcff" stroke="#d3e5f2" strokeWidth="2" />
      )}
      {/* Step 2+: Middle */}
      {step >= 2 && (
        <g>
          <circle cx="44" cy="58" r="22" fill="#fbfdff" stroke="#d3e5f2" strokeWidth="2" />
          <circle cx="44" cy="53" r="2" fill="#446280" />
          <circle cx="44" cy="63" r="2" fill="#446280" />
        </g>
      )}
      {/* Step 3+: Head */}
      {step >= 3 && (
        <g>
          <circle cx="44" cy="30" r="16" fill="#ffffff" stroke="#d3e5f2" strokeWidth="2" />
          <circle cx="39" cy="28" r="2" fill="#263951" />
          <circle cx="49" cy="28" r="2" fill="#263951" />
          <path d="M44 31l-9 3.5 9 3.5z" fill="#ef9d40" />
        </g>
      )}
      {/* Step 4: Hat and scarf */}
      {step >= 4 && (
        <g>
          <rect x="27" y="13" width="34" height="5" rx="2.5" fill="#416f9e" />
          <rect x="33" y="1" width="22" height="14" rx="3" fill="#416f9e" />
          <path d="M26 42q18 10 36 0v8q-18 10-36 0z" fill="#bc527f" />
          <rect x="49" y="46" width="8" height="22" rx="3" fill="#bc527f" />
        </g>
      )}
    </svg>
  );
}

export default function PlayInSnow({ chosen }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const frameRef = useRef(0);
  const lastTimeRef = useRef(0);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

  const flakesRef = useRef([]);
  const ridgeRef = useRef(Array(90).fill(0));
  const pointerRef = useRef(null);
  const hoverRef = useRef(null);
  const puffsRef = useRef([]);
  const snowballsRef = useRef([]);
  const trailRef = useRef([]);
  const snowfallRef = useRef('medium');

  const bubbleTimerRef = useRef(0);
  const hugTimerRef = useRef(0);
  const effectTimerRef = useRef(0);
  const wobbleTimerRef = useRef(0);
  const dragRef = useRef(null);
  const snowmanDragRef = useRef(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
  );
  const [snowfall, setSnowfall] = useState('medium');
  const [hugging, setHugging] = useState(false);
  const [wobbling, setWobbling] = useState(false);
  const [snowmanStep, setSnowmanStep] = useState(4);
  const [snowmanPos, setSnowmanPos] = useState({ x: 0.5, y: 0 });
  const [draggingSnowman, setDraggingSnowman] = useState(false);

  const [speech, setSpeech] = useState('The snow is soft and quiet.');
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [speechSide, setSpeechSide] = useState('');

  const [positions, setPositions] = useState({
    left: { x: 0.25, y: 0 },
    right: { x: 0.75, y: 0 },
  });
  const [dragging, setDragging] = useState('');
  const [sliding, setSliding] = useState('');
  const [hopping, setHopping] = useState('');
  const [hitWobble, setHitWobble] = useState('');

  const [interactionCount, setInteractionCount] = useState(0);
  const [ridgeVersion, setRidgeVersion] = useState(0);
  const [snowballCount, setSnowballCount] = useState(0);

  const positionsRef = useRef(positions);
  useEffect(() => {
    positionsRef.current = positions;
  }, [positions]);

  const other = chosen.id === 'sunshine' ? 'moonlight' : 'sunshine';
  const names = { sunshine: 'Sunshine', moonlight: 'Moonlight' };

  const speak = useCallback((line, side = '') => {
    clearTimeout(bubbleTimerRef.current);
    setSpeech(line);
    setSpeechSide(side);
    setBubbleVisible(true);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleVisible(false), 2800);
  }, []);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const onChange = () => setReduced(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      sizeRef.current = {
        width: rect.width,
        height: rect.height,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      };
      setSize({ width: rect.width, height: rect.height });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleVisible(false), 4000);
    return () => {
      observer.disconnect();
      clearTimeout(bubbleTimerRef.current);
      clearTimeout(hugTimerRef.current);
      clearTimeout(effectTimerRef.current);
      clearTimeout(wobbleTimerRef.current);
    };
  }, []);

  const setFlakeCount = useCallback((level) => {
    snowfallRef.current = level;
    setSnowfall(level);
    setInteractionCount((c) => c + 1);
  }, []);

  const handleSnowballHit = useCallback(
    (x, y) => {
      const { width, height } = sizeRef.current;
      if (!width || !height) return;
      const ridgeTop = height * 0.86;
      const penguinW = width <= 640 ? 112 : 128;
      const penguinH = width <= 640 ? 130 : 148;

      for (const side of ['left', 'right']) {
        const px = positionsRef.current[side].x * width;
        const py = ridgeTop - penguinH - positionsRef.current[side].y;
        if (Math.abs(x - px) <= penguinW * 0.55 && y >= py && y <= py + penguinH) {
          setHitWobble(side);
          setInteractionCount((c) => c + 1);
          speak('Boop! Fluffy snow!', side);
          sfx.squeak();
          clearTimeout(wobbleTimerRef.current);
          wobbleTimerRef.current = window.setTimeout(() => setHitWobble(''), 700);
          return;
        }
      }
    },
    [speak]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const render = (time) => {
      frameRef.current = 0;
      const context = canvas.getContext('2d');
      const { width, height, dpr } = sizeRef.current;
      if (!context || !width || !height) {
        frameRef.current = requestAnimationFrame(render);
        return;
      }

      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const dt = Math.min(0.05, (time - (lastTimeRef.current || time)) / 1000);
      lastTimeRef.current = time;

      const level = snowfallRef.current;
      const count = reduced ? REDUCED_FLAKE_COUNTS[level] : FLAKE_COUNTS[level];
      while (flakesRef.current.length < count) {
        flakesRef.current.push(makeFlake(width, height));
      }
      if (flakesRef.current.length > count) {
        flakesRef.current.length = count;
      }

      const pointer = pointerRef.current?.kind === 'air' ? pointerRef.current : hoverRef.current;
      const speedMult = reduced ? 0 : level === 'heavy' ? 1.45 : level === 'light' ? 0.65 : 1;
      const sizeMult = level === 'heavy' ? 1.25 : level === 'light' ? 0.85 : 1;

      for (const flake of flakesRef.current) {
        if (!reduced) {
          flake.x += flake.vx * dt;
          flake.y += flake.vy * dt * speedMult;
          if (pointer) {
            const dx = flake.x - pointer.x;
            const dy = flake.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 84 && distance > 0) {
              const push = ((84 - distance) * dt * 2.3) / distance;
              flake.x += dx * push;
              flake.y += dy * push;
            }
          }
          if (flake.x < -6) flake.x = width + 5;
          if (flake.x > width + 6) flake.x = -5;

          const index = Math.max(
            0,
            Math.min(ridgeRef.current.length - 1, Math.floor((flake.x / width) * ridgeRef.current.length))
          );
          const ridgeY = height * (0.86 - ridgeRef.current[index]);
          if (flake.y >= ridgeY) {
            ridgeRef.current[index] = Math.min(0.11, ridgeRef.current[index] + 0.00045);
            flake.x = Math.random() * width;
            flake.y = -flake.r;
          }
        }
        context.globalAlpha = flake.depth ? 0.52 : 0.92;
        context.fillStyle = '#fff';
        context.beginPath();
        context.arc(
          flake.x,
          flake.y,
          (flake.depth ? flake.r * 0.72 : flake.r) * sizeMult,
          0,
          Math.PI * 2
        );
        context.fill();
      }
      context.globalAlpha = 1;

      // Snow ridge
      const ridge = ridgeRef.current;
      const gradient = context.createLinearGradient(0, height * 0.74, 0, height);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#c9dae8');
      context.beginPath();
      context.moveTo(0, height);
      for (let i = 0; i < ridge.length; i++) {
        const x = (i / (ridge.length - 1)) * width;
        const y = height * (0.86 - ridge[i]) + Math.sin(i * 0.43) * 2;
        context.lineTo(x, y);
      }
      context.lineTo(width, height);
      context.closePath();
      context.fillStyle = gradient;
      context.fill();

      context.beginPath();
      for (let i = 0; i < ridge.length; i++) {
        const x = (i / (ridge.length - 1)) * width;
        const y = height * (0.86 - ridge[i]) + Math.sin(i * 0.43) * 2;
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = '#fff';
      context.lineWidth = 3;
      context.stroke();

      // Active thrown snowballs
      for (let i = snowballsRef.current.length - 1; i >= 0; i--) {
        const ball = snowballsRef.current[i];
        ball.progress = Math.min(1, ball.progress + dt * (reduced ? 10 : 3.2));
        const t = ball.progress;
        const curX = ball.startX + (ball.targetX - ball.startX) * t;
        const arcLift = Math.sin(t * Math.PI) * 58;
        const curY = ball.startY + (ball.targetY - ball.startY) * t - arcLift;
        const rad = 11 - t * 3;

        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(curX, curY, rad, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = '#cde2f3';
        context.lineWidth = 1.5;
        context.stroke();

        if (ball.progress >= 1) {
          snowballsRef.current.splice(i, 1);
          puffsRef.current.push({ x: ball.targetX, y: ball.targetY, age: 0, splat: true });
          sfx.snowball();
          handleSnowballHit(ball.targetX, ball.targetY);
        }
      }

      // Snow puffs & splats
      for (let i = puffsRef.current.length - 1; i >= 0; i--) {
        const puff = puffsRef.current[i];
        puff.age += dt;
        if (puff.age > 0.7) {
          puffsRef.current.splice(i, 1);
          continue;
        }
        context.globalAlpha = 1 - puff.age / 0.7;
        context.fillStyle = '#fff';
        const burstCount = puff.splat ? 10 : 8;
        for (let p = 0; p < burstCount; p++) {
          const angle = (p * Math.PI * 2) / burstCount;
          const dist = puff.age * (puff.splat ? 58 : 48);
          context.beginPath();
          context.arc(
            puff.x + Math.cos(angle) * dist,
            puff.y - puff.age * (puff.splat ? 16 : 30 + (p % 3) * 8) + Math.sin(angle) * dist * 0.7,
            puff.splat ? 3 : 2.2,
            0,
            Math.PI * 2
          );
          context.fill();
        }
      }
      context.globalAlpha = 1;

      // Slide trail
      trailRef.current = trailRef.current.filter((point) => time - point.time < 700);
      for (const point of trailRef.current) {
        context.globalAlpha = Math.max(0, 1 - (time - point.time) / 700) * 0.55;
        context.fillStyle = '#fff';
        context.beginPath();
        context.ellipse(point.x, point.y, 8, 3.5, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      frameRef.current = requestAnimationFrame(render);
    };

    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      } else if (!frameRef.current) {
        frameRef.current = requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', visibility);
    if (!document.hidden) frameRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frameRef.current);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [reduced, handleSnowballHit]);

  const ridgeAt = (x) =>
    Math.max(
      0,
      Math.min(
        ridgeRef.current.length - 1,
        Math.floor((x / Math.max(1, sizeRef.current.width)) * ridgeRef.current.length)
      )
    );

  const brushAt = (x) => {
    const index = ridgeAt(x);
    let cleared = false;
    for (let offset = -5; offset <= 5; offset++) {
      const at = Math.max(0, Math.min(ridgeRef.current.length - 1, index + offset));
      if (ridgeRef.current[at] > 0) cleared = true;
      ridgeRef.current[at] = Math.max(0, ridgeRef.current[at] - 0.032);
    }
    puffsRef.current.push({
      x,
      y: sizeRef.current.height * (0.86 - ridgeRef.current[index]),
      age: 0,
      splat: false,
    });
    if (cleared) setRidgeVersion((v) => v + 1);
  };

  const canvasDown = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    hoverRef.current = { x, y };
    const kind = y > rect.height * 0.72 ? 'ridge' : 'air';
    pointerRef.current = { kind, x, y, startX: x, startY: y, moved: false, brushedSound: false };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Optional capture */
    }
  };

  const canvasMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    hoverRef.current = { x, y };
    const pointer = pointerRef.current;
    if (!pointer) return;
    pointer.x = x;
    pointer.y = y;

    const dist = Math.hypot(x - pointer.startX, y - pointer.startY);
    if (dist > 8) pointer.moved = true;

    if (y > rect.height * 0.7 && pointer.moved) {
      pointer.kind = 'ridge';
      brushAt(x);
      if (!pointer.brushedSound) {
        pointer.brushedSound = true;
        sfx.brush();
      }
    }
  };

  const canvasUp = (event) => {
    const pointer = pointerRef.current;
    if (!pointer) return;
    const { width, height } = sizeRef.current;
    if (!pointer.moved) {
      if (pointer.kind === 'ridge') {
        brushAt(pointer.x);
        setInteractionCount((c) => c + 1);
        sfx.brush();
      } else if (width && height) {
        // Throw a snowball into the sky toward the tapped point!
        snowballsRef.current.push({
          startX: width * 0.5,
          startY: height * 0.92,
          targetX: pointer.x,
          targetY: pointer.y,
          progress: 0,
        });
        setSnowballCount((c) => c + 1);
        setInteractionCount((c) => c + 1);
      }
    }
    pointerRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      /* Optional release */
    }
  };

  // Penguin mouse/touch dragging & tapping (window listeners ensure drag never drops outside button)
  const penguinMove = useCallback((side, event) => {
    const drag = dragRef.current;
    if (!drag || drag.side !== side) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const now = performance.now();
    const since = Math.max(1, now - drag.lastTime);
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    drag.velocity = (event.clientX - drag.lastX) / since;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    if (drag.moved) {
      const { width, height } = sizeRef.current;
      const safeWidth = Math.max(1, width);
      const safeHeight = Math.max(1, height);
      const minX = Math.min(0.18, 60 / safeWidth);
      const maxX = Math.max(0.82, 1 - 60 / safeWidth);
      const nextX = Math.max(minX, Math.min(maxX, drag.startPos.x + dx / safeWidth));
      const maxLift = Math.max(0, safeHeight * 0.6);
      const nextY = Math.max(0, Math.min(maxLift, drag.startPos.y - dy));
      drag.currentX = nextX;

      setPositions((prev) => ({ ...prev, [side]: { x: nextX, y: nextY } }));
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        trailRef.current.push({
          x: event.clientX - rect.left,
          y: safeHeight * 0.84 - nextY,
          time: performance.now(),
        });
      }
    }
  }, []);

  const penguinUp = useCallback(
    (side) => {
      const drag = dragRef.current;
      if (!drag || drag.side !== side) return;
      dragRef.current = null;
      setDragging('');
      window.removeEventListener('pointermove', drag.onMove);
      window.removeEventListener('pointerup', drag.onUp);
      window.removeEventListener('pointercancel', drag.onUp);

      if (drag.moved) {
        const { width } = sizeRef.current;
        const safeWidth = Math.max(1, width);
        const minX = Math.min(0.18, 60 / safeWidth);
        const maxX = Math.max(0.82, 1 - 60 / safeWidth);
        const currentX = drag.currentX ?? drag.startPos.x;
        const finishX = Math.max(minX, Math.min(maxX, currentX + (drag.velocity * 110) / safeWidth));
        setPositions((prev) => ({ ...prev, [side]: { x: finishX, y: 0 } }));
        setSliding(side);
        setInteractionCount((c) => c + 1);
        speak('Whee!', side);
        clearTimeout(effectTimerRef.current);
        effectTimerRef.current = window.setTimeout(() => setSliding(''), 780);
      } else {
        setInteractionCount((c) => c + 1);
        setHopping(side);
        speak(PENGUIN_LINES[Math.floor(Math.random() * PENGUIN_LINES.length)], side);
        sfx.squeak();
        clearTimeout(effectTimerRef.current);
        effectTimerRef.current = window.setTimeout(() => setHopping(''), 650);
      }
    },
    [speak]
  );

  const penguinDown = (side, event) => {
    event.stopPropagation();
    const onMove = (e) => penguinMove(side, e);
    const onUp = () => penguinUp(side);
    dragRef.current = {
      side,
      startX: event.clientX,
      startY: event.clientY,
      startPos: { ...positions[side] },
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
      onMove,
      onUp,
    };
    setDragging(side);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Snowman dragging & step-by-step building
  const snowmanTapAction = useCallback(() => {
    setInteractionCount((c) => c + 1);
    setSnowmanStep((prev) => {
      if (prev < 4) {
        const nextStep = prev + 1;
        speak(SNOWMAN_STEP_LINES[nextStep]);
        sfx.pop();
        return nextStep;
      }
      setWobbling(true);
      speak('Hee hee!');
      sfx.pop();
      clearTimeout(wobbleTimerRef.current);
      wobbleTimerRef.current = window.setTimeout(() => setWobbling(false), 650);
      return prev;
    });
  }, [speak]);

  const snowmanMove = useCallback((event) => {
    const drag = snowmanDragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) {
      const { width, height } = sizeRef.current;
      const safeWidth = Math.max(1, width);
      const safeHeight = Math.max(1, height);
      const minX = Math.min(0.16, 48 / safeWidth);
      const maxX = Math.max(0.84, 1 - 48 / safeWidth);
      const nextX = Math.max(minX, Math.min(maxX, drag.startPos.x + dx / safeWidth));
      const nextY = Math.max(0, Math.min(safeHeight * 0.52, drag.startPos.y - dy));
      setSnowmanPos({ x: nextX, y: nextY });
    }
  }, []);

  const snowmanUp = useCallback(() => {
    const drag = snowmanDragRef.current;
    if (!drag) return;
    snowmanDragRef.current = null;
    setDraggingSnowman(false);
    window.removeEventListener('pointermove', drag.onMove);
    window.removeEventListener('pointerup', drag.onUp);
    window.removeEventListener('pointercancel', drag.onUp);
    if (drag.moved) {
      setInteractionCount((c) => c + 1);
      speak('Nice spot for a snowman!');
    } else {
      snowmanTapAction();
    }
  }, [speak, snowmanTapAction]);

  const snowmanDown = (event) => {
    event.stopPropagation();
    const onMove = (e) => snowmanMove(e);
    const onUp = () => snowmanUp();
    snowmanDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      startPos: { ...snowmanPos },
      moved: false,
      onMove,
      onUp,
    };
    setDraggingSnowman(true);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const restartSnowman = () => {
    setSnowmanStep(1);
    setSnowmanPos({ x: 0.5, y: 0 });
    setInteractionCount((c) => c + 1);
    speak(SNOWMAN_STEP_LINES[1]);
    sfx.click();
  };

  const hug = () => {
    clearTimeout(hugTimerRef.current);
    setHugging(true);
    setInteractionCount((c) => c + 1);
    speak('A warm little hug.');
    sfx.heart();
    hugTimerRef.current = window.setTimeout(() => setHugging(false), reduced ? 950 : 1500);
  };

  const brush = () => {
    ridgeRef.current.fill(0);
    snowballsRef.current = [];
    trailRef.current = [];
    const { width, height } = sizeRef.current;
    if (width && height) {
      for (let i = 1; i <= 5; i++) {
        puffsRef.current.push({ x: (width * i) / 6, y: height * 0.85, age: 0, splat: false });
      }
    }
    setRidgeVersion((v) => v + 1);
    setInteractionCount((c) => c + 1);
    speak('The snow is smooth and soft.');
    sfx.brush();
  };

  const width = size.width || 360;
  const height = size.height || 520;
  const ridgeTop = height * 0.86;
  const isCompact = width <= 640;
  const pengSize = isCompact ? 112 : 128;
  const pengHeight = Math.round(pengSize * 1.15);

  const leftId = chosen.id;
  const rightId = other;

  const hugOffset = Math.min(48, width * 0.14);
  const getPenguinCoords = (side) => {
    if (hugging) {
      const targetX = side === 'left' ? width * 0.5 - hugOffset : width * 0.5 + hugOffset;
      return {
        x: targetX,
        y: ridgeTop - pengHeight,
      };
    }
    return {
      x: positions[side].x * width,
      y: ridgeTop - pengHeight - positions[side].y,
    };
  };

  const leftCoords = getPenguinCoords('left');
  const rightCoords = getPenguinCoords('right');
  const snowmanX = snowmanPos.x * width;
  const snowmanTop = Math.max(8, ridgeTop - 122 - snowmanPos.y);

  return (
    <section
      className={`snowplay-scene ${reduced ? 'reduced-motion' : ''}`}
      data-ridge-version={ridgeVersion}
      data-interaction-count={interactionCount}
      data-hugging={hugging}
      data-snowball-count={snowballCount}
      data-snowman-step={snowmanStep}
      data-flake-count={reduced ? REDUCED_FLAKE_COUNTS[snowfall] : FLAKE_COUNTS[snowfall]}
    >
      <div className="snowplay-stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          className="snowplay-canvas"
          aria-label="Interactive falling snow, snow ridge, and sky for snowballs"
          onPointerDown={canvasDown}
          onPointerMove={canvasMove}
          onPointerUp={canvasUp}
          onPointerCancel={canvasUp}
          onPointerLeave={() => {
            if (!pointerRef.current) hoverRef.current = null;
          }}
        />

        {bubbleVisible && (
          <div
            className={`snowplay-bubble ${speechSide ? 'above-penguin' : ''}`}
            style={
              speechSide
                ? {
                    left: `${Math.min(82, Math.max(18, positions[speechSide].x * 100))}%`,
                    top: `${Math.max(10, (speechSide === 'left' ? leftCoords.y : rightCoords.y) - 18)}px`,
                  }
                : undefined
            }
            aria-live="polite"
          >
            {speech}
          </div>
        )}

        <div className="snowplay-characters" aria-label="Sunshine, Moonlight, and snowman in the snow">
          {/* Left Penguin */}
          <div
            className={`snowplay-penguin-slot ${hugging ? 'waddle-hug left' : ''} ${
              dragging === 'left' ? 'dragging' : ''
            }`}
            style={{
              left: `${leftCoords.x}px`,
              top: `${leftCoords.y}px`,
            }}
          >
            <button
              type="button"
              className={`snowplay-penguin-button ${dragging === 'left' ? 'dragging' : ''} ${
                sliding === 'left' ? 'sliding' : ''
              } ${hopping === 'left' ? 'hopping' : ''} ${hitWobble === 'left' ? 'hit-wobble' : ''}`}
              aria-label={`Tap or drag ${names[leftId]}`}
              onPointerDown={(event) => penguinDown('left', event)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setHopping('left');
                  speak(PENGUIN_LINES[Math.floor(Math.random() * PENGUIN_LINES.length)], 'left');
                  sfx.squeak();
                  clearTimeout(effectTimerRef.current);
                  effectTimerRef.current = window.setTimeout(() => setHopping(''), 650);
                }
              }}
            >
              <CompanionFigure companion={leftId} size={pengSize} interactive={false} />
            </button>
          </div>

          {/* Right Penguin */}
          <div
            className={`snowplay-penguin-slot ${hugging ? 'waddle-hug right' : ''} ${
              dragging === 'right' ? 'dragging' : ''
            }`}
            style={{
              left: `${rightCoords.x}px`,
              top: `${rightCoords.y}px`,
            }}
          >
            <button
              type="button"
              className={`snowplay-penguin-button ${dragging === 'right' ? 'dragging' : ''} ${
                sliding === 'right' ? 'sliding' : ''
              } ${hopping === 'right' ? 'hopping' : ''} ${hitWobble === 'right' ? 'hit-wobble' : ''}`}
              aria-label={`Tap or drag ${names[rightId]}`}
              onPointerDown={(event) => penguinDown('right', event)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setHopping('right');
                  speak(PENGUIN_LINES[Math.floor(Math.random() * PENGUIN_LINES.length)], 'right');
                  sfx.squeak();
                  clearTimeout(effectTimerRef.current);
                  effectTimerRef.current = window.setTimeout(() => setHopping(''), 650);
                }
              }}
            >
              <CompanionFigure companion={rightId} size={pengSize} interactive={false} />
            </button>
          </div>

          {/* Snowman (draggable & buildable in 4 steps) */}
          <button
            type="button"
            className={`snowplay-snowman ${wobbling ? 'wobble' : ''} ${draggingSnowman ? 'dragging' : ''}`}
            style={{
              left: `${snowmanX}px`,
              top: `${snowmanTop}px`,
            }}
            aria-label={
              snowmanStep < 4
                ? `Snowman part ${snowmanStep} of 4. Tap to add next part or drag to move`
                : 'Snowman. Tap to wobble or drag to move'
            }
            onPointerDown={snowmanDown}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                snowmanTapAction();
              }
            }}
          >
            <SnowmanGraphic step={snowmanStep} />
          </button>

          {/* Hug Heart */}
          {hugging && (
            <div
              className="snowplay-heart"
              style={{ left: `${width * 0.5}px`, top: `${Math.max(24, ridgeTop - pengHeight - 44)}px` }}
              aria-hidden="true"
            >
              <Heart size={28} fill="currentColor" />
            </div>
          )}
        </div>
      </div>

      <div className="snowplay-controls">
        <fieldset className="snowfall-options">
          <legend>Snowfall</legend>
          {['light', 'medium', 'heavy'].map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={snowfall === level}
              onClick={() => setFlakeCount(level)}
            >
              {level[0].toUpperCase() + level.slice(1)}
            </button>
          ))}
        </fieldset>
        <button type="button" onClick={hug}>
          <Heart size={17} />
          <span>Hug</span>
        </button>
        <button type="button" onClick={brush}>
          <Snowflake size={17} />
          <span>Brush the snow</span>
        </button>
        <button type="button" onClick={restartSnowman} aria-label="Start snowman again">
          <RotateCcw size={16} />
          <span>{snowmanStep < 4 ? `Build (${snowmanStep}/4)` : 'Rebuild snowman'}</span>
        </button>
      </div>
    </section>
  );
}
