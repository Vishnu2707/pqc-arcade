import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { BookOpen, FlaskConical, Globe, Moon, Newspaper, Puzzle, Search, Sun, Trophy } from 'lucide-react';
import { LANGS, useI18n, type Lang } from '../i18n';
import { useProgress } from '../store/progress';
import { ALL_LESSONS, lessonPath } from '../content/curriculum';
import { POSTS } from '../content/blogs';
import { CHALLENGES } from '../content/challenges';
import { levelFor } from '../content/badges';
import BadgeModal from './BadgeModal';

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('pqc-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, setDark] as const;
}

function SearchBox() {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const out: { label: string; sub: string; to: string }[] = [];
    for (const r of ALL_LESSONS) {
      const l = r.lesson;
      const stepHit = l.steps.findIndex((st) => st.title.toLowerCase().includes(s) || st.body.some((b) => b.toLowerCase().includes(s)));
      if (l.title.toLowerCase().includes(s) || l.subtitle.toLowerCase().includes(s)) out.push({ label: l.title, sub: r.module.title, to: lessonPath(l.id) });
      else if (stepHit >= 0) out.push({ label: `${l.title}: ${l.steps[stepHit].title}`, sub: r.module.title, to: lessonPath(l.id, stepHit) });
    }
    for (const c of CHALLENGES) if (c.title.toLowerCase().includes(s) || c.blurb.toLowerCase().includes(s)) out.push({ label: c.title, sub: 'Challenge', to: `/challenges/${c.id}` });
    for (const p of POSTS) if (p.title.toLowerCase().includes(s) || p.tags.join(' ').toLowerCase().includes(s)) out.push({ label: p.title, sub: 'Blog', to: `/blogs/${p.id}` });
    return out.slice(0, 8);
  }, [q]);
  return (
    <div className="relative hidden xl:block">
      <div className="arcade-sm flex w-52 items-center gap-2 px-3 py-1.5 2xl:w-72">
        <Search size={15} className="text-ink-soft" />
        <input
          ref={ref}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={t('nav.search')}
          className="w-full bg-transparent text-xs outline-none placeholder:text-ink-soft"
          aria-label={t('nav.search')}
        />
        <span className="kbd text-ink-soft">⌘K</span>
      </div>
      {open && results.length > 0 && (
        <div className="arcade absolute top-11 right-0 z-50 w-96 overflow-hidden p-1">
          {results.map((r) => (
            <button
              key={r.to + r.label}
              className="block w-full rounded-lg px-3 py-2 text-left hover:bg-paper-2"
              onMouseDown={() => {
                nav(r.to);
                setQ('');
                setOpen(false);
              }}
            >
              <div className="text-sm font-bold">{r.label}</div>
              <div className="text-[11px] text-ink-soft">{r.sub}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LangPicker() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="arcade-sm flex items-center gap-1.5 px-2 py-1.5" title={t('lang.label')}>
      <Globe size={15} />
      <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="cursor-pointer bg-transparent text-xs font-bold outline-none" aria-label={t('lang.label')}>
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} className="bg-card text-ink" title={l.label}>
            {l.short}
          </option>
        ))}
      </select>
    </label>
  );
}

function ProgressChip() {
  const { t } = useI18n();
  const { state } = useProgress();
  const lv = levelFor(state.xp);
  return (
    <Link to="/me" className="arcade-sm flex items-center gap-2 px-2 py-1.5 text-xs font-bold" title={t('nav.profile')}>
      <Trophy size={15} />
      <span className="hidden sm:inline">{state.xp} XP</span>
      <span className="chip bg-lemon !py-0 text-[10px]">Lv {lv.index}</span>
    </Link>
  );
}

