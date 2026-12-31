'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { getNewYearSeason, newYearDismissKey } from '@/lib/newYear';

const COLORS = ['#818cf8', '#fbbf24', '#f8fafc', '#fb7185', '#34d399'];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  listeners.forEach((listener) => listener());
}

function isDismissed(year: number) {
  try {
    return localStorage.getItem(newYearDismissKey(year)) === '1';
  } catch {
    return false;
  }
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
};

type Rocket = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
};

function NewYearFireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let running = true;
    let width = 0;
    let height = 0;
    let lastBurst = 0;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    const mobile = window.innerWidth < 640;
    const burstCount = mobile ? 14 : 22;
    const maxParticles = mobile ? 70 : 120;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const burst = (x: number, y: number, color: string) => {
      for (let i = 0; i < burstCount; i += 1) {
        if (particles.length >= maxParticles) break;
        const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.2;
        const speed = 1.1 + Math.random() * 2.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 0.7 + Math.random() * 0.45,
          color: Math.random() > 0.35 ? color : COLORS[i % COLORS.length],
          size: 1.4 + Math.random() * 1.6,
        });
      }
    };

    const launch = () => {
      rockets.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height + 8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -(6.2 + Math.random() * 1.8),
        targetY: height * (0.16 + Math.random() * 0.28),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    const tick = (now: number) => {
      if (!running) return;
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      if (now - lastBurst > (mobile ? 2200 : 1700) && rockets.length < 2) {
        launch();
        lastBurst = now;
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.x += rocket.vx;
        rocket.y += rocket.vy;
        rocket.vy += 0.035;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = rocket.color;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (rocket.y <= rocket.targetY || rocket.vy >= -1.2) {
          burst(rocket.x, rocket.y, rocket.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.028;
        p.vx *= 0.992;
        p.life -= 0.016 / p.maxLife;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(p.life, 0) * 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    resize();
    launch();
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[35]"
    />
  );
}

export default function NewYearEffect() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const reduceMotion = useReducedMotion();
  const season = mounted ? getNewYearSeason() : null;
  const dismissed = useSyncExternalStore(
    subscribe,
    () => (season ? isDismissed(season.year) : true),
    () => true,
  );
  const [closed, setClosed] = useState(false);

  if (!season || dismissed || closed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(newYearDismissKey(season.year), '1');
    } catch {}
    setClosed(true);
    emit();
  };

  return (
    <>
      {reduceMotion ? null : <NewYearFireworks />}
      <AnimatePresence>
        <motion.div
          key={`new-year-${season.year}`}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ type: 'spring', visualDuration: 0.28, bounce: 0.12 }}
          className="shrink-0 border-b border-indigo-100 bg-indigo-50/90 px-3 py-2 dark:border-indigo-900/60 dark:bg-indigo-950/70"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-black text-indigo-950 dark:text-indigo-50">
              <span className="mr-1.5 text-indigo-500 dark:text-indigo-300">{season.year}</span>
              {season.eve ? '곧 새해가 밝아와요' : '새해 복 많이 받으세요'}
            </p>
            <button
              type="button"
              onClick={dismiss}
              className="shrink-0 rounded-lg p-1 text-indigo-400 transition-colors hover:bg-indigo-100 hover:text-indigo-700 dark:hover:bg-indigo-900 dark:hover:text-indigo-200"
              aria-label="신년 효과 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
