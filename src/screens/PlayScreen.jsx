import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Maximize, Minimize, Snowflake, Volume2, VolumeX } from 'lucide-react';
import CompanionFigure from '../components/CompanionFigure';
import { sfx, isSoundEnabled, toggleSound } from '../utils/sound';
import './PlayScreen.css';

const LEVELS = { Light: 50, Medium: 130, Heavy: 300 };
const COL = 8;
const ICE_COLORS = ['#ffffff', '#dcf2ff', '#a9daf7', '#c2e8fc'];
const PLAY_STARS = Array.from({ length: 80 }, (_, index) => {
  const seed = index * 137 + 29;
  const x = ((seed * 37) % 98) + 1;
  // Keep stars mostly in the upper two thirds (2%..65%), avoiding the moon corner slightly
  const y = index < 68 ? ((seed * 19) % 63) + 2 : ((seed * 23) % 16) + 56;
  const kind = index % 8 === 0 ? 'sparkle' : index % 3 === 0 ? 'med' : 'tiny';
  const twinkle = index % 2 === 0;
  return {
    id: index,
    left: `${x}%`,
    top: `${y}%`,
    kind,
    twinkle,
    delay: `${-((seed % 70) / 10).toFixed(1)}s`,
    duration: `${(4.2 + (seed % 40) / 10).toFixed(1)}s`,
    opacity: kind === 'sparkle' ? 0.92 : 0.45 + ((seed % 5) * 0.11),
  };
});
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function stackDepth(ball) {
  let depth = 0;
  let cur = ball;
  while (cur && depth < 10) {
    depth += 1;
    cur = cur.on;
  }
  return depth;
}

function getStackMembers(ball, allBalls) {
  const set = new Set([ball]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const b of allBalls) {
      if (set.has(b)) continue;
      if ((b.on && set.has(b.on)) || [...set].some((s) => s.on === b)) {
        set.add(b);
        changed = true;
      }
    }
  }
  return [...set];
}

