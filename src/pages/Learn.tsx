import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  Keyboard,
  ListOrdered,
  Pause,
  Play,
  RotateCcw,
  SquareCheck,
  Square,
  Trophy,
} from 'lucide-react';
import { ALL_LESSONS, LESSON_BY_ID, MODULES, TOTAL_LESSONS, lessonPath } from '../content/curriculum';
import type { Lesson, Stat, StepTag } from '../content/types';
import SceneHost from '../scenes/SceneHost';
import V2Host, { isV2, type V2Type } from '../scenes/v2/V2Host';
import { Rich, TONE_BG } from '../components/ui';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { pushRecent } from '../lib/recent';

const TAG_STYLE: Record<StepTag, string> = {
  setup: 'bg-card',
  concept: 'bg-sky',
  try: 'bg-mint',
  insight: 'bg-lilac',
  warning: 'bg-rose',
  recap: 'bg-lemon',
};

const toneCls = (t?: Stat['tone']) => (t === 'bad' ? 'text-rose-ink' : t === 'good' ? 'text-mint-ink' : t === 'warn' ? 'text-lemon-ink' : '');

function Sidebar({ current }: { current: string }) {
  const { t } = useI18n();
  const { state } = useProgress();
  const curRef = LESSON_BY_ID.get(current)!;
  const [open, setOpen] = useState<Record<string, boolean>>({ [curRef.module.id]: true });
  useEffect(() => setOpen((o) => ({ ...o, [curRef.module.id]: true })), [curRef.module.id]);
  const done = Object.keys(state.lessons).length;
  return (
    <aside className="flex min-h-0 flex-col border-ink lg:border-r-2">
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2 font-bold">
          <Folder size={18} fill="currentColor" /> {t('learn.course')}
        </div>
        <span className="text-[11px] text-ink-soft">
          {TOTAL_LESSONS} {t('learn.lessons')}
        </span>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {MODULES.map((m, mi) => {
          const isOpen = !!open[m.id];
          const mDone = m.lessons.filter((l) => state.lessons[l.id]).length;
          return (
            <div key={m.id}>
              <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[13px] hover:bg-paper-2" onClick={() => setOpen((o) => ({ ...o, [m.id]: !isOpen }))}>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className={`rounded p-0.5 ${TONE_BG[m.color]}`}>{isOpen ? <FolderOpen size={15} /> : <Folder size={15} />}</span>
                <span className="flex-1 font-semibold">
                  {String(mi + 1).padStart(2, '0')}. {m.title}
                </span>
                <span className="text-[11px] text-ink-soft">
                  {mDone}/{m.lessons.length}
                </span>
              </button>
              {isOpen && (
                <div className="mb-1 ml-5 border-l-2 border-line pl-3">
                  {m.lessons.map((l) => {
                    const active = l.id === current;
                    const complete = !!state.lessons[l.id];
                    return (
                      <Link
                        key={l.id}
                        to={lessonPath(l.id)}
                        className={`my-0.5 flex items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-[12.5px] ${
                          active ? 'border-ink bg-mint font-bold shadow-[2px_2px_0_var(--shadow)]' : 'border-transparent hover:bg-paper-2'
                        }`}
                      >
                        {complete ? <SquareCheck size={14} className="shrink-0 text-mint-ink" /> : <FileText size={14} className="shrink-0" />}
                        <span>{l.title}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Link to="/me" className="arcade-sm mx-3 mb-3 flex items-center justify-between px-4 py-3 text-xs font-bold">
        <span className="tracking-widest uppercase">{t('learn.progress')}</span>
        <span className="flex items-center gap-1">
          {done} / {TOTAL_LESSONS} <ChevronRight size={14} />
        </span>
      </Link>
    </aside>
  );
}

function Quiz({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const { t } = useI18n();
  const { completeLesson, state } = useProgress();
  const [ans, setAns] = useState<(number | null)[]>(lesson.quiz.map(() => null));
  const [checked, setChecked] = useState(false);
  const score = lesson.quiz.reduce((n, q, i) => n + (ans[i] === q.answer ? 1 : 0), 0);
  const prior = state.lessons[lesson.id];
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 flex items-center justify-between text-xs font-bold tracking-widest text-ink-soft uppercase">
          <span>{t('learn.checkTitle')}</span>
          {prior && (
            <span className="chip bg-mint">
              <Trophy size={12} /> {prior.score}/{lesson.quiz.length}
            </span>
          )}
        </div>
        <p className="text-xs text-ink-soft">{t('learn.checkSub')}</p>
      </div>
      {lesson.quiz.map((q, qi) => (
        <div key={qi} className="space-y-1.5">
          <div className="text-[13px] font-bold">
            {qi + 1}. {q.q}
          </div>
          {q.options.map((o, oi) => {
            const picked = ans[qi] === oi;
            const right = checked && oi === q.answer;
            const wrong = checked && picked && oi !== q.answer;
            return (
              <button
                key={oi}
                disabled={checked}
                onClick={() => setAns((a) => a.map((v, i) => (i === qi ? oi : v)))}
                className={`block w-full rounded-lg border-2 px-3 py-1.5 text-left text-[12.5px] transition ${
                  right ? 'border-ink bg-mint' : wrong ? 'border-ink bg-rose' : picked ? 'border-ink bg-lilac' : 'border-line hover:border-ink'
                }`}
              >
                {o}
              </button>
            );
          })}
          {checked && <p className={`text-[11.5px] ${ans[qi] === q.answer ? 'text-mint-ink' : 'text-rose-ink'}`}>{(ans[qi] === q.answer ? t('learn.correct') : t('learn.wrong')) + ': ' + q.why}</p>}
        </div>
      ))}
      {!checked ? (
        <button
          className="btn btn-primary w-full justify-center"
          disabled={ans.some((a) => a === null)}
          onClick={() => {
            setChecked(true);
            completeLesson(lesson.id, score);
          }}
        >
          {t('learn.submit')}
        </button>
      ) : (
        <div className="space-y-2">
          <div className="arcade-sm bg-lemon p-3 text-center text-sm font-bold">
            {t('learn.done')} · {score}/{lesson.quiz.length}
          </div>
          <button className="btn btn-primary w-full justify-center" onClick={onDone}>
            {t('learn.nextLesson')} <ArrowRight size={16} />
          </button>
          <button
            className="btn w-full justify-center text-xs"
            onClick={() => {
              setChecked(false);
              setAns(lesson.quiz.map(() => null));
            }}
          >
            <RotateCcw size={14} /> {t('ch.retry')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Learn() {
  const { lessonId = '', step: stepParam = '1' } = useParams();
  const ref = LESSON_BY_ID.get(lessonId);
  const nav = useNavigate();
  const { t, lang } = useI18n();
  const { visitStep, state } = useProgress();
  const [paused, setPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [quizMode, setQuizMode] = useState(false);

  const lesson = ref?.lesson;
  const total = lesson?.steps.length ?? 0;
  const stepIdx = Math.min(Math.max(0, (parseInt(stepParam, 10) || 1) - 1), Math.max(0, total - 1));
  const step = lesson?.steps[stepIdx];

  useEffect(() => {
    if (lesson) {
      visitStep(lesson.id, stepIdx);
      pushRecent({ kind: 'lesson', id: lesson.id, title: lesson.title, to: lessonPath(lesson.id), step: stepIdx });
    }
    setQuizMode(false);
  }, [lesson, stepIdx, visitStep]);

  const nextRef = ref ? ALL_LESSONS[ref.globalIndex + 1] : undefined;
  const go = (i: number) => lesson && nav(lessonPath(lesson.id, i));
  const onNext = () => {
    if (!lesson) return;
    if (stepIdx < total - 1) go(stepIdx + 1);
    else setQuizMode(true);
  };
  const onBack = () => {
    if (quizMode) setQuizMode(false);
    else if (stepIdx > 0) go(stepIdx - 1);
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') onNext();
      else if (e.key === 'ArrowLeft') onBack();
      else if (e.key.toLowerCase() === 'r') setReplayKey((k) => k + 1);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const sceneProps = useMemo(() => step?.s ?? {}, [step]);
  if (!ref || !lesson || !step) return <Navigate to="/learn" replace />;
  const seen = state.steps[lesson.id] ?? [];
  const levelKey = `level.${lesson.level}` as const;
  const sceneType = step.scene ?? lesson.scene;
  const v2 = isV2(sceneType);

  return (
    <div className="grid lg:h-[calc(100vh-62px)] lg:grid-cols-[270px_minmax(0,1fr)_330px] xl:grid-cols-[290px_minmax(0,1fr)_360px]">
      <div className="hidden min-h-0 lg:flex lg:flex-col">
        <Sidebar current={lesson.id} />
      </div>

      {/* centre */}
      <section className="flex min-h-0 min-w-0 flex-col gap-3 p-3 lg:p-4">
        <select
          className="arcade-sm px-3 py-2 text-sm font-bold lg:hidden"
          value={lesson.id}
          onChange={(e) => nav(lessonPath(e.target.value))}
          aria-label={t('learn.course')}
        >
          {MODULES.map((m, mi) => (
            <optgroup key={m.id} label={`${mi + 1}. ${m.title}`}>
              {m.lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {state.lessons[l.id] ? '✓ ' : ''}
                  {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <div className="arcade flex min-h-0 flex-1 flex-col p-4 lg:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-ink-soft">
                {String(ref.moduleIndex + 1).padStart(2, '0')}. {ref.module.title} &nbsp;/&nbsp; {t('learn.lessonOf', { n: ref.index + 1, total: ref.module.lessons.length })}
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold lg:text-3xl">{lesson.title}</h1>
              <p className="mt-1 text-xs text-ink-soft lg:text-[13px]">{lesson.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="chip bg-lemon">
                <Clock size={12} /> {lesson.minutes} {t('learn.min')}
              </span>
              <span className="chip bg-mint">
                <ChartNoAxesColumn size={12} /> {t(levelKey)}
              </span>
              <span className="chip bg-lilac">
                <ListOrdered size={12} /> {total} {t('learn.steps')}
              </span>
            </div>
          </div>

          {v2 && (step.stats ?? []).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(step.stats ?? []).map((st) => (
                <div key={st.label + st.value} className="arcade-sm min-w-[100px] px-3 py-1">
                  <div className="text-[9.5px] font-bold tracking-wider text-ink-soft uppercase">{st.label}</div>
                  <div className={`text-sm font-bold ${toneCls(st.tone)}`}>{st.value}</div>
                </div>
              ))}
            </div>
          )}
          <div className={`relative mt-3 min-h-[360px] flex-1 overflow-hidden rounded-xl border-2 border-ink ${v2 ? '' : 'paper-grid'}`}>
            {v2 ? (
              <V2Host key={`${lesson.id}-${stepIdx}`} type={sceneType as V2Type} s={sceneProps} paused={paused} label={step.title} />
            ) : (
              <>
                <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-2">
                  {(step.stats ?? []).map((st) => (
                    <motion.div key={st.label + st.value} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="arcade-sm min-w-[100px] px-3 py-1.5">
                      <div className="text-[9.5px] font-bold tracking-wider text-ink-soft uppercase">{st.label}</div>
                      <div className={`text-sm font-bold ${toneCls(st.tone)}`}>{st.value}</div>
                    </motion.div>
                  ))}
                </div>
                <div className="absolute top-3 right-3 z-10 flex gap-2">
                  <button className="btn !px-2.5 !py-1 text-xs" onClick={() => setReplayKey((k) => k + 1)}>
                    <RotateCcw size={13} /> <span className="hidden sm:inline">{t('learn.replay')}</span>
                  </button>
                  <button className="btn !px-2.5 !py-1 text-xs" onClick={() => setPaused((p) => !p)}>
                    {paused ? <Play size={13} /> : <Pause size={13} />} <span className="hidden sm:inline">{paused ? t('learn.play') : t('learn.pause')}</span>
                  </button>
                </div>
                <div className="absolute inset-0 pt-12">
                  <SceneHost key={`${lesson.id}-${sceneType}-${replayKey}-${sceneType === lesson.scene ? 'same' : stepIdx}`} type={sceneType} s={sceneProps} paused={paused} label={step.title} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* step rail */}
        <div className="arcade px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold tracking-widest uppercase">
            <span>{t('learn.inThisLesson')}</span>
            <span className="text-ink-soft normal-case tracking-normal">
              {t('learn.step')} {stepIdx + 1} / {total}
            </span>
          </div>
          <div className="scroll-thin relative flex items-start overflow-x-auto pb-1">
            {lesson.steps.map((st, i) => {
              const active = i === stepIdx;
              const visited = seen.includes(i);
              return (
                <button key={i} onClick={() => go(i)} className="group relative flex min-w-[78px] flex-1 flex-col items-center gap-1" aria-label={`${t('learn.step')} ${i + 1}: ${st.label}`}>
                  {i > 0 && <span className={`absolute top-[14px] right-1/2 h-0.5 w-full ${i <= stepIdx ? 'bg-ink' : 'bg-line'}`} />}
                  <span
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink text-[11px] font-bold transition ${
                      active ? 'scale-110 bg-mint shadow-[2px_2px_0_var(--shadow)]' : visited ? 'bg-lilac' : 'bg-card group-hover:bg-paper-2'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`text-center text-[10.5px] leading-tight ${active ? 'font-bold' : 'text-ink-soft'}`}>{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* right */}
      <aside className="flex min-h-0 min-w-0 flex-col gap-3 p-3 lg:py-4 lg:pr-4 lg:pl-0">
        <div className="arcade flex min-h-0 flex-1 flex-col p-5">
          <AnimatePresence mode="wait">
            {quizMode ? (
              <motion.div key="quiz" className="scroll-thin min-h-0 flex-1 overflow-y-auto pr-1" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
                <Quiz lesson={lesson} onDone={() => (nextRef ? nav(lessonPath(nextRef.lesson.id)) : nav('/challenges'))} />
              </motion.div>
            ) : (
              <motion.div key={stepIdx} className="scroll-thin min-h-0 flex-1 overflow-y-auto pr-1" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest uppercase">
                    {t('learn.step')} {stepIdx + 1} / {total}
                  </span>
                  <span className={`chip ${TAG_STYLE[step.tag]} text-[10px] tracking-wider uppercase`}>{step.tag}</span>
                </div>
                <h2 className="mb-3 font-display text-xl leading-snug font-bold">{step.title}</h2>
                <div className="space-y-3 text-[13px] leading-relaxed text-ink-soft">
                  {step.body.map((p, i) => (
                    <p key={i}>
                      <Rich text={p} />
                    </p>
                  ))}
                </div>
                {step.note && (
                  <div className="arcade-sm mt-4 p-3">
                    <div className="mb-1.5 border-b border-line pb-1 text-[10px] font-bold tracking-widest text-ink-soft uppercase">{step.note.title}</div>
                    {step.note.lines.map((l, i) => (
                      <div
                        key={i}
                        className={`my-0.5 rounded px-1.5 py-0.5 text-[12px] text-ink ${l.tone === 'good' ? 'bg-mint font-bold' : l.tone === 'bad' ? 'bg-rose font-bold' : l.tone === 'warn' ? 'bg-lemon font-bold' : ''}`}
                      >
                        {l.text}
                      </div>
                    ))}
                  </div>
                )}
                {step.deeper?.map((d) => (
                  <details key={d.title} className="arcade-sm group mt-4 p-3 text-[12.5px]">
                    <summary className="cursor-pointer list-none font-bold">
                      <span className="chip mr-2 bg-lilac text-[10px] tracking-wider uppercase">{t('learn.deeper')}</span>
                      {d.title}
                    </summary>
                    <div className="mt-2 space-y-2 leading-relaxed text-ink-soft">
                      {d.body.map((p, i) => (
                        <p key={i}>
                          <Rich text={p} />
                        </p>
                      ))}
                    </div>
                  </details>
                ))}
                {stepIdx === total - 1 && lesson.sources && lesson.sources.length > 0 && (
                  <div className="mt-4 border-t-2 border-line pt-3 text-[11.5px]">
                    <div className="mb-1 text-[10px] font-bold tracking-widest text-ink-soft uppercase">{t('learn.sources')}</div>
                    <ul className="space-y-1">
                      {lesson.sources.map((src) => (
                        <li key={src.url}>
                          <a href={src.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
                            {src.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {stepIdx === total - 1 && lesson.next && (
                  <div className="arcade-sm mt-4 flex gap-3 p-3 text-xs">
                    <ArrowRight size={16} className="mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold tracking-widest text-ink-soft uppercase">{t('learn.comingUp')}</div>
                      <div className="font-bold">{lesson.next}</div>
                    </div>
                  </div>
                )}
                {lang !== 'en' && <p className="mt-4 text-[11px] text-ink-soft italic">{t('learn.contentNote')}</p>}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-4 flex gap-2 border-t-2 border-line pt-4">
            <button className="btn text-xs" onClick={onBack} disabled={stepIdx === 0 && !quizMode}>
              <ArrowLeft size={15} /> {t('learn.back')}
            </button>
            {!quizMode && (
              <button className="btn btn-primary flex-1 justify-between text-xs" onClick={onNext}>
                <span className="truncate">
                  {stepIdx < total - 1 ? `${t('learn.next')}: ${lesson.steps[stepIdx + 1].label}` : t('learn.checkTitle')}
                </span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
          <div className="mt-2 hidden items-center justify-center gap-1.5 text-[10px] text-ink-soft lg:flex">
            <Keyboard size={12} /> <span className="kbd">←</span>
            <span className="kbd">→</span> {t('learn.keys')}
          </div>
        </div>
        <div className="arcade hidden p-4 lg:block">
          <div className="mb-2 text-xs font-bold tracking-widest uppercase">{t('learn.youllLearn')}</div>
          <ul className="space-y-1.5">
            {lesson.learn.map((item, i) => {
              const ticked = state.lessons[lesson.id] || seen.length >= Math.ceil(((i + 1) / lesson.learn.length) * total);
              return (
                <li key={i} className="flex gap-2 text-[12px]">
                  {ticked ? <SquareCheck size={15} className="mt-0.5 shrink-0 text-mint-ink" /> : <Square size={15} className="mt-0.5 shrink-0 text-ink-soft" />}
                  <span>{item}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
