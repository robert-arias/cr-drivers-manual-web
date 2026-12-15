import { useRef, useState } from 'react';

/** One confetti particle's randomized flight parameters. */
export interface Seed {
  left: string;
  dx: number;
  dy: number;
  rot: number;
  size: string;
  round: boolean;
  hue: number;
  dur: string;
  delay: string;
}

/** Confetti in the eight chapter colours. */
const HUES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `var(--ch-0${n})`);

/** Animation phase: `seed` (placed, not yet moving) → `fly` (animating) → null. */
export type BurstPhase = 'seed' | 'fly' | null;

/**
 * Owns the confetti burst fired on a correct answer. Seeds live in a ref (they
 * don't need to trigger renders); only the phase transitions do. Call `spawn()`
 * to fire; render `<ConfettiBurst>` inside the celebrating option.
 */
export function useConfetti() {
  const [phase, setPhase] = useState<BurstPhase>(null);
  const seeds = useRef<Seed[]>([]);

  const spawn = () => {
    const list: Seed[] = [];
    for (let n = 0; n < 22; n++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      list.push({
        left: `${(8 + Math.random() * 84).toFixed(1)}%`,
        dx: Math.round(Math.cos(a) * (30 + Math.random() * 90)),
        dy: Math.round(Math.sin(a) * (34 + Math.random() * 74) - Math.random() * 18),
        rot: Math.round(Math.random() * 320 - 160),
        size: `${(3 + Math.random() * 5).toFixed(1)}px`,
        round: Math.random() > 0.45,
        hue: n % HUES.length,
        dur: `${Math.round(620 + Math.random() * 480)}ms`,
        delay: `${Math.round(Math.random() * 150)}ms`,
      });
    }
    seeds.current = list;
    setPhase('seed');
    setTimeout(() => setPhase('fly'), 30);
    setTimeout(() => setPhase(null), 1500);
  };

  return { seeds, phase, spawn };
}

/** Renders the particle spray for a single option. Nothing until a burst fires. */
export default function ConfettiBurst({ seeds, phase }: { seeds: Seed[]; phase: BurstPhase }) {
  if (!phase) return null;
  return (
    <span className="option__burst" aria-hidden="true">
      {seeds.map((s, k) => (
        <span
          key={k}
          className="particle"
          style={{
            left: s.left,
            width: s.size,
            height: s.size,
            borderRadius: s.round ? '50%' : '1px',
            background: HUES[s.hue],
            opacity: phase === 'fly' ? 0 : 1,
            transform:
              phase === 'fly'
                ? `translate(${s.dx}px, ${s.dy}px) rotate(${s.rot}deg) scale(0.4)`
                : 'translate(0,0) rotate(0deg) scale(1)',
            transition: `transform ${s.dur} cubic-bezier(.16,.84,.36,1) ${s.delay}, opacity ${s.dur} ease-out ${s.delay}`,
          }}
        />
      ))}
    </span>
  );
}
