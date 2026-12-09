import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import { useHiDpiCanvas, cssVar } from '../scenes/v2/engine';

export type Bytes = Uint8Array;
export const enc = new TextEncoder();
export const hex = (b?: Bytes, n = 48) => (b ? Array.from(b.slice(0, n), (x) => x.toString(16).padStart(2, '0')).join('') + (b.length > n ? '…' : '') : '');
export const same = (a?: Bytes, b?: Bytes) => !!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]);
export const fmtMs = (v?: number) => (v === undefined ? '-' : v < 1 ? `${(v * 1000).toFixed(0)} µs` : v < 1000 ? `${v.toFixed(1)} ms` : `${(v / 1000).toFixed(2)} s`);

export function Out({ label, value, bytes, tone, children }: { label: string; value?: string; bytes?: number; tone?: 'good' | 'bad'; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className={`arcade-sm p-3 ${tone === 'good' ? 'bg-mint' : tone === 'bad' ? 'bg-rose' : ''}`}>
      <div className="mb-1 flex justify-between gap-2 text-[10px] font-bold tracking-widest text-ink-soft uppercase">
        <span>{label}</span>
        {bytes !== undefined && <span className="shrink-0">{t('sb.bytes', { n: bytes.toLocaleString() })}</span>}
      </div>
      {value !== undefined && <div className="font-mono text-[12px] break-all">{value || '-'}</div>}
      {children}
    </div>
  );
}

/** every byte drawn as one coloured cell, so sizes and randomness are visible at a glance */
export function ByteStrip({ bytes, mark, label }: { bytes?: Bytes; mark?: number; label: string }) {
  const ref = useHiDpiCanvas(
    (ctx, w, h) => {
      if (!bytes) return;
      // pick a square cell size that fits every byte into the strip
      const cell = Math.max(0.5, Math.min(6, Math.sqrt((w * h) / bytes.length)));
      const cols = Math.max(1, Math.floor(w / cell));
      const gap = cell > 2.5 ? 0.5 : 0;
      for (let i = 0; i < bytes.length; i++) {
        const v = bytes[i];
        ctx.fillStyle = `hsl(${150 + (v / 255) * 120} 55% ${35 + (v / 255) * 40}%)`;
        ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell - gap, cell - gap);
      }
      if (mark !== undefined && mark < bytes.length) {
        ctx.strokeStyle = cssVar('--ink');
        ctx.lineWidth = 2;
        ctx.strokeRect((mark % cols) * cell - 3, Math.floor(mark / cols) * cell - 3, cell + 6, cell + 6);
      }
    },
    [bytes, mark],
  );
  return <canvas ref={ref} role="img" aria-label={label} className="mt-2 block h-12 w-full rounded border border-line bg-paper-2" />;
}

/** horizontal bars, scaled to the largest value or to a log scale when values span orders of magnitude */
export function Bars({ rows, unit, log }: { rows: { label: string; value: number; tint?: string; note?: string }[]; unit: (v: number) => string; log?: boolean }) {
  // log mode is for millisecond timings: scale in microseconds so sub-ms values still separate
  const f = (v: number) => (log ? Math.log10(1 + v * 1000) : v);
  const max = Math.max(...rows.map((r) => f(r.value)), 1e-9);
  return (
    <div className="space-y-1.5">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[120px_1fr_auto] items-center gap-2 text-[12px] sm:grid-cols-[160px_1fr_auto]">
          <span className="truncate font-bold">{r.label}</span>
          <div className="h-4 overflow-hidden rounded border-2 border-ink bg-card">
            <div className={`h-full ${r.tint ?? 'bg-sky'}`} style={{ width: `${Math.max(1.5, (f(r.value) / max) * 100)}%` }} />
          </div>
          <span className="w-24 text-right font-mono">{unit(r.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[] | { v: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const opts = (options as (T | { v: T; label: string })[]).map((o) => (typeof o === 'string' ? { v: o, label: o } : o));
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {opts.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${value === o.v ? 'border-ink bg-mint shadow-[2px_2px_0_var(--shadow)]' : 'border-line bg-card'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Range({ label, value, min, max, step = 1, onChange, fmt }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="block text-xs font-bold">
      <span className="flex justify-between">
        <span>{label}</span>
        <span className="font-mono">{fmt ? fmt(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="mt-1 w-full accent-[var(--lilac-ink)]" />
    </label>
  );
}
