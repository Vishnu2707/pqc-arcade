import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, ExternalLink, Play, Search, X } from 'lucide-react';
import { POSTS, POST_BY_ID } from '../content/blogs';
import { CURATED, type FeedItem, type FeedKind } from '../content/curated';
import { useI18n } from '../i18n';
import { Rich, SectionTitle, TONE_BG } from '../components/ui';

function Markdown({ src }: { src: string }) {
  const out: ReactNode[] = [];
  const blocks = src.split(/\n{2,}/);
  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];
    if (b.startsWith('```')) {
      // gather until closing fence
      let code = b;
      while (!code.trimEnd().endsWith('```') || code.trim() === '```' || code.split('```').length < 3) {
        i++;
        if (i >= blocks.length) break;
        code += '\n\n' + blocks[i];
      }
      const lines = code.split('\n');
      out.push(<pre key={i}>{lines.slice(1, -1).join('\n')}</pre>);
    } else if (b.startsWith('## ')) {
      out.push(<h2 key={i}>{b.slice(3)}</h2>);
    } else if (b.split('\n').every((l) => l.startsWith('- '))) {
      out.push(
        <ul key={i}>
          {b.split('\n').map((l, j) => (
            <li key={j}>
              <Rich text={l.slice(2)} />
            </li>
          ))}
        </ul>,
      );
    } else {
      out.push(
        <p key={i}>
          <Rich text={b.replace(/\n/g, ' ')} />
        </p>,
      );
    }
    i++;
  }
  return <div className="prose-arcade">{out}</div>;
}

const KIND_LABEL = { explainer: 'Explainer', 'field-notes': 'Field notes', research: 'Research log' };

const NEW_DAYS = 14;
const KINDS: (FeedKind | 'all')[] = ['all', 'industry', 'research', 'news', 'video'];
const PLACEHOLDER_TINT: Record<FeedKind, string> = { industry: 'bg-sky', research: 'bg-lilac', news: 'bg-peach', video: 'bg-rose' };

