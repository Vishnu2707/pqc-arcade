import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGS, useI18n } from '../i18n';

export default function LangPicker() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  const show = () => {
    setActive(Math.max(0, LANGS.findIndex((l) => l.code === lang)));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };
  const choose = (i: number) => {
    setLang(LANGS[i].code);
    close();
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = LANGS.length;
    if (e.key === 'ArrowDown') setActive((a) => (a + 1) % n);
    else if (e.key === 'ArrowUp') setActive((a) => (a - 1 + n) % n);
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      close(e.key === 'Escape');
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={btn}
        type="button"
        className="arcade-sm flex items-center gap-1.5 px-2 py-1.5 text-xs font-bold"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${t('lang.label')}: ${current.native}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
      >
        <Globe size={15} aria-hidden />
        <span className="hidden md:inline">{current.native}</span>
        <span className="md:hidden">{current.code.toUpperCase()}</span>
        <ChevronDown size={13} aria-hidden className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={t('lang.label')}
            aria-activedescendant={`${id}-opt-${active}`}
            onKeyDown={onKey}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="arcade fixed inset-x-3 top-16 z-50 max-h-[70vh] overflow-y-auto p-1.5 outline-none sm:absolute sm:inset-x-auto sm:top-11 sm:right-0 sm:w-64"
          >
            {LANGS.map((l, i) => {
              const selected = l.code === lang;
              return (
                <li
                  key={l.code}
                  id={`${id}-opt-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={selected}
                  lang={l.code}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-2.5 py-2 ${i === active ? 'border-ink bg-paper-2' : 'border-transparent'}`}
                >
                  <span className={`w-8 shrink-0 rounded-md border-2 border-ink py-0.5 text-center font-mono text-[10px] font-bold ${selected ? 'bg-mint' : 'bg-card'}`}>{l.code.toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold">{l.native}</span>
                    <span className="block text-[11px] text-ink-soft" lang="en">
                      {l.english}
                    </span>
                  </span>
                  {selected && <Check size={16} className="shrink-0 text-mint-ink" aria-hidden />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
