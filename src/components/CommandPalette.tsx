import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, Clock, CornerDownLeft, FileText, FlaskConical, Footprints, History, Lightbulb, Newspaper, Puzzle, Search, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { Key } from '../i18n/en';
import { useProgress } from '../store/progress';
import { MODULES, lessonPath } from '../content/curriculum';
import { getIndex, search, type Kind } from '../lib/searchIndex';
import { getRecent, pushRecent, type RecentItem } from '../lib/recent';

type IconT = ComponentType<{ size?: number; className?: string }>;

const KIND_ICON: Record<Kind, IconT> = { lesson: BookOpen, step: Footprints, concept: Lightbulb, lab: Puzzle, tool: FlaskConical, post: Newspaper };
const KIND_LABEL: Record<Kind, Key> = {
  lesson: 'search.group.lesson',
  step: 'search.group.step',
  concept: 'search.group.concept',
  lab: 'search.group.lab',
  tool: 'search.group.tool',
  post: 'search.group.post',
};

interface Row {
  key: string;
  to: string;
  title: string;
  idx?: number[];
  sub?: string;
  meta?: ReactNode;
  icon: IconT;
  done?: boolean;
  recent: RecentItem;
}
interface Group {
  key: string;
  label: string;
  count?: string;
  icon?: IconT;
  rows: Row[];
}

function Highlight({ text, idx }: { text: string; idx?: number[] }) {
  if (!idx?.length) return <>{text}</>;
  const set = new Set(idx);
  return (
    <>
      {Array.from(text).map((c, i) =>
        set.has(i) ? (
          <mark key={i} className="rounded-[3px] bg-lemon px-[1px] text-ink">
            {c}
          </mark>
        ) : (
          <span key={i}>{c}</span>
        ),
      )}
    </>
  );
}

