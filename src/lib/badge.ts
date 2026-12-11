import type { BadgeDef } from '../content/badges';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const TIER = {
  bronze: { ring: '#c98a4b', label: 'BRONZE' },
  silver: { ring: '#9aa3b5', label: 'SILVER' },
  gold: { ring: '#e2b04a', label: 'GOLD' },
};

/** Self-contained SVG for a badge. Uses only generic fonts so it renders the same in <img> and canvas. */
export function badgeSvg(b: BadgeDef, opts: { name?: string; date?: string; code?: string; locked?: boolean; size?: number; tasks?: number } = {}) {
  const size = opts.size ?? 600;
  const [light, dark] = b.colors;
  const tier = TIER[b.tier];
  const hex = (r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${300 + r * Math.cos(a)},${270 + r * Math.sin(a)}`;
    }).join(' ');
  const glyphSize = b.glyph.length <= 2 ? 92 : b.glyph.length <= 4 ? 66 : 48;
  const locked = opts.locked;
  const nameLine = opts.name ? `<text x="300" y="548" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="#1d1b16">${esc(opts.name)}</text>` : '';
  const meta =
    opts.code || opts.date
      ? `<text x="300" y="576" text-anchor="middle" font-family="Menlo, Consolas, monospace" font-size="13" fill="#5b564b">${esc([opts.date, opts.code].filter(Boolean).join(' · '))}</text>`
      : '';
  const tasksLine =
    opts.tasks && !locked
      ? `<rect x="185" y="444" width="230" height="30" rx="15" fill="#fffaf0" stroke="#1d1b16" stroke-width="3"/><text x="300" y="464" text-anchor="middle" font-family="Menlo, Consolas, monospace" font-weight="700" font-size="14" letter-spacing="1.5" fill="#1d1b16">${esc(String(opts.tasks))}/${esc(String(opts.tasks))} TASKS PASSED</text>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <pattern id="p" width="22" height="13" patternUnits="userSpaceOnUse"><path d="M0 13 L22 0" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"/></pattern>
  </defs>
  <rect width="600" height="600" rx="48" fill="#f5efe2"/>
  <polygon points="${hex(214)}" fill="#1d1b16" transform="translate(8 10)"/>
  <polygon points="${hex(214)}" fill="${locked ? '#cfc8b8' : tier.ring}" stroke="#1d1b16" stroke-width="6"/>
  <polygon points="${hex(184)}" fill="${locked ? '#e4ded0' : 'url(#g)'}" stroke="#1d1b16" stroke-width="5"/>
  <polygon points="${hex(184)}" fill="url(#p)"/>
  <circle cx="300" cy="250" r="96" fill="#fffaf0" stroke="#1d1b16" stroke-width="5"/>
  <text x="300" y="${250 + glyphSize * 0.35}" text-anchor="middle" font-family="Menlo, Consolas, monospace" font-weight="700" font-size="${glyphSize}" fill="${locked ? '#9a9384' : dark}">${esc(locked ? '?' : b.glyph)}</text>
  <rect x="150" y="372" width="300" height="56" rx="14" fill="#1d1b16" transform="translate(5 6)"/>
  <rect x="150" y="372" width="300" height="56" rx="14" fill="#fffaf0" stroke="#1d1b16" stroke-width="4"/>
  <text x="300" y="409" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="${b.name.length > 18 ? 21 : 26}" fill="#1d1b16">${esc(b.name)}</text>
  <text x="300" y="40" text-anchor="middle" font-family="Menlo, Consolas, monospace" font-weight="700" font-size="16" letter-spacing="3" fill="#1d1b16">PQC ARCADE · ${tier.label}</text>
  ${tasksLine}${nameLine}${meta}
</svg>`;
}

export function svgDataUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export async function downloadPng(svg: string, filename: string, size = 1200) {
  const img = new Image();
  img.src = svgDataUrl(svg);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, size, size);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export interface BadgeRecord {
  b: string; // badge id
  n: string; // name
  d: string; // date
  c: string; // code
  v?: 'github' | 'google' | 'local'; // how the earner was signed in
  t?: number; // lab badges: number of tasks passed (all of them)
  f?: string; // lab badges: date the last task passed
}

export function encodeRecord(r: BadgeRecord) {
  const json = JSON.stringify(r);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const str = (v: unknown, max: number, re?: RegExp) => typeof v === 'string' && v.length <= max && (!re || re.test(v));
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a badge link. The payload comes from the URL, so anyone can write one:
 * check every field's type and size and drop anything unexpected.
 */
export function decodeRecord(s: string): BadgeRecord | null {
  try {
    if (s.length > 2000) return null;
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const r = JSON.parse(decodeURIComponent(escape(atob(b64))));
    if (!r || typeof r !== 'object') return null;
    if (!str(r.b, 40, /^[a-z0-9-]+$/) || !str(r.n, 80) || !str(r.d, 10, DATE) || !str(r.c, 40, /^[A-Za-z0-9-]+$/)) return null;
    if (r.v !== undefined && !['github', 'google', 'local'].includes(r.v)) return null;
    const rec: BadgeRecord = { b: r.b, n: r.n, d: r.d, c: r.c, ...(r.v ? { v: r.v } : {}) };
    if (r.t !== undefined) {
      if (!Number.isInteger(r.t) || r.t < 1 || r.t > 50) return null;
      rec.t = r.t;
    }
    if (r.f !== undefined) {
      if (!str(r.f, 10, DATE)) return null;
      rec.f = r.f;
    }
    return rec;
  } catch {
    return null;
  }
}

export function siteUrl() {
  const env = import.meta.env.VITE_PUBLIC_URL as string | undefined;
  if (env) return env.endsWith('/') ? env : env + '/';
  return window.location.origin + window.location.pathname;
}

export function verifyUrl(r: BadgeRecord) {
  return `${siteUrl()}#/badge/${encodeRecord(r)}`;
}

export function linkedInShareUrl(url: string) {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

export function linkedInAddUrl(b: BadgeDef, r: BadgeRecord) {
  const [y, m] = r.d.split('-');
  const p = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: `${b.name} (PQC Arcade)`,
    organizationName: 'PQC Arcade',
    issueYear: y,
    issueMonth: String(Number(m)),
    certUrl: verifyUrl(r),
    certId: r.c,
  });
  return `https://www.linkedin.com/profile/add?${p.toString()}`;
}