export default function PlayScreen() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pengRefs = [useRef(null), useRef(null)];
  const heartRef = useRef(null);
  const game = useRef({
    w: 0,
    h: 0,
    floor: 0,
    size: 100,
    startR: 22,
    maxR: 48,
    level: 'Medium',
    flakes: [],
    pile: [],
    pengs: [],
    balls: [],
    throws: [],
    bits: [],
    iceBits: [],
    drag: null,
    hugUntil: 0,
    builtAt: 0,
    tooBigWarned: false,
  });

  const [level, setLevel] = useState('Medium');
  const [sound, setSound] = useState(isSoundEnabled());
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState('Drag along the snow to roll a snowball, or tap the sky to throw one.');

  const hug = () => {
    game.current.hugUntil = performance.now() + 2600;
    sfx.heart();
    setMsg('A big warm hug.');
  };

  const shatterToIce = (ballsToBreak, message) => {
    const g = game.current;
    const dropSet = new Set(ballsToBreak);
    ballsToBreak.forEach((b) => {
      const shardCount = 14;
      for (let i = 0; i < shardCount; i += 1) {
        const angle = (Math.PI * 2 * i) / shardCount + rand(-0.25, 0.25);
        const speed = rand(90, 290);
        g.iceBits.push({
          x: b.x + rand(-b.r * 0.4, b.r * 0.4),
          y: b.y + rand(-b.r * 0.4, b.r * 0.4),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(70, 170),
          size: rand(5, 11),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-9, 9),
          life: rand(0.75, 1.2),
          color: ICE_COLORS[i % ICE_COLORS.length],
        });
      }
    });
    g.balls = g.balls.filter((b) => !dropSet.has(b));
    g.builtAt = 0;
    if (g.drag?.ball && dropSet.has(g.drag.ball)) {
      g.drag.ball = null;
    }
    sfx.sealOpen();
    sfx.pop();
    if (message) setMsg(message);
  };
  const brush = () => {
    const g = game.current;
    g.pile.forEach((height, i) => {
      if (height > 4 && i % 3 === 0) {
        g.bits.push({
          x: i * COL,
          y: g.floor - height,
          vx: rand(-120, 120),
          vy: rand(-260, -100),
          life: 0.65,
        });
      }
    });
    g.pile.fill(0);
    sfx.spark();
    setMsg('All swept.');
  };

  const addSnowball = () => {
    const g = game.current;
    if (g.balls.length >= 5) {
      setMsg('There are already five snowballs. Rebuild to clear them.');
      return;
    }
    const r = g.startR || 18;
    const spots = [0.18, 0.34, 0.5, 0.66, 0.82].map((part) => clamp(g.w * part, r, g.w - r));
    const x = spots.reduce((best, candidate) => {
      const space = (position) => Math.min(...g.balls.map((ball) => Math.abs(ball.x - position) - ball.r - r), Infinity);
      return space(candidate) > space(best) ? candidate : best;
    }, spots[0]);
    g.balls.push({ x, y: g.floor - r, r, vx: 0, vy: 0, rot: 0, squash: 0, flung: false, on: null });
    g.builtAt = 0;
    sfx.pop();
    setMsg('Snowball added. Drag it to roll and stack.');
  };

  const throwSnowball = () => {
    const g = game.current;
    if (g.pengs.length < 2) return;
    const from = g.pengs[0];
    const target = g.pengs[1];
    g.throws.push({ fromX: from.x, fromY: from.y - g.size * 0.62, x: target.x, y: target.y - g.size * 0.55, start: performance.now(), fromPeng: 0 });
    from.vy = -160;
    sfx.pop();
    setMsg('Snowball thrown.');
  };

  const rebuild = () => {
    const g = game.current;
    g.balls = [];
    g.drag = null;
    g.builtAt = 0;
    g.tooBigWarned = false;
    setMsg('Snowballs cleared. Add one to start again.');
  };

  useEffect(() => {
    const g = game.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let calm = motionQuery.matches;
    const onMotionChange = () => { calm = motionQuery.matches; };
    motionQuery.addEventListener?.('change', onMotionChange);

    let frame = 0;
    let lastNow = performance.now();

    const resize = () => {
      if (!stageRef.current) return;
      const { width: w, height: h } = stageRef.current.getBoundingClientRect();
      if (!w || !h) return;
      g.w = w;
      g.h = h;
      g.floor = h - 36;
      const pengH = clamp(h * (w <= 640 ? 0.25 : 0.3), 100, 260);
      g.size = Math.round(pengH / 1.15);
      g.startR = clamp(pengH * 0.15, 14, 28);
      g.maxR = clamp(pengH * 0.2, 20, 56);

      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      g.pile = Array.from({ length: Math.ceil(w / COL) + 1 }, (_, i) => g.pile[i] || 0);
      if (!g.pengs.length) {
        g.pengs = [0.22, 0.78].map((f) => ({
          x: w * f,
          y: g.floor,
          vx: 0,
          vy: 0,
          goal: w * f,
          wobble: 0,
          nudgeCooldown: 0,
          throwCooldown: rand(3.5, 6.5),
        }));
      }
      const margin = Math.max(48, g.size * 0.58);
      g.pengs.forEach((p) => {
        p.x = clamp(p.x, margin, w - margin);
        p.goal = clamp(p.goal, margin, w - margin);
        p.y = Math.min(p.y, g.floor);
      });
      g.balls.forEach((b) => {
        b.x = clamp(b.x, b.r, w - b.r);
        b.y = Math.min(b.y, g.floor - b.r);
      });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(stageRef.current);
    resize();

    if (!g.balls.length) {
      g.balls.push({
        x: g.w * 0.5,
        y: g.floor - g.startR,
        r: g.startR,
        vx: 0,
        vy: 0,
        rot: 0,
        squash: 0,
        on: null,
      });
    }

    const disc = (x, y, r, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawShadedBall = (x, y, r, rot = 0, squash = 0) => {
      ctx.save();
      ctx.translate(x, y);
      if (!calm && squash > 0.005) {
        const sx = 1 + squash * 0.22;
        const sy = 1 - squash * 0.18;
        ctx.scale(sx, sy);
      }
      // Subtle outline
      ctx.fillStyle = '#adc6de';
      ctx.beginPath();
      ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Soft radial shading
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.12, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.65, '#eff6fd');
      grad.addColorStop(1, '#c8dced');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle snow texture spots that rotate visibly as ball rolls
      ctx.save();
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(176, 202, 226, 0.45)';
      ctx.beginPath();
      ctx.arc(r * 0.42, -r * 0.12, Math.max(1.8, r * 0.09), 0, Math.PI * 2);
      ctx.arc(-r * 0.35, r * 0.32, Math.max(1.5, r * 0.075), 0, Math.PI * 2);
      ctx.arc(r * 0.08, r * 0.48, Math.max(1.4, r * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    };

    const splash = (x, y, n) => {
      for (let i = 0; i < n; i += 1) {
        g.bits.push({
          x,
          y,
          vx: rand(-160, 160),
          vy: rand(-240, 40),
          life: 0.58,
        });
      }
    };

    const findStackTarget = (ball) => {
      if (!ball) return { target: null, tooBig: false };
      let best = null;
      let bestDist = Infinity;
      let sawTooBig = false;

      for (const b of g.balls) {
        if (b === ball || b.on === ball || b.on?.on === ball) continue;
        if (g.balls.some((o) => o.on === b)) continue;
        const horizTolerance = Math.max(b.r, ball.r) + 10;
        const dx = Math.abs(ball.x - b.x);
        const nearAbove = ball.y < b.y + b.r * 0.55 && ball.y > b.y - b.r - ball.r * 2.2;
        if (dx <= horizTolerance && nearAbove) {
          if (ball.r <= b.r + 6) {
            if (dx < bestDist) {
              bestDist = dx;
              best = b;
            }
          } else {
            sawTooBig = true;
          }
        }
      }
      return { target: best, tooBig: !best && sawTooBig };
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const { w, floor } = g;
      ctx.clearRect(0, 0, w, g.h);

      // Falling snow that piles up (time-based)
      while (g.flakes.length < LEVELS[g.level]) {
        g.flakes.push({ x: rand(0, w), y: rand(-g.h, 0), r: rand(1, 3.2), s: rand(36, 92) });
      }
      g.flakes.length = LEVELS[g.level];
      g.flakes.forEach((f) => {
        f.y += f.s * (calm ? 0.5 : 1) * dt;
        f.x += calm ? 0 : Math.sin(now / 900 + f.r * 7) * 24 * dt;
        const i = clamp(Math.floor(f.x / COL), 0, g.pile.length - 1);
        if (f.y >= floor - g.pile[i]) {
          g.pile[i] = Math.min(34, g.pile[i] + f.r * 0.45);
          f.y = -5;
          f.x = rand(0, w);
        }
        disc(f.x, f.y, f.r, 'rgba(255,255,255,.85)');
      });

      // Ground and pile smoothing
      const smoothRate = Math.min(0.4, dt * 4.8);
      for (let i = 1; i < g.pile.length - 1; i += 1) {
        g.pile[i] += ((g.pile[i - 1] + g.pile[i + 1]) / 2 - g.pile[i]) * smoothRate;
      }
      ctx.fillStyle = '#e3edf5';
      ctx.beginPath();
      ctx.moveTo(0, g.h);
      g.pile.forEach((height, i) => ctx.lineTo(i * COL, floor - height));
      ctx.lineTo(w, g.h);
      ctx.fill();

      // Penguins (time-based waddle, nudge rolling balls, hop & wobble)
      const hugging = now < g.hugUntil;
      let together = hugging;
      const margin = Math.max(48, g.size * 0.58);
      const rollingBall = g.balls.find((b) => !b.on && b !== g.drag?.ball && b.y >= floor - b.r - 4 && Math.abs(b.vx) > 25);

      g.pengs.forEach((p, i) => {
        const held = g.drag?.peng === p;
        p.nudgeCooldown = Math.max(0, p.nudgeCooldown - dt);
        p.throwCooldown = Math.max(0, (p.throwCooldown ?? 4) - dt);
        if (!held) {
          if (hugging) {
            p.goal = w / 2 + (i ? 1 : -1) * g.size * 0.42;
          } else if (rollingBall && Math.abs(rollingBall.x - p.x) < g.size * 1.45 && p.nudgeCooldown <= 0) {
            // Notice nearby rolling ball & waddle toward it
            p.goal = clamp(rollingBall.x, margin, w - margin);
            if (Math.abs(rollingBall.x - p.x) < rollingBall.r + g.size * 0.34 && p.y >= floor - 8) {
              const dir = rollingBall.x >= p.x ? 1 : -1;
              rollingBall.vx += dir * 180;
              p.vy = -170;
              p.nudgeCooldown = 1.1;
              sfx.click();
            }
          } else if (!calm && Math.random() < dt * 0.25) {
            p.goal = clamp(p.x + rand(-140, 140), margin, w - margin);
          }

          // Playfully toss a snowball at the other penguin occasionally
          const otherPeng = g.pengs[1 - i];
          if (!calm && !hugging && otherPeng && p.throwCooldown <= 0 && Math.abs(otherPeng.x - p.x) > g.size * 0.9 && g.throws.length < 3) {
            p.throwCooldown = rand(5.5, 9.5);
            otherPeng.throwCooldown = Math.max(otherPeng.throwCooldown ?? 0, 2.2);
            g.throws.push({
              fromX: p.x,
              fromY: p.y - g.size * 0.62,
              x: otherPeng.x,
              y: otherPeng.y - g.size * 0.55,
              start: now,
              fromPeng: i,
              auto: true,
            });
            p.vy = -160;
          }

          const speed = hugging ? 360 : 58;
          const diff = p.goal - p.x;
          const step = clamp(diff, -speed * dt, speed * dt);
          p.x += step + p.vx * dt;
          p.vx *= Math.pow(0.015, dt);

          p.vy += 1550 * dt;
          p.y += p.vy * dt;
          if (p.y >= floor) {
            p.y = floor;
            p.vy = p.vy > 220 ? -p.vy * 0.3 : 0;
          }
          if (p.x < margin || p.x > w - margin) {
            p.x = clamp(p.x, margin, w - margin);
            p.vx *= -0.55;
            p.goal = p.x;
          }
        }
        if (Math.abs(p.goal - p.x) > 5) together = false;
        const walking = !held && Math.abs(p.goal - p.x) > 3;
        p.wobble *= Math.pow(0.04, dt);
        const tilt = calm
          ? 0
          : (walking ? Math.sin(now / 90) * 7 : 0) +
            Math.sin(now / 50) * p.wobble +
            (hugging && !walking ? (i ? -9 : 9) : 0);

        const el = pengRefs[i].current;
        if (el) {
          el.style.width = `${g.size}px`;
          el.style.height = `${g.size * 1.15}px`;
          el.style.transform = `translate(${p.x - g.size / 2}px, ${p.y - g.size * 1.12}px) rotate(${tilt}deg)`;
          el.firstChild.style.transform = `scale(${g.size / 120})`;
        }
      });

      if (heartRef.current) {
        heartRef.current.style.opacity = together ? 1 : 0;
        heartRef.current.style.transform = `translate(${w / 2 - 20}px, ${
          floor - g.size * 1.55 + (calm ? 0 : Math.sin(now / 200) * 5)
        }px)`;
      }

      // Snowman balls physics (time-based fling, bounce, rolling friction, smooth stack easing)
      g.balls.forEach((b) => {
        b.squash = Math.max(0, b.squash - dt * 3.4);
        if (b.on) {
          const targetX = b.on.x;
          const targetY = b.on.y - b.on.r - b.r * 0.7;
          const lerp = 1 - Math.pow(0.0005, dt);
          b.x += (targetX - b.x) * lerp;
          b.y += (targetY - b.y) * lerp;
          b.vx = 0;
          b.vy = 0;
        } else if (g.drag?.ball !== b) {
          b.vy += 1550 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < b.r) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * 0.6;
          } else if (b.x > w - b.r) {
            b.x = w - b.r;
            b.vx = -Math.abs(b.vx) * 0.6;
          }

          if (b.y >= floor - b.r) {
            b.y = floor - b.r;
            if (b.vy > 210) {
              b.vy = -b.vy * 0.34;
              b.squash = clamp(Math.abs(b.vy) / 500, 0.15, 0.7);
              sfx.click();
            } else {
              b.vy = 0;
            }
            // Rolling friction & growth on ground
            const rollDist = Math.abs(b.vx * dt);
            if (rollDist > 0.05) {
              b.rot += (b.vx * dt) / b.r;
              b.r = Math.min(g.maxR, b.r + rollDist * 0.04);
              const idx = Math.floor(b.x / COL);
              for (let k = idx - 2; k <= idx + 2; k += 1) {
                if (g.pile[k] > 1) g.pile[k] *= 0.85;
              }
            }
            b.vx *= Math.pow(0.16, dt);
            if (Math.abs(b.vx) < 4) {
              b.vx = 0;
              b.flung = false;
            }
          } else {
            b.vx *= Math.pow(0.65, dt);
          }

          // Flung ball crashing into a penguin breaks into ice & penguin takes the hit
          if (b.flung && Math.hypot(b.vx, b.vy) > 120) {
            const hitPeng = g.pengs.find(
              (p) => Math.abs(p.x - b.x) < g.size * 0.44 + b.r && b.y > p.y - g.size * 1.15 && b.y < p.y
            );
            if (hitPeng) {
              const pushDir = hitPeng.x >= b.x ? 1 : -1;
              hitPeng.wobble = 14;
              hitPeng.vx = pushDir * 55;
              hitPeng.vy = -55;
              const members = getStackMembers(b, g.balls);
              shatterToIce(
                members,
                members.length > 1 ? 'Crash! The snowman broke into ice.' : 'Crash! The snowball broke into ice.'
              );
              return;
            }
          }
        }
      });

      // Faint outline where held ball will land when near a bigger ball
      if (g.drag?.ball) {
        const { target } = findStackTarget(g.drag.ball);
        if (target) {
          const lx = target.x;
          const ly = target.y - target.r - g.drag.ball.r * 0.7;
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(lx, ly, g.drag.ball.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw balls
      g.balls.forEach((b) => {
        drawShadedBall(b.x, b.y, b.r, b.rot, b.squash);
      });

      // Completed snowman accessories (fade in face -> scarf -> hat one at a time)
      const top = g.balls
        .filter((b) => stackDepth(b) >= 3)
        .sort((a, b) => stackDepth(b) - stackDepth(a))[0];
      if (top) {
        if (!g.builtAt) {
          g.builtAt = now;
          sfx.cheer();
          splash(top.x, top.y - top.r, 28);
          setMsg('You built a snowman!');
          g.pengs.forEach((p) => {
            p.vy = -420;
            p.wobble = 10;
          });
        }

        const elapsed = calm ? 2 : (now - g.builtAt) / 1000;
        const faceAlpha = clamp(elapsed / 0.35, 0, 1);
        const scarfAlpha = clamp((elapsed - 0.35) / 0.35, 0, 1);
        const hatAlpha = clamp((elapsed - 0.7) / 0.35, 0, 1);
        const { x, y, r } = top;
        const mid = top.on;

        // 1. Face & buttons
        if (faceAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = faceAlpha;
          disc(x - r * 0.35, y - r * 0.2, r * 0.11, '#27325c');
          disc(x + r * 0.35, y - r * 0.2, r * 0.11, '#27325c');
          ctx.fillStyle = '#ee9b45';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + r * 0.9, y + r * 0.2);
          ctx.lineTo(x, y + r * 0.35);
          ctx.fill();
          disc(mid.x, mid.y, mid.r * 0.1, '#27325c');
          disc(mid.x, mid.y + mid.r * 0.4, mid.r * 0.1, '#27325c');
          ctx.restore();
        }

        // 2. Scarf
        if (scarfAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = scarfAlpha;
          ctx.fillStyle = '#c15482';
          ctx.fillRect(x - r, y + r * 0.6, r * 2, r * 0.4);
          ctx.fillRect(x + r * 0.3, y + r * 0.8, r * 0.4, r);
          ctx.restore();
        }

        // 3. Hat
        if (hatAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = hatAlpha;
          ctx.fillStyle = '#4673a3';
          ctx.fillRect(x - r, y - r, r * 2, r * 0.25);
          ctx.fillRect(x - r * 0.6, y - r * 1.8, r * 1.2, r * 0.9);
          ctx.restore();
        }
      }

      // Thrown snowballs (time-based)
      g.throws = g.throws.filter((t) => {
        const k = Math.min(1, (now - t.start) / 420);
        const sx = t.fromX ?? w / 2;
        const sy = t.fromY ?? g.h;
        const x = sx + (t.x - sx) * k;
        const y = sy + (t.y - sy) * k - Math.sin(k * Math.PI) * 65;
        drawShadedBall(x, y, 13 - k * 4, k * 4, 0);
        if (k < 1) return true;
        const hit = g.pengs.find(
          (p, idx) =>
            idx !== t.fromPeng &&
            Math.abs(p.x - t.x) < g.size * 0.55 &&
            t.y > p.y - g.size * 1.15 &&
            t.y < p.y
        );
        if (hit) {
          const hitIdx = g.pengs.indexOf(hit);
          const sx = t.fromX ?? w / 2;
          const pushDir = hit.x >= sx ? 1 : -1;
          hit.wobble = 14;
          hit.vx = pushDir * 55;
          hit.vy = -55;
          if (!t.auto && hitIdx !== -1) setMsg(t.fromPeng >= 0 ? 'Penguin snowball fight!' : 'Got one! Happy wiggle.');
        }
        splash(t.x, t.y, 18);
        sfx.pop();
        return false;
      });

      // Snow particles (time-based)
      g.bits = g.bits.filter((s) => {
        s.vy += 680 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        disc(s.x, s.y, 2.5, '#fff');
        return s.life > 0;
      });

      // Ice shards when a snowman or snowball breaks
      g.iceBits = g.iceBits.filter((s) => {
        s.vy += 820 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vrot * dt;
        s.life -= dt;
        if (s.y >= floor - 3) {
          s.y = floor - 3;
          s.vy = -Math.abs(s.vy) * 0.25;
          s.vx *= 0.72;
        }
        if (s.life <= 0) return false;
        ctx.save();
        ctx.globalAlpha = clamp(s.life / 0.45, 0, 1);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(0, -s.size * 0.65);
        ctx.lineTo(s.size * 0.55, 0);
        ctx.lineTo(0, s.size * 0.65);
        ctx.lineTo(-s.size * 0.55, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return true;
      });

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onFull = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFull);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motionQuery.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('fullscreenchange', onFull);
    };
  }, []);

  const point = (e) => {
    const box = stageRef.current.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  const down = (e) => {
    const g = game.current;
    if (g.drag) return;
    const { x, y } = point(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* Optional capture */
    }
    const ball = [...g.balls].reverse().find((b) => Math.hypot(b.x - x, b.y - y) < b.r + 24);
    const peng =
      !ball &&
      g.pengs.find((p) => Math.abs(p.x - x) < g.size * 0.52 && y > p.y - g.size * 1.15 && y < p.y + 10);

    if (peng) g.hugUntil = 0;

    if (ball) {
      ball.on = null;
      ball.vx = 0;
      ball.vy = 0;
      ball.flung = false;
      g.builtAt = 0;
    }

    const onGround = !ball && !peng && y > g.floor - 48;
    g.drag = {
      id: e.pointerId,
      ball,
      peng,
      ox: ball ? ball.x - x : 0,
      oy: ball ? ball.y - y : 0,
      x,
      y,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      moved: 0,
      onGround,
      brushing: onGround && g.balls.length >= 5,
    };
    g.tooBigWarned = false;
  };

  const move = (e) => {
    const g = game.current;
    const d = g.drag;
    if (!d || d.id !== e.pointerId) return;
    const { x, y } = point(e);
    const now = performance.now();
    const dt = Math.max(0.008, (now - d.lastT) / 1000);
    const dx = x - d.x;
    const dy = y - d.y;
    d.moved += Math.hypot(dx, dy);

    // Smooth pointer velocity for realistic fling
    const instVx = clamp(dx / dt, -1400, 1400);
    const instVy = clamp(dy / dt, -1400, 1400);
    d.vx = d.vx * 0.45 + instVx * 0.55;
    d.vy = d.vy * 0.45 + instVy * 0.55;
    d.lastT = now;

    // Scoop & pack a new snowball naturally when dragging along the snow ground (up to 5 balls)
    if (d.onGround && !d.ball && !d.brushing && d.moved > 10 && g.balls.length < 5) {
      const r = g.startR || 18;
      const newBall = {
        x: clamp(x, r, g.w - r),
        y: g.floor - r,
        r,
        vx: 0,
        vy: 0,
        rot: 0,
        squash: 0,
        flung: false,
        on: null,
      };
      g.balls.push(newBall);
      d.ball = newBall;
      d.ox = 0;
      d.oy = 0;
      sfx.pop();
      setMsg('Keep rolling to grow it, then lift and stack!');
    }

    if (d.ball) {
      const b = d.ball;
      const nextX = clamp(x + d.ox, b.r, g.w - b.r);
      const nextY = clamp(y + d.oy, b.r, g.floor - b.r);
      const onGround = nextY >= g.floor - b.r - 4;

      if (onGround) {
        const rollDx = nextX - b.x;
        b.r = Math.min(g.maxR, b.r + Math.abs(rollDx) * 0.065);
        b.rot += rollDx / b.r;
      }
      b.x = nextX;
      b.y = nextY;

      // Check if held near a smaller ball to warn immediately
      let tooBig = false;
      for (const other of g.balls) {
        if (other === b || other.on === b || other.on?.on === b) continue;
        if (g.balls.some((o) => o.on === other)) continue;
        const near = Math.abs(b.x - other.x) <= Math.max(other.r, b.r) + 10 && b.y < other.y + other.r * 0.55;
        if (near && b.r > other.r + 6) {
          tooBig = true;
          break;
        }
      }
      if (tooBig && !g.tooBigWarned) {
        g.tooBigWarned = true;
        setMsg('That snowball is too big to stack on top.');
      }

      // If dragging a snowman stack into a penguin, crash & break into ice
      const stackMembers = getStackMembers(b, g.balls);
      if (stackMembers.length > 1) {
        const hitPeng = g.pengs.find(
          (p) => Math.abs(p.x - b.x) < g.size * 0.42 + b.r && b.y > p.y - g.size * 1.15 && b.y < p.y + 10
        );
        if (hitPeng) {
          const pushDir = hitPeng.x >= b.x ? 1 : -1;
          hitPeng.wobble = 14;
          hitPeng.vx = pushDir * 55;
          hitPeng.vy = -55;
          shatterToIce(stackMembers, 'Crash! The snowman broke into ice.');
        }
      }
    } else if (d.peng) {
      const margin = Math.max(48, g.size * 0.58);
      d.peng.x = clamp(x, margin, g.w - margin);
      d.peng.y = Math.min(g.floor, y + g.size * 0.5);
      d.peng.goal = d.peng.x;
      d.peng.vx = clamp(dx / dt, -700, 700);
      d.peng.vy = clamp(dy / dt, -700, 700);

      // If a dragged penguin crashes into a snowman stack, break it into ice
      const crashedBall = g.balls.find((b) => {
        const members = getStackMembers(b, g.balls);
        return (
          members.length > 1 &&
          Math.abs(d.peng.x - b.x) < g.size * 0.42 + b.r &&
          b.y > d.peng.y - g.size * 1.15 &&
          b.y < d.peng.y + 10
        );
      });
      if (crashedBall) {
        d.peng.wobble = 14;
        shatterToIce(getStackMembers(crashedBall, g.balls), 'Crash! The snowman broke into ice.');
      }
    }

    if ((d.ball && d.ball.y >= g.floor - d.ball.r - 8) || d.brushing) {
      const i = Math.floor(x / COL);
      for (let k = i - 3; k <= i + 3; k += 1) {
        if (g.pile[k] > 1) g.pile[k] *= 0.6;
      }
    }
    d.x = x;
    d.y = y;
  };

  const up = (e) => {
    const g = game.current;
    const d = g.drag;
    if (!d || d.id !== e.pointerId) return;
    g.drag = null;
    if (e.type === 'pointercancel') return;

    if (d.ball) {
      const b = d.ball;
      // Forgiving stacking check (within 1 radius sideways)
      let best = null;
      let bestDist = Infinity;
      let tooBig = false;
      for (const other of g.balls) {
        if (other === b || other.on === b || other.on?.on === b) continue;
        if (g.balls.some((o) => o.on === other)) continue;
        const horizTolerance = Math.max(other.r, b.r) + 10;
        const dx = Math.abs(b.x - other.x);
        const nearAbove = b.y < other.y + other.r * 0.55 && b.y > other.y - other.r - b.r * 2.2;
        if (dx <= horizTolerance && nearAbove) {
          if (b.r <= other.r + 6) {
            if (dx < bestDist) {
              bestDist = dx;
              best = other;
            }
          } else {
            tooBig = true;
          }
        }
      }

      const recentMove = performance.now() - d.lastT < 70;
      if (best) {
        if (stackDepth(best) >= 4) {
          shatterToIce([...getStackMembers(best, g.balls), b], 'Too tall! The snowman broke into ice.');
        } else {
          b.on = best;
          b.squash = 0.85;
          sfx.click();
          setMsg('Stacked!');
        }
      } else if (tooBig) {
        setMsg('That snowball is too big to stack on top.');
      } else if (recentMove && Math.hypot(d.vx, d.vy) > 95) {
        b.vx = d.vx * 0.85;
        b.vy = d.vy * 0.85;
        b.flung = true;
      }
    } else if (d.peng) {
      if (d.moved < 8) {
        d.peng.vy = -440;
        sfx.squeak();
        const idx = g.pengs.indexOf(d.peng);
        const otherPeng = g.pengs[1 - idx];
        if (otherPeng) {
          g.throws.push({
            fromX: d.peng.x,
            fromY: d.peng.y - g.size * 0.62,
            x: otherPeng.x,
            y: otherPeng.y - g.size * 0.55,
            start: performance.now(),
            fromPeng: idx,
          });
        }
      }
    } else if (d.moved < 12 && !d.onGround) {
      g.throws.push({ fromX: g.w / 2, fromY: g.h, x: d.x, y: d.y, start: performance.now(), fromPeng: -1 });
    }
  };

  const chooseLevel = (name) => {
    game.current.level = name;
    setLevel(name);
  };

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else rootRef.current.requestFullscreen().catch(() => setMsg('Fullscreen is not available here.'));
  };

  return (
    <div className="play" ref={rootRef}>
      <header className="play-top">
        <button type="button" aria-label="Back" onClick={() => navigate('/calm')}><ArrowLeft /></button>
        <h1>Play in the snow</h1>
        <div className="play-tools">
          {document.fullscreenEnabled && (
            <button type="button" aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} onClick={toggleFull}>
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
          <button
            type="button"
            aria-label="Sound"
            aria-pressed={sound}
            onClick={() => {
              setSound(toggleSound());
              sfx.pop();
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
      </header>
      <p className="play-msg" aria-live="polite">{msg}</p>
      <div className="play-stage" ref={stageRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="play-sky" aria-hidden="true">
          <div className="play-stars">
            {PLAY_STARS.map((star) =>
              star.kind === 'sparkle' ? (
                <svg
                  key={star.id}
                  viewBox="0 0 24 24"
                  className={`play-star play-star-sparkle${star.twinkle ? ' is-twinkling' : ''}`}
                  style={{
                    left: star.left,
                    top: star.top,
                    opacity: star.opacity,
                    animationDelay: star.delay,
                    animationDuration: star.duration,
                  }}
                >
                  <path d="M12 2 L13.8 10.2 L22 12 L13.8 13.8 L12 22 L10.2 13.8 L2 12 L10.2 10.2 Z" />
                </svg>
              ) : (
                <span
                  key={star.id}
                  className={`play-star play-star-${star.kind}${star.twinkle ? ' is-twinkling' : ''}`}
                  style={{
                    left: star.left,
                    top: star.top,
                    opacity: star.opacity,
                    animationDelay: star.delay,
                    animationDuration: star.duration,
                  }}
                />
              )
            )}
          </div>
          <div className="play-shooting-star" />
          <div className="play-blue-moon">
            <svg viewBox="0 0 120 120">
              <defs>
                <radialGradient id="play-moon-disc" cx="35%" cy="32%" r="70%">
                  <stop offset="0%" stopColor="#f2f9ff" />
                  <stop offset="55%" stopColor="#cde5ff" />
                  <stop offset="100%" stopColor="#94bef0" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="60" r="48" fill="url(#play-moon-disc)" />
              <circle cx="42" cy="44" r="9" fill="#89b5e8" opacity="0.45" />
              <circle cx="72" cy="38" r="5.5" fill="#89b5e8" opacity="0.38" />
              <ellipse cx="66" cy="70" rx="11" ry="8" fill="#82aee3" opacity="0.4" />
              <circle cx="38" cy="74" r="4.5" fill="#82aee3" opacity="0.36" />
              <circle cx="82" cy="58" r="3.8" fill="#89b5e8" opacity="0.34" />
            </svg>
          </div>
          <div className="play-moon-ground-glow" />
        </div>
        {['sunshine', 'moonlight'].map((id, i) => (
          <div className="play-peng" ref={pengRefs[i]} key={id}>
            <div><CompanionFigure companion={id} size={120} interactive={false} /></div>
          </div>
        ))}
        <canvas ref={canvasRef} />
        <div className="play-heart" ref={heartRef}><Heart size={40} fill="currentColor" /></div>
      </div>
      <div className="play-bar">
        <div className="play-levels" role="group" aria-label="Snowfall">
          {Object.keys(LEVELS).map((name) => (
            <button type="button" key={name} aria-pressed={level === name} onClick={() => chooseLevel(name)}>
              {name}
            </button>
          ))}
        </div>
        <button type="button" onClick={hug}><Heart size={18} />Hug</button>
        <button type="button" onClick={brush}><Snowflake size={18} />Brush</button>
        <div className="play-snowball-actions" role="group" aria-label="Snowball controls">
          <button type="button" onClick={addSnowball}>Add snowball</button>
          <button type="button" onClick={throwSnowball}>Throw</button>
          <button type="button" onClick={rebuild}>Rebuild</button>
        </div>
      </div>
    </div>
  );
}
