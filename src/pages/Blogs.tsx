import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock } from 'lucide-react';
import { POSTS, POST_BY_ID } from '../content/blogs';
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

export function BlogList() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle title={t('blog.title')} sub={t('blog.sub')} />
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
