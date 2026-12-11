/**
 * Build-time PQC news feed. Fetches the feeds in feeds.config.mjs, keeps
 * post-quantum items, looks up each article's og:image, and writes
 * src/content/feed.generated.json. A failing feed is skipped; if every feed
 * fails the file still gets written (empty) and the page shows the curated list.
 *
 * Set FEEDS_OFFLINE=1 to skip the network and keep whatever file exists.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';
import { CRYPTO, FEEDS, KEYWORDS, PAIRED, TAGS } from './feeds.config.mjs';

const OUT = fileURLToPath(new URL('../src/content/feed.generated.json', import.meta.url));
const UA = 'pqc-arcade-feeds/1.0 (+https://pqcarcade.com)';
const MAX_AGE_DAYS = 548; // about 18 months
const MAX_ITEMS = 60;

const write = (items, note) => {
  writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2) + '\n');
  console.log(`feeds: ${note}`);
};

if (process.env.FEEDS_OFFLINE) {
  if (!existsSync(OUT)) write([], 'offline, wrote empty feed');
  else console.log('feeds: offline, kept existing file');
  process.exit(0);
}

async function get(url, ms = 12000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, redirect: 'follow', signal: ctl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(timer);
  }
}

const text = (v) => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return text(v[0]);
  return text(v['#text'] ?? v.__cdata ?? '');
};
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const strip = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const clip = (s, n = 220) => (s.length > n ? s.slice(0, s.lastIndexOf(' ', n)) + '…' : s);

function linkOf(entry) {
  const l = entry.link;
  if (typeof l === 'string') return l;
  const arr = Array.isArray(l) ? l : [l];
  const alt = arr.find((x) => x && (x['@_rel'] ?? 'alternate') === 'alternate' && x['@_href']) ?? arr.find((x) => x?.['@_href']);
  return alt?.['@_href'] ?? text(l);
}
function imageOf(entry) {
  const media = entry['media:content'] ?? entry['media:thumbnail'];
  const m = Array.isArray(media) ? media[0] : media;
  if (m?.['@_url']) return m['@_url'];
  const enc = Array.isArray(entry.enclosure) ? entry.enclosure[0] : entry.enclosure;
  if (enc?.['@_url'] && /^image\//.test(enc['@_type'] ?? 'image/')) return enc['@_url'];
  return '';
}

const strong = (s) => KEYWORDS.some((k) => k.test(s)) || (PAIRED.some((k) => k.test(s)) && CRYPTO.test(s));
/** the title has to be about PQC, or about quantum with a PQC summary */
const relevant = (it) => strong(it.title) || (/quantum/i.test(it.title) && KEYWORDS.some((k) => k.test(it.summary)));
/** some feeds put the site name into every title */
function cleanTitle(title, source) {
  const esc = source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return title.replace(new RegExp(`^${esc}\\s*[|:\\u2013-]\\s*`, 'i'), '').replace(new RegExp(`\\s*[|\\u2013-]\\s*${esc}$`, 'i'), '');
}

const parser = new XMLParser({ ignoreAttributes: false, cdataPropName: '__cdata', processEntities: false });

async function readFeed(feed) {
  const xml = await get(feed.url);
  const doc = parser.parse(xml);
  const entries = doc.rss?.channel?.item ?? doc.feed?.entry ?? doc['rdf:RDF']?.item ?? [];
  return (Array.isArray(entries) ? entries : [entries]).map((e) => {
    const title = cleanTitle(strip(text(e.title)), feed.source);
    const summary = strip(text(e.description ?? e.summary ?? e.content ?? e['content:encoded']));
    const date = new Date(text(e.pubDate ?? e.published ?? e.updated ?? e['dc:date']));
    return { title, summary, url: decode(linkOf(e).trim()), date, image: imageOf(e), source: feed.source, kind: feed.kind };
  });
}

async function ogImage(url) {
  try {
    const html = await get(url, 10000);
    const m =
      html.match(/<meta[^>]+property=["']og:image(?::url)?["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::url)?["']/i) ??
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    return m ? new URL(decode(m[1]), url).href : '';
  } catch {
    return '';
  }
}

/** feed text is untrusted: keep only absolute http(s) URLs, so a javascript: or data: link never reaches an href */
function webUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : '';
  } catch {
    return '';
  }
}

async function main() {
  const cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
  const results = await Promise.allSettled(FEEDS.map(readFeed));
  const items = [];
  results.forEach((r, i) => {
    if (r.status === 'rejected') return console.warn(`feeds: skipped ${FEEDS[i].source} (${r.reason?.message ?? r.reason})`);
    for (const it of r.value) {
      it.url = webUrl(it.url);
      it.image = webUrl(it.image ?? '');
      if (!it.title || !it.url || Number.isNaN(+it.date) || +it.date < cutoff) continue;
      if (!relevant(it)) continue;
      items.push(it);
    }
  });
  if (results.every((r) => r.status === 'rejected')) {
    if (existsSync(OUT)) return console.warn('feeds: every feed failed, kept the previous file');
    return write([], 'every feed failed, wrote empty feed');
  }

  // drop duplicates by URL (without query) and by title
  const seen = new Set();
  const unique = items
    .sort((a, b) => b.date - a.date)
    .filter((it) => {
      const keys = [it.url.split('?')[0].replace(/\/$/, ''), it.title.toLowerCase()];
      if (keys.some((k) => seen.has(k))) return false;
      keys.forEach((k) => seen.add(k));
      return true;
    })
    .slice(0, MAX_ITEMS);

  // og:image lookups, a few at a time
  for (let i = 0; i < unique.length; i += 6) {
    await Promise.all(
      unique.slice(i, i + 6).map(async (it) => {
        if (!it.image) it.image = webUrl((await ogImage(it.url)) ?? '');
      }),
    );
  }

  const out = unique.map((it) => {
    const all = `${it.title} ${it.summary}`;
    return {
      title: it.title,
      source: it.source,
      kind: it.kind,
      url: it.url,
      date: it.date.toISOString().slice(0, 10),
      image: it.image,
      excerpt: clip(it.summary),
      tags: TAGS.filter(([, re]) => re.test(all)).map(([t]) => t),
    };
  });
  write(out, `${out.length} items from ${results.filter((r) => r.status === 'fulfilled').length}/${FEEDS.length} feeds`);
}

main().catch((e) => {
  console.warn(`feeds: ${e?.message ?? e}`);
  if (!existsSync(OUT)) write([], 'failed, wrote empty feed');
});
