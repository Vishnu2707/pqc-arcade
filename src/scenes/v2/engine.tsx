import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';

/**
 * Scene engine for the v2 schematic scenes.
 *
 * A scene is a list of beats (a handshake flight, a key rotation, a replay).
 * The timeline value t runs from 0 to beats.length; beat i plays while t is in [i, i+1).
 * The lesson step picks the starting beat through s.beat, the controls let the reader
 * play, pause, step and scrub, and reduced motion snaps t to whole beats so every
 * frame is a still, readable picture.
 */

export const VW = 900;
export const VH = 520;

export interface Beat {
  label: string;
}

export interface Timeline {
  t: number;
  beat: number;
  frac: number;
  playing: boolean;
  reduced: boolean;
  total: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  /** set by SceneShell from an IntersectionObserver */
  visible: { current: boolean };
}

const BEAT_MS = 1700;

export function useTimeline(total: number, opts: { start?: number; autoplay?: boolean; paused?: boolean; loop?: boolean } = {}): Timeline {
  const reduced = !!useReducedMotion();
  const start = Math.min(Math.max(0, opts.start ?? 0), total);
  // under reduced motion show the finished state of the starting beat
  const [t, setT] = useState(reduced ? Math.min(total, start + 1) : start);
  const [playing, setPlaying] = useState(!reduced && (opts.autoplay ?? true));
  const visible = useRef(true);
  const raf = useRef(0);
  const last = useRef(0);
  const extPaused = !!opts.paused;

  useEffect(() => {
    setT(reduced ? Math.min(total, start + 1) : start);
    setPlaying(!reduced && (opts.autoplay ?? true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, total, reduced]);

  useEffect(() => {
    if (!playing || extPaused || reduced) return;
    last.current = performance.now();
    const tick = (now: number) => {
      const dt = now - last.current;
      last.current = now;
      if (visible.current) {
        setT((v) => {
          const n = v + dt / BEAT_MS;
          if (n >= total) {
            if (opts.loop) return 0;
            setPlaying(false);
            return total;
          }
          return n;
        });
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, extPaused, reduced, total, opts.loop]);

  const seek = useCallback((v: number) => setT(Math.min(total, Math.max(0, v))), [total]);
  const play = () => {
    if (reduced) {
      setT((v) => Math.min(total, Math.floor(v) + 1));
      return;
    }
    if (t >= total) setT(0);
    setPlaying(true);
  };
  return {
    t,
    beat: Math.min(total - 1, Math.floor(t)),
    frac: t >= total ? 1 : t - Math.floor(t),
    playing: playing && !extPaused,
    reduced,
    total,
    play,
    pause: () => setPlaying(false),
    toggle: () => (playing ? setPlaying(false) : play()),
    next: () => {
      setPlaying(false);
      setT((v) => Math.min(total, Math.floor(v) + 1));
    },
    prev: () => {
      setPlaying(false);
      setT((v) => Math.max(0, Number.isInteger(v) ? v - 1 : Math.floor(v)));
    },
    seek,
    visible,
  };
}

/** progress of beat i on the timeline: 0 before, 0..1 while playing, 1 after */
export const beatP = (tl: Pick<Timeline, 't'>, i: number) => Math.min(1, Math.max(0, tl.t - i));

/* ---------------- inspector card ---------------- */

export interface InspectField {
  k: string;
  v: string;
  bytes?: number;
}
export interface InspectData {
  title: string;
  tone?: 'good' | 'bad' | 'warn';
  fields: InspectField[];
  note?: string;
}

const InspectCtx = createContext<(d: InspectData | null) => void>(() => {});
export const useInspect = () => useContext(InspectCtx);

function InspectorCard({ d, onClose }: { d: InspectData; onClose: () => void }) {
  const total = d.fields.reduce((n, f) => n + (f.bytes ?? 0), 0);
  return (
    <div role="dialog" aria-label={d.title} className="arcade-sm absolute right-2 bottom-14 z-20 w-[min(300px,calc(100%-1rem))] p-3 text-[11.5px]">
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-line pb-1">
        <span className={`font-bold ${d.tone === 'bad' ? 'text-rose-ink' : d.tone === 'good' ? 'text-mint-ink' : ''}`}>{d.title}</span>
        <button onClick={onClose} aria-label="Close" className="rounded p-0.5 hover:bg-paper-2">
          <X size={13} />
        </button>
      </div>
      <table className="w-full">
        <tbody>
          {d.fields.map((f) => (
            <tr key={f.k} className="align-top">
              <td className="pr-2 text-ink-soft">{f.k}</td>
              <td className="font-mono">{f.v}</td>
              <td className="pl-2 text-right font-mono whitespace-nowrap">{f.bytes !== undefined ? `${f.bytes.toLocaleString()} B` : ''}</td>
            </tr>
          ))}
          {total > 0 && (
            <tr className="border-t border-line font-bold">
              <td className="pt-1">total</td>
              <td />
              <td className="pt-1 text-right font-mono">{total.toLocaleString()} B</td>
            </tr>
          )}
        </tbody>
      </table>
      {d.note && <p className="mt-1.5 text-[11px] text-ink-soft">{d.note}</p>}
    </div>
  );
}

/* ---------------- shell ---------------- */

export function SceneShell({
  tl,
  beats,
  label,
  children,
  toolbar,
  overlay,
}: {
  tl: Timeline;
  beats: Beat[];
  label: string;
  children: ReactNode;
  /** scene-specific toggles and sliders */
  toolbar?: ReactNode;
  /** html drawn over the svg, positioned in percent */
  overlay?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [inspect, setInspect] = useState<InspectData | null>(null);
  const vis = tl.visible;

  // pause the clock while the scene is scrolled out of view
  useEffect(() => {
    const el = box.current;
    if (!el || !vis) return;
    const io = new IntersectionObserver(([e]) => (vis.current = e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [vis]);

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (e.key === '.') tl.next();
    else if (e.key === ',') tl.prev();
    else return;
    e.preventDefault();
  };

  const cur = beats[Math.min(beats.length - 1, tl.beat)];
  return (
    <InspectCtx.Provider value={setInspect}>
      <div ref={box} className="scene-dots relative flex h-full w-full flex-col" onKeyDown={onKey}>
        {toolbar && <div className="relative z-10 flex flex-wrap items-center gap-1.5 px-2 pt-2 text-[11px]">{toolbar}</div>}
        <div className="relative min-h-0 flex-1">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full select-none" role="img" aria-label={`${label}. ${cur?.label ?? ''}`}>
            {children}
          </svg>
          {overlay}
          {inspect && <InspectorCard d={inspect} onClose={() => setInspect(null)} />}
        </div>
        <div className="relative z-10 flex items-center gap-2 border-t-2 border-ink bg-card/90 px-2 py-1.5">
          <button className="ctl" onClick={tl.prev} aria-label="Previous beat" title="Previous beat (,)">
            <SkipBack size={13} />
          </button>
          <button className="ctl bg-mint" onClick={tl.toggle} aria-label={tl.playing ? 'Pause' : 'Play'}>
            {tl.playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button className="ctl" onClick={tl.next} aria-label="Next beat" title="Next beat (.)">
            <SkipForward size={13} />
          </button>
          <input
            type="range"
            min={0}
            max={tl.total}
            step={tl.reduced ? 1 : 0.01}
            value={tl.t}
            onChange={(e) => {
              tl.pause();
              tl.seek(parseFloat(e.target.value));
            }}
            aria-label="Scrub timeline"
            aria-valuetext={cur?.label}
            className="scrub min-w-0 flex-1"
          />
          <span className="max-w-[45%] truncate text-[11px] font-bold" aria-live="polite">
            {Math.min(beats.length, tl.beat + 1)}/{beats.length} · {cur?.label}
          </span>
        </div>
      </div>
    </InspectCtx.Provider>
  );
}

/** small pill button used in scene toolbars */
export function Toggle({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} title={title} className={`rounded-md border-2 px-2 py-0.5 font-bold ${on ? 'border-ink bg-lilac shadow-[2px_2px_0_var(--shadow)]' : 'border-line bg-card'}`}>
      {children}
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex overflow-hidden rounded-md border-2 border-ink bg-card">
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} className={`px-2 py-0.5 font-bold ${value === o.v ? 'bg-sky' : ''}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, fmt }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="flex items-center gap-1.5 rounded-md border-2 border-line bg-card px-2 py-0.5 font-bold">
      {label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="scrub w-20 sm:w-28" />
      <span className="w-12 text-right font-mono">{fmt ? fmt(value) : value}</span>
    </label>
  );
}

/* ---------------- canvas ---------------- */

/** a canvas that tracks its css size and draws at device pixel ratio */
export function useHiDpiCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const c = ref.current;
    if (!c || !size.w) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    c.width = Math.round(size.w * dpr);
    c.height = Math.round(size.h * dpr);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);
    draw(ctx, size.w, size.h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, ...deps]);
  return ref;
}

/** read a css custom property, so canvases follow the theme */
export function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#000';
}
