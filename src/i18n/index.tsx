import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en, { type Key } from './en';
import es from './es';
import fr from './fr';
import de from './de';
import hi from './hi';
import pt from './pt';

/** To add a language: add one entry here and one dictionary file next to this one. */
export const LANGS = [
  { code: 'en', native: 'English', english: 'English', dict: en },
  { code: 'es', native: 'Español', english: 'Spanish', dict: es },
  { code: 'fr', native: 'Français', english: 'French', dict: fr },
  { code: 'de', native: 'Deutsch', english: 'German', dict: de },
  { code: 'pt', native: 'Português', english: 'Portuguese', dict: pt },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', dict: hi },
] as const;
export type Lang = (typeof LANGS)[number]['code'];

const DICTS = Object.fromEntries(LANGS.map((l) => [l.code, l.dict as Partial<typeof en>])) as Record<Lang, Partial<typeof en>>;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key, vars?: Record<string, string | number>) => string };
const I18nContext = createContext<Ctx | null>(null);

function initialLang(): Lang {
  const saved = localStorage.getItem('pqc-lang') as Lang | null;
  if (saved && saved in DICTS) return saved;
  const nav = navigator.language.slice(0, 2) as Lang;
  return nav in DICTS ? nav : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('pqc-lang', l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const t = useCallback(
    (k: Key, vars?: Record<string, string | number>) => {
      let s = DICTS[lang][k] ?? en[k] ?? k;
      if (vars) for (const [name, v] of Object.entries(vars)) s = s.replaceAll(`{${name}}`, String(v));
      return s;
    },
    [lang],
  );
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n outside provider');
  return ctx;
}
