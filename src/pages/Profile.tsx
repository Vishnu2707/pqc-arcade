import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Flame, RotateCcw, Sparkles, Trophy, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { BADGES, BADGE_BY_ID, levelFor } from '../content/badges';
import { TOTAL_LESSONS, TOTAL_STEPS } from '../content/curriculum';
import { LABS } from '../content/labs';
import { BadgeImage } from '../components/BadgeModal';
import { LevelBar, SectionTitle } from '../components/ui';
import { decodeRecord, siteUrl } from '../lib/badge';
import SignInPanel from '../components/SignIn';

export function Profile() {
  const { t } = useI18n();
  const { state, user, openBadge, reset, setName } = useProgress();
  // retired puzzle badges stay verifiable but only show here once earned
  const shown = BADGES.filter((b) => !b.legacy || state.badges[b.id]);
  const [confirm, setConfirm] = useState(false);
  const lv = levelFor(state.xp);
  const stepsSeen = Object.values(state.steps).reduce((n, a) => n + a.length, 0);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle title={t('profile.title')} sub={user ? t('profile.synced') : t('profile.localOnly')} />
      <div className="grid gap-5 md:grid-cols-4">
        <div className="arcade p-5 md:col-span-2">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-ink bg-lemon font-pixel text-lg">{lv.index}</div>
            <div>
              <div className="text-xs text-ink-soft">{t('profile.level')}</div>
              <div className="font-display text-xl font-bold">{lv.name}</div>
            </div>
          </div>
          <LevelBar xp={state.xp} />
          <label className="mt-4 block text-xs font-bold">
            {t('badge.yourName')}
            <input value={state.name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder={user?.name ?? 'Ada Lovelace'} className="arcade-sm mt-1 block w-full px-3 py-2 text-sm font-normal" />
          </label>
        </div>
        <div className="arcade p-5">
          <Flame size={20} className="text-peach-ink" />
          <div className="mt-2 font-pixel text-2xl">{state.streak.count}</div>
          <div className="text-xs text-ink-soft">{t('profile.streak')}</div>
        </div>
        <div className="arcade p-5">
          <Sparkles size={20} className="text-lilac-ink" />
          <div className="mt-2 font-pixel text-2xl">{state.xp}</div>
          <div className="text-xs text-ink-soft">{t('profile.xp')}</div>
        </div>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {[
          [t('profile.lessons'), Object.keys(state.lessons).length, TOTAL_LESSONS],
          [t('profile.steps'), stepsSeen, TOTAL_STEPS],
          [t('profile.labs'), LABS.filter((l) => state.labs[l.id]?.done).length, LABS.length],
        ].map(([label, n, total]) => (
          <div key={String(label)} className="arcade p-5">
            <div className="flex justify-between text-sm font-bold">
              <span>{label}</span>
              <span>
                {n} / {total}
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink">
              <div className="h-full bg-sky" style={{ width: `${(Number(n) / Number(total)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 mb-4 flex items-center gap-2 font-display text-2xl font-bold">
        <Trophy size={20} /> {t('profile.badges')} · {Object.keys(state.badges).length}/{shown.length}
      </h2>
      <div className="mb-5 max-w-md">
        <SignInPanel compact />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((b) => {
          const e = state.badges[b.id];
          return (
            <button key={b.id} onClick={() => openBadge(b.id)} className={`arcade p-3 text-center transition hover:-translate-y-1 ${e ? '' : 'opacity-60'}`}>
              <BadgeImage badge={b} locked={!e} className="mx-auto w-full" />
              <div className="mt-1 text-[12px] font-bold">{b.name}</div>
              <div className="text-[10px] text-ink-soft">{e ? `${t('badge.earned')} ${e.at}` : state.pending.includes(b.id) ? t('badge.signInToClaim') : t('badge.locked')}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-10">
        <button
          className="btn text-xs"
          onClick={() => {
            if (confirm) {
              reset();
              setConfirm(false);
            } else setConfirm(true);
          }}
        >
          <RotateCcw size={14} /> {confirm ? t('profile.resetConfirm') : t('profile.reset')}
        </button>
      </div>
    </div>
  );
}

export function BadgeVerify() {
  const { payload = '' } = useParams();
  const { t } = useI18n();
  const rec = decodeRecord(payload);
  const badge = rec ? BADGE_BY_ID.get(rec.b) : undefined;
  if (!rec || !badge)
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">{t('badge.notRecognised')}</h1>
        <Link to="/" className="btn mt-6">
          PQC Arcade
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="arcade grid items-center gap-8 p-8 md:grid-cols-[260px_1fr]">
        <BadgeImage badge={badge} name={rec.n} date={rec.d} code={rec.c} tasks={rec.t} className="w-full" />
        <div>
          <div className="chip mb-3 bg-mint">
            <ShieldCheck size={13} /> {t('badge.verify')}
          </div>
          <h1 className="font-display text-3xl font-bold">{badge.name}</h1>
          <p className="mt-1 text-ink-soft">{badge.tagline}</p>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-ink-soft">{t('badge.earnedBy')}</dt>
            <dd className="font-bold">{rec.n}</dd>
            <dt className="text-ink-soft">{t('badge.issued')}</dt>
            <dd>{rec.d}</dd>
            {rec.t ? (
              <>
                <dt className="text-ink-soft">{t('badge.tasks')}</dt>
                <dd>{t('badge.tasksAll', { n: rec.t })}</dd>
              </>
            ) : null}
            {rec.f ? (
              <>
                <dt className="text-ink-soft">{t('badge.labDone')}</dt>
                <dd>{rec.f}</dd>
              </>
            ) : null}
            <dt className="text-ink-soft">{t('badge.credential')}</dt>
            <dd className="font-mono">{rec.c}</dd>
            <dt className="text-ink-soft">{t('badge.issuedTo')}</dt>
            <dd>{rec.v === 'github' ? t('badge.viaGithub') : rec.v === 'google' ? t('badge.viaGoogle') : t('badge.viaLocal')}</dd>
            <dt className="text-ink-soft">{t('badge.criteria')}</dt>
            <dd>{badge.criteria}</dd>
            <dt className="text-ink-soft">{t('badge.skills')}</dt>
            <dd className="flex flex-wrap gap-1">
              {badge.skills.map((s) => (
                <span key={s} className="chip border-line text-[11px]">
                  {s}
                </span>
              ))}
            </dd>
          </dl>
          <p className="mt-5 text-[11px] text-ink-soft">{t('badge.verifyNote')}</p>
          <a href={siteUrl()} className="btn btn-primary mt-5 text-xs">
            {t('badge.earnIt')}
          </a>
        </div>
      </div>
    </div>
  );
}
