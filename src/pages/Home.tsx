import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Puzzle, Trophy, FlaskConical } from 'lucide-react';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { ALL_LESSONS, LESSON_BY_ID, MODULES, TOTAL_LESSONS, lessonPath } from '../content/curriculum';
import { CHALLENGES } from '../content/challenges';
import { BADGES } from '../content/badges';
import { LevelBar, TONE_BG } from '../components/ui';
import SceneHost from '../scenes/SceneHost';

export default function Home() {
  const { t } = useI18n();
  const { state } = useProgress();
  const resume = state.last && LESSON_BY_ID.get(state.last.lesson);
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-10 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <div className="chip mb-5 bg-lemon">{t('home.kicker')}</div>
          <h1 className="font-display text-4xl leading-[1.05] font-bold md:text-6xl">{t('home.title')}</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">{t('home.sub')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={resume ? lessonPath(resume.lesson.id, state.last!.step) : lessonPath(ALL_LESSONS[0].lesson.id)} className="btn btn-primary px-5 py-3 text-sm">
              <BookOpen size={17} /> {resume ? t('home.continue') : t('home.start')} <ArrowRight size={16} />
            </Link>
            <Link to="/challenges" className="btn px-5 py-3 text-sm">
              <Puzzle size={17} /> {t('home.challenges')}
            </Link>
          </div>
          <div className="mt-8 flex gap-6 text-sm">
            {[
              [TOTAL_LESSONS, t('home.stat.lessons')],
              [CHALLENGES.length, t('home.stat.challenges')],
              [BADGES.length, t('home.stat.badges')],
            ].map(([n, l]) => (
              <div key={String(l)}>
                <div className="font-pixel text-xl">{n}</div>
                <div className="text-ink-soft">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="arcade paper-grid aspect-[900/520] overflow-hidden !rounded-2xl">
          <SceneHost type="lattice" s={{ basis: 'both', vectors: true, target: true, closest: true }} label="An animated lattice" />
        </motion.div>
      </section>

      {state.xp > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-4">
          <Link to="/me" className="arcade flex flex-wrap items-center gap-6 p-5">
            <Trophy size={22} />
            <div className="min-w-[240px] flex-1">
              <LevelBar xp={state.xp} />
            </div>
            <div className="text-sm">
              <b>{Object.keys(state.badges).length}</b> {t('home.stat.badges')} · <b>{Object.keys(state.lessons).length}</b>/{TOTAL_LESSONS} {t('home.stat.lessons')}
            </div>
          </Link>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 font-display text-2xl font-bold">{t('home.modules')}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m, i) => {
            const done = m.lessons.filter((l) => state.lessons[l.id]).length;
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.06 }}>
                <div className="arcade flex h-full flex-col overflow-hidden">
                  <div className={`border-b-2 border-ink px-4 py-3 ${TONE_BG[m.color]}`}>
                    <div className="font-pixel text-[10px]">MODULE {String(i + 1).padStart(2, '0')}</div>
                    <div className="mt-1 font-display text-lg font-bold text-ink">{m.title}</div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="mb-3 text-[12.5px] text-ink-soft">{m.blurb}</p>
                    <ul className="mb-3 flex-1 space-y-1">
                      {m.lessons.map((l) => (
                        <li key={l.id}>
                          <Link to={lessonPath(l.id)} className={`text-[12.5px] hover:underline ${state.lessons[l.id] ? 'text-mint-ink' : ''}`}>
                            {state.lessons[l.id] ? '✓ ' : '› '}
                            {l.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="h-2 overflow-hidden rounded-full border-2 border-ink">
                      <div className="h-full bg-mint" style={{ width: `${(done / m.lessons.length) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="mb-6 font-display text-2xl font-bold">{t('home.how')}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: BookOpen, text: t('home.how1'), bg: 'bg-mint', to: '/learn', label: t('nav.learn') },
            { icon: Trophy, text: t('home.how2'), bg: 'bg-lemon', to: '/me', label: t('nav.profile') },
            { icon: FlaskConical, text: t('home.how3'), bg: 'bg-lilac', to: '/challenges', label: t('nav.challenges') },
          ].map((c, i) => (
            <Link key={i} to={c.to} className="arcade p-5 transition hover:-translate-y-1">
              <div className={`mb-3 inline-flex rounded-lg border-2 border-ink p-2 ${c.bg}`}>
                <c.icon size={18} />
              </div>
              <div className="mb-1 font-bold">{c.label}</div>
              <p className="text-[13px] text-ink-soft">{c.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
