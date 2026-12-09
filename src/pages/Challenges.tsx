import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Flag, Lightbulb, ListChecks, Lock, RotateCcw, Trophy } from 'lucide-react';
import { LABS, LAB_BY_ID } from '../content/labs';
import { BADGE_BY_ID } from '../content/badges';
import { LESSON_BY_ID, lessonPath } from '../content/curriculum';
import type { Lab } from '../content/types';
import { useI18n } from '../i18n';
import { useProgress, type LabProgress } from '../store/progress';
import { BadgeImage } from '../components/BadgeModal';
import { SectionTitle, TONE_BG } from '../components/ui';
import SignInPanel from '../components/SignIn';
import TaskView from '../labs/tasks';

const TASK_POINTS = 100;
const HINT_COST = 40;

function labScore(lab: Lab, p?: LabProgress) {
  let score = 0;
  for (const t of lab.tasks) if (p?.tasks[t.id]) score += TASK_POINTS - (p.hints.includes(t.id) ? HINT_COST : 0);
  return { score, max: lab.tasks.length * TASK_POINTS };
}

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <div className="h-full bg-mint transition-all" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}

export function ChallengeList() {
  const { t } = useI18n();
  const { state } = useProgress();
  const complete = LABS.filter((l) => state.labs[l.id]?.done).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker={t('lab.complete', { n: complete, of: LABS.length })} title={t('ch.title')} sub={t('ch.sub')} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LABS.map((lab, i) => {
          const p = state.labs[lab.id];
          const passed = lab.tasks.filter((tk) => p?.tasks[tk.id]).length;
          const badge = BADGE_BY_ID.get(lab.badgeId);
          return (
            <motion.div key={lab.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Link to={`/challenges/${lab.id}`} className="arcade group flex h-full flex-col p-5 transition hover:-translate-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className={`chip ${TONE_BG[lab.color]}`}>{t(`level.${lab.level}`)}</span>
                  <span className="chip">
                    <Clock size={11} /> {lab.estMinutes} {t('learn.min')}
                  </span>
                  <span className="chip">
                    <ListChecks size={11} /> {t('lab.tasks', { n: lab.tasks.length })}
                  </span>
                  {p?.done && (
                    <span className="chip bg-mint">
                      <Check size={11} /> {t('lab.done')}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  {badge && <BadgeImage badge={badge} locked={!state.badges[lab.badgeId]} className="h-16 w-16 shrink-0 transition group-hover:rotate-6" />}
                  <div>
                    <h3 className="font-display text-lg leading-tight font-bold">{lab.title}</h3>
                    {badge && (
                      <div className="text-[11px] text-ink-soft">
                        {t('ch.reward')}: {badge.name}
                      </div>
                    )}
                  </div>
                </div>
                <p className="mt-3 flex-1 text-[13px] text-ink-soft">{lab.brief}</p>
                <div className="mt-4 space-y-1">
                  <Bar value={passed} max={lab.tasks.length} label={lab.title} />
                  <div className="text-[11px] text-ink-soft">{t('lab.progress', { n: passed, of: lab.tasks.length })}</div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function ChallengeDetail() {
  const { id = '' } = useParams();
  const lab = LAB_BY_ID.get(id);
  if (!lab) return <Navigate to="/challenges" replace />;
  return <LabView key={lab.id} lab={lab} />;
}

function LabView({ lab }: { lab: Lab }) {
  const { t } = useI18n();
  const { state, passTask, takeHint, openBadge } = useProgress();
  const p = state.labs[lab.id];
  const passed = (i: number) => !!p?.tasks[lab.tasks[i].id];
  const firstOpen = lab.tasks.findIndex((_, i) => !passed(i));
  const [open, setOpen] = useState(firstOpen < 0 ? lab.tasks.length - 1 : firstOpen);
  const [attempt, setAttempt] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const unlocked = (i: number) => lab.tasks.slice(0, i).every((_, j) => passed(j));
  const task = lab.tasks[open];
  const usedHint = !!p?.hints.includes(task.id);
  const doneCount = lab.tasks.filter((_, i) => passed(i)).length;
  const allDone = doneCount === lab.tasks.length;
  const { score, max } = labScore(lab, p);
  const badge = BADGE_BY_ID.get(lab.badgeId);
  const pending = state.pending.includes(lab.badgeId);
  const earned = state.badges[lab.badgeId];

  useEffect(() => setHintOpen(usedHint), [open, usedHint]);

  const go = (i: number) => {
    if (!unlocked(i)) return;
    setOpen(i);
    setAttempt((a) => a + 1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/challenges" className="mb-4 inline-flex items-center gap-1 text-xs font-bold underline">
        <ArrowLeft size={14} /> {t('ch.allChallenges')}
      </Link>

      <section className={`arcade mb-6 p-6 ${TONE_BG[lab.color]}`} aria-labelledby="lab-title">
        <div className="flex flex-wrap items-start gap-5">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap gap-1.5 text-[11px]">
              <span className="chip bg-card">{t(`level.${lab.level}`)}</span>
              <span className="chip bg-card">
                <Clock size={11} /> {lab.estMinutes} {t('learn.min')}
              </span>
              <span className="chip bg-card">
                <ListChecks size={11} /> {t('lab.tasks', { n: lab.tasks.length })}
              </span>
            </div>
            <h1 id="lab-title" className="font-display text-3xl font-bold">
              {lab.title}
            </h1>
            <p className="mt-2 max-w-2xl text-[14px]">
              <b>{t('lab.scenario')}:</b> {lab.scenario}
            </p>
            {lab.prerequisites && lab.prerequisites.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px]">
                <BookOpen size={14} /> <span className="font-bold">{t('ch.recommended')}:</span>
                {lab.prerequisites.map((lid) => {
                  const ref = LESSON_BY_ID.get(lid);
                  return ref ? (
                    <Link key={lid} to={lessonPath(lid)} className="chip bg-card underline">
                      {ref.lesson.title}
                    </Link>
                  ) : null;
                })}
              </div>
            )}
          </div>
          {badge && (
            <button onClick={() => earned && openBadge(lab.badgeId)} className="shrink-0" aria-label={badge.name}>
              <BadgeImage badge={badge} locked={!earned} className="w-28" />
            </button>
          )}
        </div>
        <div className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto]">
          <Bar value={doneCount} max={lab.tasks.length} label={t('lab.progress', { n: doneCount, of: lab.tasks.length })} />
          <div className="text-[12px] font-bold">
            {t('lab.progress', { n: doneCount, of: lab.tasks.length })} · {t('lab.points', { n: score, of: max })}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label={t('lab.taskList')}>
          <ol className="space-y-2">
            {lab.tasks.map((tk, i) => {
              const ok = passed(i);
              const can = unlocked(i);
              return (
                <li key={tk.id}>
                  <button
                    onClick={() => go(i)}
                    disabled={!can}
                    aria-current={open === i ? 'step' : undefined}
                    className={`arcade-sm flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] ${open === i ? 'bg-lilac' : ok ? 'bg-mint' : can ? 'bg-card' : 'opacity-55'}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-card text-[11px] font-bold">
                      {ok ? <Check size={13} /> : !can ? <Lock size={12} /> : tk.kind === 'flag' ? <Flag size={12} /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{tk.title}</span>
                      <span className="block text-[10.5px] text-ink-soft">{t(`lab.kind.${tk.kind}`)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="space-y-6">
          <section className="arcade p-6" aria-labelledby="task-title">
            <div className="mb-1 text-[11px] font-bold tracking-widest text-ink-soft uppercase">
              {t('lab.taskOf', { i: open + 1, n: lab.tasks.length })} · {t(`lab.kind.${task.kind}`)}
            </div>
            <h2 id="task-title" className="font-display text-2xl font-bold">
              {task.title}
            </h2>
            <p className="mt-1 mb-5 text-[14px] text-ink-soft">{task.prompt}</p>
            <div key={`${task.id}-${attempt}`}>
              <TaskView task={task} onPass={() => passTask(lab.id, task.id)} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t-2 border-line pt-4">
              {!hintOpen ? (
                <button
                  className="btn text-xs"
                  onClick={() => {
                    takeHint(lab.id, task.id);
                    setHintOpen(true);
                  }}
                >
                  <Lightbulb size={14} /> {passed(open) ? t('ch.hint') : t('lab.hintCost', { n: HINT_COST })}
                </button>
              ) : (
                <p className="arcade-sm flex-1 bg-lemon p-3 text-[13px]">
                  <Lightbulb size={14} className="mr-1 inline" /> {task.hint}
                </p>
              )}
              <button className="btn text-xs" onClick={() => setAttempt((a) => a + 1)}>
                <RotateCcw size={14} /> {t('lab.retryTask')}
              </button>
              {passed(open) && open + 1 < lab.tasks.length && (
                <button className="btn btn-primary ml-auto text-xs" onClick={() => go(open + 1)}>
                  {t('lab.nextTask')} <ArrowRight size={14} />
                </button>
              )}
            </div>
          </section>

          {allDone && (
            <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="arcade bg-lemon p-6" aria-labelledby="sum-title">
              <h2 id="sum-title" className="flex items-center gap-2 font-display text-2xl font-bold">
                <Trophy size={22} /> {t('lab.summary')}
              </h2>
              <dl className="mt-3 grid grid-cols-[140px_1fr] gap-y-1 text-[13px]">
                <dt className="text-ink-soft">{t('lab.pointsLabel')}</dt>
                <dd className="font-bold">
                  {score} / {max}
                </dd>
                <dt className="text-ink-soft">{t('lab.hintsUsed')}</dt>
                <dd>{p?.hints.filter((h) => lab.tasks.some((tk) => tk.id === h)).length ?? 0}</dd>
                <dt className="text-ink-soft">{t('lab.completed')}</dt>
                <dd>{p?.done}</dd>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                {earned && (
                  <button className="btn btn-primary text-xs" onClick={() => openBadge(lab.badgeId)}>
                    {t('lab.viewBadge')}
                  </button>
                )}
                <Link to="/challenges" className="btn text-xs">
                  {t('ch.allChallenges')}
                </Link>
              </div>
              {pending && (
                <div className="mt-5 max-w-md">
                  <p className="mb-2 text-[13px] font-bold">{t('lab.claim')}</p>
                  <SignInPanel />
                </div>
              )}
            </motion.section>
          )}
        </div>
      </div>
    </div>
  );
}
