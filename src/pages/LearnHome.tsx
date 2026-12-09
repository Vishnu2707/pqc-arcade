import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, Clock, Puzzle, Trophy } from 'lucide-react';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { ALL_LESSONS, LESSON_BY_ID, MODULES, TOTAL_LESSONS, lessonPath } from '../content/curriculum';
import { CHALLENGES as LABS } from '../content/challenges';
import { LevelBar, TONE_BG } from '../components/ui';

export default function LearnHome() {
  const { t } = useI18n();
  const { state } = useProgress();
  const resume = state.last ? LESSON_BY_ID.get(state.last.lesson) : undefined;
  const lessonsDone = Object.keys(state.lessons).length;
  const first = ALL_LESSONS[0].lesson;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-14">
      <section className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl leading-tight font-bold md:text-5xl">{t('home.title')}</h1>
          <p className="mt-3 text-[15px] text-ink-soft">{t('learn.intro')}</p>
        </div>
        <div className="flex gap-6 text-sm">
          {[
            [TOTAL_LESSONS, t('home.stat.lessons')],
            [LABS.length, t('home.stat.challenges')],
          ].map(([n, l]) => (
            <div key={String(l)}>
              <div className="font-pixel text-xl">{n}</div>
              <div className="text-ink-soft">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        {resume ? (
          <Link to={lessonPath(resume.lesson.id, state.last!.step)} className="arcade group flex items-center gap-4 bg-mint p-5 transition hover:-translate-y-0.5">
            <div className="rounded-lg border-2 border-ink bg-card p-2.5">
              <BookOpen size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold tracking-widest uppercase">{t('home.continue')}</div>
              <div className="truncate font-display text-xl font-bold">{resume.lesson.title}</div>
              <div className="text-xs">
                {resume.module.title} · {t('learn.step')} {state.last!.step + 1} / {resume.lesson.steps.length}
              </div>
            </div>
            <ArrowRight className="shrink-0 transition group-hover:translate-x-1" />
          </Link>
        ) : (
          <Link to={lessonPath(first.id)} className="arcade group flex items-center gap-4 bg-mint p-5 transition hover:-translate-y-0.5">
            <div className="rounded-lg border-2 border-ink bg-card p-2.5">
              <BookOpen size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold tracking-widest uppercase">{t('home.start')}</div>
              <div className="truncate font-display text-xl font-bold">{first.title}</div>
              <div className="text-xs">{first.subtitle}</div>
            </div>
            <ArrowRight className="shrink-0 transition group-hover:translate-x-1" />
          </Link>
        )}
        {state.xp > 0 ? (
          <Link to="/me" className="arcade flex flex-col justify-center gap-3 p-5">
            <div className="flex items-center gap-2 text-sm">
              <Trophy size={18} />
              <b>{lessonsDone}</b>/{TOTAL_LESSONS} {t('home.stat.lessons')} · <b>{Object.keys(state.badges).length}</b> {t('home.stat.badges')}
            </div>
            <LevelBar xp={state.xp} />
          </Link>
        ) : (
          <Link to="/challenges" className="arcade flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
            <div className="rounded-lg border-2 border-ink bg-lilac p-2.5">
              <Puzzle size={22} />
            </div>
            <p className="text-[13px] text-ink-soft">{t('home.how3')}</p>
          </Link>
        )}
      </section>

      <h2 className="mb-5 font-display text-2xl font-bold">{t('home.modules')}</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m, i) => {
          const done = m.lessons.filter((l) => state.lessons[l.id]).length;
          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.05 }}>
              <div className="arcade flex h-full flex-col overflow-hidden">
                <div className={`border-b-2 border-ink px-4 py-3 ${TONE_BG[m.color]}`}>
                  <div className="flex items-center justify-between font-pixel text-[10px]">
                    <span>MODULE {String(i + 1).padStart(2, '0')}</span>
                    <span>
                      {done}/{m.lessons.length}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-lg font-bold text-ink">{m.title}</div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="mb-3 text-[12.5px] text-ink-soft">{m.blurb}</p>
                  <ul className="mb-3 flex-1 space-y-1">
                    {m.lessons.map((l) => {
                      const complete = !!state.lessons[l.id];
                      return (
                        <li key={l.id}>
                          <Link to={lessonPath(l.id)} className="flex items-center gap-2 rounded-md px-1 py-0.5 text-[12.5px] hover:bg-paper-2">
                            {complete ? <Check size={13} className="shrink-0 text-mint-ink" /> : <span className="w-[13px] shrink-0 text-center text-ink-soft">›</span>}
                            <span className="flex-1">{l.title}</span>
                            <span className="flex shrink-0 items-center gap-1 text-[10.5px] text-ink-soft">
                              <Clock size={10} /> {l.minutes}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="h-2 overflow-hidden rounded-full border-2 border-ink" role="progressbar" aria-valuemin={0} aria-valuemax={m.lessons.length} aria-valuenow={done} aria-label={m.title}>
                    <div className="h-full bg-mint" style={{ width: `${(done / m.lessons.length) * 100}%` }} />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
