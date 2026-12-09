import { ALL_LESSONS, lessonPath } from '../content/curriculum';
import { GLOSSARY } from '../content/glossary';
import { LABS } from '../content/labs';
import { TOOLS } from '../content/tools';
import { POSTS } from '../content/blogs';
import { fuzzy } from './fuzzy';

export type Kind = 'lesson' | 'step' | 'concept' | 'lab' | 'tool' | 'post';
export const KIND_ORDER: Kind[] = ['lesson', 'step', 'concept', 'lab', 'tool', 'post'];

export interface Entry {
  kind: Kind;
  id: string;
  title: string;
  sub: string;
  to: string;
  /** extra names that should match as strongly as the title */
  aka: string[];
  /** lowercase body text, matched as plain words */
  body: string;
  lessonId?: string;
  step?: number;
}

export interface Hit {
  entry: Entry;
  score: number;
  idx: number[];
}

const strip = (s: string) => s.replace(/\*\*|`/g, '');

let cache: { entries: Entry[]; totals: { lessons: number; steps: number; concepts: number } } | null = null;

export function getIndex() {
  if (cache) return cache;
  const entries: Entry[] = [];
  for (const r of ALL_LESSONS) {
    const l = r.lesson;
    entries.push({
      kind: 'lesson',
      id: l.id,
      title: l.title,
      sub: `${r.module.title} · ${l.subtitle}`,
      to: lessonPath(l.id),
      aka: [],
      body: strip([l.subtitle, ...l.learn].join(' ')).toLowerCase(),
      lessonId: l.id,
    });
    l.steps.forEach((st, i) =>
      entries.push({
        kind: 'step',
        id: `${l.id}/${i}`,
        title: st.title,
        sub: `${l.title} · ${i + 1}/${l.steps.length}`,
        to: lessonPath(l.id, i),
        aka: [st.label],
        body: strip(st.body.join(' ')).toLowerCase(),
        lessonId: l.id,
        step: i,
      }),
    );
  }
  for (const g of GLOSSARY)
    entries.push({ kind: 'concept', id: g.id, title: g.term, sub: g.def, to: lessonPath(g.lesson, g.step ?? 0), aka: g.aka ?? [], body: g.def.toLowerCase(), lessonId: g.lesson });
  for (const l of LABS) entries.push({ kind: 'lab', id: l.id, title: l.title, sub: l.brief, to: `/challenges/${l.id}`, aka: l.tasks.map((k) => k.title), body: `${l.brief} ${l.scenario}`.toLowerCase() });
  for (const t of TOOLS) entries.push({ kind: 'tool', id: t.id, title: t.title, sub: t.blurb, to: `/sandbox/${t.id}`, aka: t.tags, body: t.blurb.toLowerCase() });
  for (const p of POSTS) entries.push({ kind: 'post', id: p.id, title: p.title, sub: p.summary, to: `/blogs/${p.id}`, aka: p.tags, body: p.summary.toLowerCase() });
  cache = {
    entries,
    totals: {
      lessons: ALL_LESSONS.length,
      steps: ALL_LESSONS.reduce((n, r) => n + r.lesson.steps.length, 0),
      concepts: GLOSSARY.length,
    },
  };
  return cache;
}

const PER_KIND: Record<Kind, number> = { lesson: 6, step: 8, concept: 6, lab: 5, tool: 5, post: 5 };

/** Ranked hits grouped by kind. Title matches beat alias matches, which beat body matches. */
export function search(query: string): { kind: Kind; hits: Hit[]; total: number }[] {
  const q = query.trim();
  if (!q) return [];
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const byKind = new Map<Kind, Hit[]>();
  for (const e of getIndex().entries) {
    let hit: Hit | null = null;
    const m = fuzzy(q, e.title);
    if (m) hit = { entry: e, score: 200 + m.score, idx: m.idx };
    else {
      const alias = e.aka.map((a) => fuzzy(q, a)).find((x) => x && x.score >= 100);
      if (alias) hit = { entry: e, score: 150 + alias.score / 10, idx: [] };
      else if (words.every((w) => e.body.includes(w))) hit = { entry: e, score: 50 - e.body.indexOf(words[0]) / 1000, idx: [] };
    }
    if (!hit) continue;
    const list = byKind.get(e.kind) ?? [];
    list.push(hit);
    byKind.set(e.kind, list);
  }
  return KIND_ORDER.filter((k) => byKind.has(k)).map((k) => ({
    kind: k,
    total: byKind.get(k)!.length,
    hits: byKind
      .get(k)!
      .sort((a, b) => b.score - a.score)
      .slice(0, PER_KIND[k]),
  }));
}
