import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { LinkedInIcon } from './icons';
import { BADGE_BY_ID, type BadgeDef } from '../content/badges';
import { useProgress } from '../store/progress';
import { useI18n } from '../i18n';
import { badgeSvg, downloadPng, linkedInAddUrl, linkedInShareUrl, svgDataUrl, verifyUrl, type BadgeRecord } from '../lib/badge';

export function BadgeImage({ badge, locked, name, date, code, tasks, className = '' }: { badge: BadgeDef; locked?: boolean; name?: string; date?: string; code?: string; tasks?: number; className?: string }) {
  return <img src={svgDataUrl(badgeSvg(badge, { locked, name, date, code, tasks }))} alt={`${badge.name} badge`} className={className} draggable={false} />;
}

export function BadgeShare({ badge }: { badge: BadgeDef }) {
  const { t } = useI18n();
  const { state, setName, user } = useProgress();
  const earned = state.badges[badge.id];
  const [copied, setCopied] = useState(false);
  if (!earned) return null;
  const rec: BadgeRecord = { b: badge.id, n: state.name || user?.name || 'PQC Arcade learner', d: earned.at, c: earned.code, v: earned.via ?? 'local', ...(earned.tasks ? { t: earned.tasks, f: earned.done } : {}) };
  const url = verifyUrl(rec);
  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold">
        {t('badge.yourName')}
        <input
          value={state.name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          placeholder="Ada Lovelace"
          className="arcade-sm mt-1 block w-full px-3 py-2 text-sm font-normal outline-none"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn justify-center text-xs" onClick={() => downloadPng(badgeSvg(badge, { name: rec.n, date: rec.d, code: rec.c, tasks: rec.t }), `pqc-arcade-${badge.id}.png`)}>
          <Download size={14} /> {t('badge.download')}
        </button>
        <button
          className="btn justify-center text-xs"
          onClick={() => {
            navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t('badge.copied') : t('badge.copyLink')}
        </button>
        <a className="btn justify-center bg-sky text-xs" href={linkedInAddUrl(badge, rec)} target="_blank" rel="noreferrer">
          <LinkedInIcon /> {t('badge.linkedinAdd')}
        </a>
        <a className="btn justify-center text-xs" href={linkedInShareUrl(url)} target="_blank" rel="noreferrer">
          <Share2 size={14} /> {t('badge.linkedinPost')}
        </a>
      </div>
      <p className="text-[11px] text-ink-soft">
        Tip: download the PNG and attach it to your LinkedIn post. Credential ID <span className="font-bold">{earned.code}</span>.
      </p>
    </div>
  );
}

export default function BadgeModal() {
  const { badgeModal, closeBadge, state } = useProgress();
  const { t } = useI18n();
  const badge = badgeModal ? BADGE_BY_ID.get(badgeModal) : undefined;
  const earned = badge ? state.badges[badge.id] : undefined;
  useEffect(() => {
    if (!badgeModal) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && closeBadge();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [badgeModal, closeBadge]);
  return (
    <AnimatePresence>
      {badge && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeBadge}>
          <motion.div
            className="arcade relative w-full max-w-md p-6"
            initial={{ scale: 0.8, rotate: -3 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={badge.name}
          >
            <button className="absolute top-3 right-3 p-1" onClick={closeBadge} aria-label="close">
              <X size={16} />
            </button>
            <div className="mb-1 text-center font-pixel text-[10px] text-ink-soft">{earned ? t('badge.unlocked') : t('badge.locked')}</div>
            <motion.div initial={{ rotateY: 180 }} animate={{ rotateY: 0 }} transition={{ duration: 0.9 }}>
              <BadgeImage badge={badge} locked={!earned} name={state.name || undefined} date={earned?.at} code={earned?.code} tasks={earned?.tasks} className="mx-auto w-60" />
            </motion.div>
            <h2 className="mt-2 text-center font-display text-2xl font-bold">{badge.name}</h2>
            <p className="mb-1 text-center text-sm text-ink-soft">{badge.tagline}</p>
            <p className="mb-4 text-center text-xs">{badge.criteria}</p>
            {earned && <BadgeShare badge={badge} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
