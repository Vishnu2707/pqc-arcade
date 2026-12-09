import { Suspense, lazy, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Cpu, Eye, FlaskConical, Lightbulb, Loader2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { SectionTitle, TONE_BG } from '../components/ui';

const SOFT: Record<string, string> = { mint: 'bg-mint', lilac: 'bg-lilac', peach: 'bg-peach', sky: 'bg-sky', lemon: 'bg-lemon', rose: 'bg-rose' };
import { TOOLS, TOOL_ALIASES, TOOL_BY_ID } from '../content/tools';

const VIEWS: Record<string, React.LazyExoticComponent<ComponentType>> = {
  hash: lazy(() => import('../sandbox/HashLab')),
  kem: lazy(() => import('../sandbox/KemLab')),
  sig: lazy(() => import('../sandbox/SigLab')),
  hybrid: lazy(() => import('../sandbox/HybridLab')),
  lattice: lazy(() => import('../sandbox/LatticeLab')),
  lwe: lazy(() => import('../sandbox/LweLab')),
  hashsig: lazy(() => import('../sandbox/HashSigLab')),
  handshake: lazy(() => import('../sandbox/HandshakeLab')),
  bench: lazy(() => import('../sandbox/BenchLab')),
  mosca: lazy(() => import('../sandbox/MoscaLab')),
  cert: lazy(() => import('../sandbox/CertLab')),
};

export default function Sandbox() {
  const { tool } = useParams();
  if (!tool) return <SandboxIndex />;
  if (TOOL_ALIASES[tool]) return <Navigate to={`/sandbox/${TOOL_ALIASES[tool]}`} replace />;
  if (!TOOL_BY_ID.has(tool)) return <Navigate to="/sandbox" replace />;
  return <ToolPage id={tool} />;
}

function SandboxIndex() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker={t('sb.kicker', { n: TOOLS.length })} title={t('sb.title')} sub={t('sb.sub')} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((x, i) => (
          <motion.div key={x.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Link to={`/sandbox/${x.id}`} className="arcade group flex h-full flex-col p-5 transition hover:-translate-y-1">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink ${TONE_BG[x.tint]}`}>
                  <FlaskConical size={18} />
                </span>
                <h2 className="font-display text-lg leading-tight font-bold">{x.title}</h2>
              </div>
              <p className="mt-3 flex-1 text-[13px] text-ink-soft">{x.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                {x.tags.map((g) => (
                  <span key={g} className="chip">
                    {g}
                  </span>
                ))}
                {x.worker && (
                  <span className="chip bg-lemon">
                    <Cpu size={11} /> {t('sb.worker')}
                  </span>
                )}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-[11px] text-ink-soft">{t('sb.disclaimer')}</p>
    </div>
  );
}

function ToolPage({ id }: { id: string }) {
  const { t } = useI18n();
  const tool = TOOL_BY_ID.get(id)!;
  const View = VIEWS[id];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/sandbox" className="mb-4 inline-flex items-center gap-1 text-xs font-bold underline">
        <ArrowLeft size={14} /> {t('sb.allTools')}
      </Link>
      <header className="mb-5">
        <h1 className="font-display text-3xl font-bold">{tool.title}</h1>
        <p className="mt-1 text-[14px] text-ink-soft">{tool.blurb}</p>
      </header>
      <div className="mb-5 grid gap-3 md:grid-cols-2">
        <div className={`arcade-sm p-3 text-[13px] ${SOFT[tool.tint]}`}>
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase">
            <Eye size={13} /> {t('sb.see')}
          </div>
          {tool.see}
        </div>
        <div className="arcade-sm bg-card p-3 text-[13px]">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase">
            <Lightbulb size={13} /> {t('sb.try')}
          </div>
          {tool.tryThis}
        </div>
      </div>
      <motion.section key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="arcade p-6" aria-label={tool.title}>
        <Suspense
          fallback={
            <div className="flex items-center gap-2 text-sm">
              <Loader2 size={16} className="animate-spin" /> {t('sb.loading')}
            </div>
          }
        >
          <View />
        </Suspense>
      </motion.section>
      <p className="mt-4 text-[11px] text-ink-soft">{t('sb.disclaimer')}</p>
    </div>
  );
}
