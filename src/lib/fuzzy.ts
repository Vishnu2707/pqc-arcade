/**
 * Small fuzzy matcher. A contiguous match scores best, then a match at a word
 * start, then a scattered subsequence. Returns the matched character indices
 * so the caller can highlight them.
 */
export interface Match {
  score: number;
  idx: number[];
}

const isBoundary = (s: string, i: number) => i === 0 || /[\s\-_/.(:]/.test(s[i - 1]);

export function fuzzy(query: string, text: string): Match | null {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return { score: 0, idx: [] };
  const at = t.indexOf(q);
  if (at >= 0) {
    const idx = Array.from({ length: q.length }, (_, i) => at + i);
    return { score: 100 + (isBoundary(t, at) ? 30 : 0) + (at === 0 ? 20 : 0) - Math.min(at, 20) - t.length / 50, idx };
  }
  // subsequence
  const idx: number[] = [];
  let score = 0;
  let ti = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const c = q[qi];
    if (c === ' ') continue;
    let found = -1;
    for (let j = ti; j < t.length; j++) {
      if (t[j] === c) {
        found = j;
        break;
      }
    }
    if (found < 0) return null;
    const prev = idx[idx.length - 1];
    if (prev !== undefined && found === prev + 1) score += 6;
    else if (isBoundary(t, found)) score += 4;
    else score -= Math.min(found - (prev ?? 0), 8);
    idx.push(found);
    ti = found + 1;
  }
  // too scattered to be useful
  if (score < -q.length * 3) return null;
  return { score: 40 + score, idx };
}
