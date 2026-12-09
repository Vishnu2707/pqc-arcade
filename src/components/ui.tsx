import { lazy, Suspense, type ReactNode } from 'react';
import { levelFor } from '../content/badges';

const Tex = lazy(() => import('./Tex'));

/** tiny inline formatter: **bold**, `code`, $inline maths$ and $$display maths$$ */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('$$') ? (
          <Suspense key={i} fallback={<code>{p.slice(2, -2)}</code>}>
            <Tex tex={p.slice(2, -2)} block />
          </Suspense>
        ) : p.startsWith('$') && p.length > 2 ? (
          <Suspense key={i} fallback={<code>{p.slice(1, -1)}</code>}>
            <Tex tex={p.slice(1, -1)} />
          </Suspense>
        ) : p.startsWith('**') ? (
          <strong key={i} className="font-bold text-ink">
            {p.slice(2, -2)}
          </strong>
        ) : p.startsWith('`') ? (
          <code key={i} className="rounded border border-line bg-paper-2 px-1 text-[0.92em]">
            {p.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export const TONE_BG: Record<string, string> = {
  mint: 'bg-mint text-mint-ink',
  lilac: 'bg-lilac text-lilac-ink',
  peach: 'bg-peach text-peach-ink',
  sky: 'bg-sky text-sky-ink',
  lemon: 'bg-lemon text-lemon-ink',
  rose: 'bg-rose text-rose-ink',
};

export function LevelBar({ xp, compact }: { xp: number; compact?: boolean }) {
  const lv = levelFor(xp);
  return (
    <div className={compact ? '' : 'space-y-1'}>
      {!compact && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold">
            Lv {lv.index} · {lv.name}
          </span>
          <span className="text-ink-soft">{lv.next ? `${xp} / ${lv.next} XP` : `${xp} XP`}</span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-ink bg-card">
        <div className="h-full bg-mint transition-all duration-700" style={{ width: `${Math.round(lv.pct * 100)}%`, background: 'linear-gradient(90deg, var(--mint), var(--sky))' }} />
      </div>
    </div>
  );
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      {kicker && <div className="mb-2 text-xs font-bold tracking-[0.2em] text-ink-soft uppercase">{kicker}</div>}
      <h1 className="font-display text-3xl font-bold md:text-4xl">{title}</h1>
      {sub && <p className="mt-2 max-w-2xl text-ink-soft">{sub}</p>}
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`arcade p-5 ${className}`}>{children}</div>;
}
