import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { BookOpen, FlaskConical, Moon, Newspaper, Puzzle, Search, Sun, Trophy } from 'lucide-react';
import { useI18n } from '../i18n';
import LangPicker from './LangPicker';
import { useProgress } from '../store/progress';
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

const CommandPalette = lazy(() => import('./CommandPalette'));

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function useSearchPalette() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLoaded(true);
        setOpen((o) => !o);
        return;
      }
      const el = e.target as HTMLElement;
      const typing = el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setLoaded(true);
        setOpen(true);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const show = () => {
    setLoaded(true);
    setOpen(true);
  };
  return { open, loaded, show, close: () => setOpen(false) };
}

function SearchButton({ onOpen }: { onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onOpen} onPointerEnter={() => import('./CommandPalette')} className="arcade-sm flex items-center gap-2 px-2 py-1.5 text-xs text-ink-soft lg:w-48 xl:w-60" aria-label={t('search.open')} aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}>
      <Search size={15} className="text-ink" aria-hidden />
      <span className="hidden flex-1 text-left lg:inline">{t('search.open')}</span>
      <span className="kbd hidden lg:inline">{isMac ? '⌘K' : 'Ctrl K'}</span>
    </button>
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
  const palette = useSearchPalette();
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
            <SearchButton onOpen={palette.show} />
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
      {palette.loaded && (
        <Suspense fallback={null}>
          <CommandPalette open={palette.open} onClose={palette.close} />
        </Suspense>
      )}
    </div>
  );
}
