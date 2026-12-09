/**
 * Checks every curated article, image and video:
 * - page and image answer 200 after redirects
 * - the page title roughly matches the stored title
 * - each video id is known to YouTube's oEmbed endpoint
 * Run with: npm run check:links
 */
import { CURATED } from '../src/content/curated.ts';

const UA = 'Mozilla/5.0 (compatible; pqc-arcade-link-check/1.0; +https://pqcarcade.com)';

async function get(url, ms = 20000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' }, redirect: 'follow', signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

const words = (s) =>
  s
    .toLowerCase()
    .replace(/&#x27;|&#39;|&rsquo;|’/g, "'")
    .replace(/&amp;/g, '&')
    .split(/[^a-z0-9']+/)
    .filter((w) => w.length > 2);

function titleScore(stored, html) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)/i)?.[1] ?? '';
  const tt = html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? '';
  const page = new Set(words(`${og} ${tt}`));
  const want = words(stored);
  return want.filter((w) => page.has(w)).length / Math.max(1, want.length);
}

const fails = [];
let ok = 0;
const line = (status, what, url, note = '') => console.log(`${status.padEnd(4)} ${what.padEnd(6)} ${url}${note ? `  (${note})` : ''}`);

for (const item of CURATED) {
  if (item.video) {
    try {
      const r = await get(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${item.video}`)}&format=json`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const score = titleScore(item.title, `<title>${j.title}</title>`);
      if (score < 0.6) throw new Error(`title mismatch: "${j.title}"`);
      line('ok', 'video', item.video, j.author_name);
      ok++;
    } catch (e) {
      line('FAIL', 'video', item.video, e.message);
      fails.push(item.video);
    }
  } else {
    try {
      const r = await get(item.url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const score = titleScore(item.title, await r.text());
      if (score < 0.6) throw new Error(`title match ${Math.round(score * 100)}%`);
      line('ok', 'page', item.url, `title ${Math.round(score * 100)}%`);
      ok++;
    } catch (e) {
      line('FAIL', 'page', item.url, e.message);
      fails.push(item.url);
    }
  }
  if (item.image) {
    try {
      const r = await get(item.image);
      const type = r.headers.get('content-type') ?? '';
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      if (!type.startsWith('image/')) throw new Error(`content-type ${type}`);
      await r.arrayBuffer();
      line('ok', 'image', item.image.slice(0, 90));
      ok++;
    } catch (e) {
      line('FAIL', 'image', item.image, e.message);
      fails.push(item.image);
    }
  } else line('--', 'image', `(none for ${item.source}: placeholder shown)`);
}

console.log(`\n${ok} checks passed, ${fails.length} failed, ${CURATED.length} items`);
process.exit(fails.length ? 1 : 0);
