import { useState } from 'react';
import { useI18n } from '../i18n';
import { Range } from './kit';

const PRESETS = [
  { k: 'sb.mosca.p.session', x: 1, y: 3 },
  { k: 'sb.mosca.p.finance', x: 7, y: 5 },
  { k: 'sb.mosca.p.health', x: 25, y: 6 },
  { k: 'sb.mosca.p.state', x: 50, y: 8 },
] as const;

export default function MoscaLab() {
  const { t } = useI18n();
  const now = new Date().getFullYear();
  const [x, setX] = useState(10);
  const [y, setY] = useState(5);
  const [z, setZ] = useState(12);
  const gap = x + y - z;
  const startBy = now + z - x - y;
  const span = Math.max(x + y, z) + 6;
  const W = 600;
  const X = (yr: number) => 20 + ((yr - now) / span) * (W - 40);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.k}
            className="btn text-xs"
            onClick={() => {
              setX(p.x);
              setY(p.y);
            }}
          >
            {t(p.k)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Range label={t('sb.mosca.x')} value={x} min={0} max={60} onChange={setX} fmt={(v) => `${v} y`} />
        <Range label={t('sb.mosca.y')} value={y} min={0} max={20} onChange={setY} fmt={(v) => `${v} y`} />
        <Range label={t('sb.mosca.z')} value={z} min={1} max={40} onChange={setZ} fmt={(v) => `${v} y`} />
      </div>

      <svg viewBox={`0 0 ${W} 200`} className="w-full rounded-xl border-2 border-ink bg-card" role="img" aria-label={t('sb.mosca.timeline')}>
        {Array.from({ length: Math.floor(span / 5) + 1 }, (_, i) => now + i * 5).map((yr) => (
          <g key={yr}>
            <line x1={X(yr)} x2={X(yr)} y1={20} y2={165} stroke="var(--line)" />
            <text x={X(yr)} y={186} fontSize={11} textAnchor="middle">
              {yr}
            </text>
          </g>
        ))}
        <rect x={X(now)} y={40} width={Math.max(2, X(now + y) - X(now))} height={22} rx={5} fill="var(--sky)" stroke="var(--ink)" strokeWidth={2} />
        <text x={X(now)} y={33} fontSize={12} fontWeight={700}>
          y · {t('sb.mosca.migrate')}
        </text>
        <rect x={X(now + y)} y={92} width={Math.max(2, X(now + y + x) - X(now + y))} height={22} rx={5} fill="var(--lemon)" stroke="var(--ink)" strokeWidth={2} />
        <text x={Math.min(X(now + y), W - 230)} y={85} fontSize={12} fontWeight={700}>
          x · {t('sb.mosca.secret')}
        </text>
        {gap > 0 && <rect x={X(now + z)} y={92} width={X(now + y + x) - X(now + z)} height={22} fill="var(--rose-ink)" opacity={0.45} />}
        <line x1={X(now + z)} x2={X(now + z)} y1={20} y2={165} stroke="var(--rose-ink)" strokeWidth={3} strokeDasharray="6 4" />
        <text x={Math.min(X(now + z) + 6, W - 170)} y={140} fontSize={12} fontWeight={700} fill="var(--rose-ink)">
          z · {t('sb.mosca.crqc')} ({now + z})
        </text>
      </svg>

      <div role="status" className={`arcade-sm p-4 ${gap > 0 ? 'bg-rose' : 'bg-mint'}`}>
        <div className="font-mono text-sm font-bold">
          x + y = {x + y} {gap > 0 ? '>' : '≤'} z = {z}
        </div>
        <p className="mt-1 text-[13px]">{gap > 0 ? t('sb.mosca.exposed', { n: gap }) : t('sb.mosca.ok', { n: -gap })}</p>
        <p className="mt-1 text-[13px] font-bold">{startBy < now ? t('sb.mosca.late', { n: now - startBy }) : t('sb.mosca.startBy', { yr: startBy })}</p>
      </div>
    </div>
  );
}