const recentKind = (k: Kind): RecentItem['kind'] => (k === 'step' ? 'lesson' : k);

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { state } = useProgress();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const { totals } = getIndex();

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement;
      setQ('');
      setActive(0);
    } else returnFocus.current?.focus?.();
  }, [open]);

  const groups = useMemo<Group[]>(() => {
    if (!open) return [];
    if (q.trim()) {
      return search(q).map((g) => ({
        key: g.kind,
        label: t(KIND_LABEL[g.kind]),
        count: String(g.total),
        icon: KIND_ICON[g.kind],
        rows: g.hits.map((h) => {
          const e = h.entry;
          return {
            key: `${e.kind}:${e.id}`,
            to: e.to,
            title: e.title,
            idx: h.idx,
            sub: e.sub,
            icon: KIND_ICON[e.kind],
            done: e.kind === 'lesson' ? !!state.lessons[e.id] : undefined,
            recent: { kind: recentKind(e.kind), id: e.lessonId && e.kind === 'step' ? e.lessonId : e.id, title: e.kind === 'step' ? e.sub.split(' · ')[0] : e.title, to: e.to, step: e.step },
          };
        }),
      }));
    }
    const out: Group[] = [];
    const recent = getRecent();
    if (recent.length)
      out.push({
        key: 'recent',
        label: t('search.recent'),
        icon: History,
        rows: recent.map((r) => ({
          key: `recent:${r.kind}:${r.id}`,
          to: r.kind === 'lesson' && r.step !== undefined ? lessonPath(r.id, r.step) : r.to,
          title: r.title,
          sub: r.kind === 'lesson' && r.step !== undefined ? t('search.continueAt', { n: r.step + 1 }) : undefined,
          icon: r.kind === 'lesson' ? BookOpen : r.kind === 'lab' ? Puzzle : r.kind === 'tool' ? FlaskConical : r.kind === 'post' ? Newspaper : Lightbulb,
          recent: r,
        })),
      });
    for (const m of MODULES) {
      const done = m.lessons.filter((l) => state.lessons[l.id]).length;
      out.push({
        key: `mod:${m.id}`,
        label: m.title,
        count: t('search.done', { d: done, n: m.lessons.length }),
        rows: m.lessons.map((l) => ({
          key: `lesson:${l.id}`,
          to: lessonPath(l.id),
          title: l.title,
          sub: l.subtitle,
          meta: t('search.steps', { n: l.steps.length }),
          icon: FileText,
          done: !!state.lessons[l.id],
          recent: { kind: 'lesson', id: l.id, title: l.title, to: lessonPath(l.id), step: 0 },
        })),
      });
    }
    return out;
  }, [q, open, state.lessons, t]);

  const rows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  useEffect(() => setActive(0), [q]);

  useLayoutEffect(() => {
    listRef.current?.querySelector(`[data-row="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (r: Row, newTab: boolean) => {
    pushRecent(r.recent);
    if (newTab) {
      window.open(`${window.location.pathname}#${r.to}`, '_blank', 'noopener');
      return;
    }
    onClose();
    nav(r.to);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (rows.length ? (a + 1) % rows.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (rows.length ? (a - 1 + rows.length) % rows.length : 0));
    } else if (e.key === 'Enter' && rows[active]) {
      e.preventDefault();
      go(rows[active], e.metaKey || e.ctrlKey);
    } else if (e.key === 'Tab') {
      // keep focus inside the dialog
      const f = dialog.current?.querySelectorAll<HTMLElement>('input, button, [href], [tabindex]:not([tabindex="-1"])');
      if (!f?.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  let n = -1;
  const activeId = rows[active] ? `pal-row-${active}` : undefined;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[8vh] sm:pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={t('search.open')}
            onKeyDown={onKey}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="arcade relative flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden !p-0"
          >
            <div className="flex items-center gap-3 border-b-2 border-ink px-4 py-3">
              <Search size={18} className="shrink-0" aria-hidden />
              <input
                ref={input}
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('nav.search')}
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-soft"
                role="combobox"
                aria-expanded="true"
                aria-controls="pal-list"
                aria-activedescendant={activeId}
                aria-autocomplete="list"
                aria-label={t('nav.search')}
              />
              <button className="rounded-md border-2 border-line px-1.5 py-0.5 text-[10px] font-bold text-ink-soft hover:border-ink" onClick={onClose} aria-label={t('search.close')}>
                <span className="hidden sm:inline">Esc</span>
                <X size={14} className="sm:hidden" />
              </button>
            </div>
            <div ref={listRef} id="pal-list" role="listbox" aria-label={t('search.open')} className="scroll-thin min-h-0 flex-1 overflow-y-auto p-2">
              {groups.length === 0 && <div className="px-3 py-10 text-center text-sm text-ink-soft">{t('search.noResults', { q })}</div>}
              {groups.map((g) => (
                <div key={g.key} role="group" aria-label={g.label} className="mb-2">
                  <div className="sticky top-0 z-10 flex items-center gap-2 bg-card px-2 py-1.5 text-[10.5px] font-bold tracking-widest text-ink-soft uppercase">
                    {g.icon && <g.icon size={12} />}
                    <span className="flex-1 truncate">{g.label}</span>
                    {g.count && <span className="chip !border-line !px-1.5 !py-0 text-[10px] tracking-normal normal-case">{g.count}</span>}
                  </div>
                  {g.rows.map((r) => {
                    n++;
                    const i = n;
                    const on = i === active;
                    return (
                      <div
                        key={r.key}
                        id={`pal-row-${i}`}
                        data-row={i}
                        role="option"
                        aria-selected={on}
                        onPointerMove={() => setActive(i)}
                        onClick={(e) => go(r, e.metaKey || e.ctrlKey)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-2.5 py-2 ${on ? 'border-ink bg-mint' : 'border-transparent'}`}
                      >
                        <r.icon size={16} className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] font-bold">
                            <Highlight text={r.title} idx={r.idx} />
                          </div>
                          {r.sub && <div className={`truncate text-[11.5px] ${on ? 'text-ink' : 'text-ink-soft'}`}>{r.sub}</div>}
                        </div>
                        {r.meta && (
                          <span className="flex shrink-0 items-center gap-1 text-[10.5px] text-ink-soft">
                            <Clock size={10} /> {r.meta}
                          </span>
                        )}
                        {r.done && <Check size={15} className="shrink-0 text-mint-ink" aria-label="done" />}
                        {on && <CornerDownLeft size={14} className="hidden shrink-0 sm:block" aria-hidden />}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-ink bg-paper-2 px-4 py-2 text-[10.5px] text-ink-soft">
              <span className="hidden items-center gap-1 sm:flex">
                <span className="kbd">↑</span>
                <span className="kbd">↓</span> {t('search.hint.move')}
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <span className="kbd">↵</span> {t('search.hint.open')}
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <span className="kbd">⌘/Ctrl ↵</span> {t('search.hint.newTab')}
              </span>
              <span className="ml-auto">{t('search.totals', { l: totals.lessons, s: totals.steps, c: totals.concepts })}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