function Toasts() {
  const { toasts } = useProgress();
  return (
    <div className="pointer-events-none fixed right-5 bottom-5 z-[60] flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} className="arcade-sm bg-lemon px-3 py-1.5 font-pixel text-[10px]">
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function Layout() {
  const { t } = useI18n();
  const [dark, setDark] = useTheme();
  const loc = useLocation();
  const isLearn = loc.pathname.startsWith('/learn/');
  const learnActive = loc.pathname === '/' || loc.pathname.startsWith('/learn');
  useEffect(() => {
    if (!isLearn) window.scrollTo(0, 0);
  }, [loc.pathname, isLearn]);
  const nav = [
    { to: '/', label: t('nav.learn'), icon: BookOpen, bg: 'bg-mint' },
    { to: '/challenges', label: t('nav.challenges'), icon: Puzzle, bg: 'bg-lilac' },
    { to: '/sandbox', label: t('nav.sandbox'), icon: FlaskConical, bg: 'bg-sky' },
    { to: '/blogs', label: t('nav.blogs'), icon: Newspaper, bg: 'bg-peach' },
  ];
  return (
    <div className={`flex min-h-full flex-col ${isLearn ? 'lg:h-full' : ''}`}>
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-2.5 lg:px-6">
          <Link to="/" className="flex shrink-0 items-center rounded-lg" aria-label="PQC Arcade">
            {/* the mark on phones, the full logo from sm up; each in a light and a dark version */}
            {(['light', 'dark'] as const).map((v) => (
              <span key={v} className={v === 'light' ? 'contents dark:hidden' : 'hidden dark:contents'}>
                <img src={`./brand/pqc-arcade-mark-${v}.svg`} alt="PQC Arcade" width={36} height={36} className="h-9 w-9 sm:hidden" />
                <img src={`./brand/pqc-arcade-logo-${v}.svg`} alt="PQC Arcade" width={84} height={36} className="hidden h-9 w-auto sm:block" />
              </span>
            ))}
          </Link>
          <nav className="mx-auto hidden min-w-0 items-center gap-1 overflow-x-auto sm:flex" aria-label="Main">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition md:px-3.5 md:text-sm ${
                    (n.to === '/' ? learnActive : isActive) ? `${n.bg} border-ink shadow-[3px_3px_0_var(--shadow)]` : 'border-transparent hover:border-line'
                  }`
                }
              >
                <n.icon size={16} />
                <span className="hidden sm:inline">{n.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:ml-0 sm:gap-2">
            <SearchBox />
            <LangPicker />
            <button className="arcade-sm p-1.5" onClick={() => setDark(!dark)} aria-label={t('theme.toggle')} title={t('theme.toggle')}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <ProgressChip />
            <Link to="/developer" className="arcade-sm hidden items-center gap-2 py-1 pr-2.5 pl-1 md:flex" title={t('dev.title')}>
              <img src="https://github.com/Vishnu2707.png?size=64" alt="" className="h-7 w-7 rounded-md border-2 border-ink" />
              <span className="leading-tight">
                <span className="block text-[9px] text-ink-soft">{t('dev.builtBy')}</span>
                <span className="block rounded bg-mint px-1 text-[11px] font-bold text-mint-ink">@Vishnu2707</span>
              </span>
            </Link>
          </div>
        </div>
      </header>
      <main className={`flex-1 ${isLearn ? 'lg:min-h-0' : ''}`}>
        <Outlet />
      </main>
      {!isLearn && (
        <footer className="border-t-2 border-ink px-6 py-6 text-xs text-ink-soft">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <span>© 2026 PQC Arcade · Built by Vishnu Ajith</span>
            <span>{t('footer.note')}</span>
            <span className="flex gap-4">
              <a className="underline" href="https://github.com/Vishnu2707/PQC-Code-Generator" target="_blank" rel="noreferrer">
                Source
              </a>
              <Link className="underline" to="/developer">
                {t('dev.title')}
              </Link>
            </span>
          </div>
        </footer>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 border-ink bg-paper sm:hidden" aria-label="Main mobile">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold ${(n.to === '/' ? learnActive : isActive) ? n.bg : ''}`}>
            <n.icon size={18} />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="h-14 sm:hidden" />
      <Toasts />
      <BadgeModal />
    </div>
  );
}