/** live items from the build-time feed, merged with the curated list */
function useFeed() {
  const [live, setLive] = useState<FeedItem[]>([]);
  useEffect(() => {
    let on = true;
    import('../content/feed.generated.json')
      .then((m) => {
        const items = (m.default.items ?? []) as { title: string; source: string; kind: FeedKind; url: string; date: string; image: string; excerpt: string; tags: string[] }[];
        if (on) setLive(items.map((x) => ({ ...x, summary: x.excerpt })));
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  return useMemo(() => {
    const seen = new Set<string>();
    const key = (u: string) => u.replace(/^https?:\/\//, '').split('?')[0].replace(/\/$/, '');
    return [...CURATED, ...live]
      .filter((x) => {
        const k = key(x.url);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [live]);
}

function Thumb({ item }: { item: FeedItem }) {
  const [broken, setBroken] = useState(false);
  if (!item.image || broken)
    return (
      <div className={`paper-grid flex h-full w-full items-center justify-center ${PLACEHOLDER_TINT[item.kind]}`} aria-hidden>
        <span className="font-pixel text-lg">{item.source.slice(0, 2).toUpperCase()}</span>
      </div>
    );
  return <img src={item.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-cover" />;
}

function FeedCard({ item, onPlay }: { item: FeedItem; onPlay: (i: FeedItem) => void }) {
  const { t } = useI18n();
  const fresh = Date.now() - new Date(item.date).getTime() < NEW_DAYS * 864e5;
  const inner = (
    <>
      <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink">
        <Thumb item={item} />
        {item.video && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-card shadow-[3px_3px_0_var(--shadow)]">
              <Play size={20} />
            </span>
          </span>
        )}
        {fresh && <span className="chip absolute top-2 left-2 bg-lemon">{t('blog.new')}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold">{item.source}</span>
          <time dateTime={item.date} className="text-ink-soft">
            {item.date}
          </time>
        </div>
        <h3 className="mt-1.5 font-display text-[17px] leading-snug font-bold group-hover:underline">{item.title}</h3>
        <p className="mt-2 flex-1 text-[12.5px] text-ink-soft">{item.summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className={`chip ${PLACEHOLDER_TINT[item.kind]}`}>{t(`blog.kind.${item.kind}`)}</span>
          {item.tags.slice(0, 2).map((g) => (
            <span key={g} className="chip border-line text-ink-soft">
              {g}
            </span>
          ))}
          {!item.video && <ExternalLink size={12} className="ml-auto text-ink-soft" aria-hidden />}
        </div>
      </div>
    </>
  );
  const cls = 'arcade group flex h-full w-full flex-col overflow-hidden text-left transition hover:-translate-y-1';
  return item.video ? (
    <button className={cls} onClick={() => onPlay(item)} aria-label={`${t('blog.play')}: ${item.title}`}>
      {inner}
    </button>
  ) : (
    <a className={cls} href={item.url} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  );
}

function VideoModal({ item, onClose }: { item: FeedItem; onClose: () => void }) {
  const { t } = useI18n();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="arcade w-full max-w-3xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b-2 border-ink px-4 py-2">
          <span className="flex-1 truncate text-sm font-bold">{item.title}</span>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs underline">
            YouTube
          </a>
          <button ref={close} onClick={onClose} className="rounded-md border-2 border-ink p-1" aria-label={t('blog.close')}>
            <X size={16} />
          </button>
        </div>
        <div className="aspect-video bg-ink">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${item.video}?autoplay=1&rel=0`}
            title={item.title}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <p className="px-4 py-2 text-[11px] text-ink-soft">{item.source}</p>
      </div>
    </div>
  );
}

export function BlogList() {
  const { t } = useI18n();
  const all = useFeed();
  const [kind, setKind] = useState<FeedKind | 'all'>('all');
  const [src, setSrc] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [playing, setPlaying] = useState<FeedItem | null>(null);
  const sources = useMemo(() => [...new Set(all.map((x) => x.source))].sort(), [all]);
  const needle = q.trim().toLowerCase();
  const shown = all.filter(
    (x) =>
      (kind === 'all' || x.kind === kind) &&
      (!src || x.source === src) &&
      (!needle || `${x.title} ${x.summary} ${x.source} ${x.tags.join(' ')}`.toLowerCase().includes(needle)),
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker={t('blog.kicker')} title={t('blog.title')} sub={t('blog.sub')} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label={t('blog.filter')} className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <button
              key={k}
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-xl border-2 px-3 py-1 text-xs font-bold ${kind === k ? 'border-ink bg-sky shadow-[3px_3px_0_var(--shadow)]' : 'border-line bg-card'}`}
            >
              {t(`blog.kind.${k}`)}
            </button>
          ))}
        </div>
        <label className="ml-auto flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border-2 border-ink bg-card px-3 py-1.5 sm:max-w-xs">
          <Search size={14} aria-hidden />
          <span className="sr-only">{t('blog.search')}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('blog.search')} className="w-full bg-transparent text-sm outline-none" />
        </label>
      </div>
      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label={t('blog.sources')}>
        {sources.map((s) => (
          <button key={s} aria-pressed={src === s} onClick={() => setSrc(src === s ? null : s)} className={`chip ${src === s ? 'bg-lemon' : 'border-line'}`}>
            {s}
          </button>
        ))}
      </div>

      <p className="sr-only" role="status">
        {t('blog.count', { n: shown.length })}
      </p>
      {shown.length === 0 ? (
        <p className="arcade-sm p-4 text-sm">{t('blog.none')}</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <FeedCard key={item.url} item={item} onPlay={setPlaying} />
          ))}
        </div>
      )}
      <p className="mt-4 text-[11px] text-ink-soft">{t('blog.outside')}</p>

      <h2 className="mt-14 mb-2 font-display text-2xl font-bold">{t('blog.fieldNotes')}</h2>
      <p className="mb-5 text-sm text-ink-soft">{t('blog.fieldNotesSub')}</p>
      <div className="grid gap-5 md:grid-cols-2">
        {POSTS.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link to={`/blogs/${p.id}`} className="arcade group flex h-full flex-col overflow-hidden transition hover:-translate-y-1">
              <div className={`flex items-center justify-between border-b-2 border-ink px-5 py-3 ${TONE_BG[p.color]}`}>
                <span className="font-pixel text-[9px]">{KIND_LABEL[p.kind].toUpperCase()}</span>
                <span className="text-[11px] font-bold">{p.date}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl leading-snug font-bold group-hover:underline">{p.title}</h3>
                <p className="mt-2 flex-1 text-[13px] text-ink-soft">{p.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="chip">
                    <Clock size={11} /> {p.minutes} {t('blog.minRead')}
                  </span>
                  {p.tags.slice(0, 3).map((tg) => (
                    <span key={tg} className="chip border-line text-ink-soft">
                      {tg}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

export function BlogPost() {
  const { id = '' } = useParams();
  const { t } = useI18n();
  const p = POST_BY_ID.get(id);
  if (!p) return <Navigate to="/blogs" replace />;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/blogs" className="mb-4 inline-flex items-center gap-1 text-xs font-bold underline">
        <ArrowLeft size={14} /> {t('blog.back')}
      </Link>
      <article className="arcade p-6 md:p-10">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={`chip ${TONE_BG[p.color]}`}>{KIND_LABEL[p.kind]}</span>
          <span className="text-xs text-ink-soft">
            {p.date} · {p.minutes} {t('blog.minRead')}
          </span>
        </div>
        <h1 className="mb-3 font-display text-3xl leading-tight font-bold md:text-4xl">{p.title}</h1>
        <p className="mb-8 text-ink-soft">{p.summary}</p>
        <Markdown src={p.body} />
        <div className="mt-8 flex flex-wrap gap-2 border-t-2 border-line pt-4">
          {p.tags.map((tg) => (
            <span key={tg} className="chip border-line text-ink-soft">
              #{tg}
            </span>
          ))}
        </div>
      </article>
    </div>
  );
}
