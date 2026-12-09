import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, Check, Lightbulb, RotateCcw, Star, Trophy } from 'lucide-react';
import { CHALLENGES, CHALLENGE_BY_ID, type Challenge } from '../content/challenges';
import { BADGE_BY_ID } from '../content/badges';
import { LESSON_BY_ID, lessonPath } from '../content/curriculum';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { BadgeImage } from '../components/BadgeModal';
import { SectionTitle, TONE_BG } from '../components/ui';
import { caesar } from '../scenes/scenesA';
import SignInPanel from '../components/SignIn';

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3].map((i) => (
        <Star key={i} size={13} fill={i <= n ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

export function ChallengeList() {
  const { t } = useI18n();
  const { state } = useProgress();
  const solved = Object.keys(state.challenges).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker={`${solved} / ${CHALLENGES.length} ${t('ch.solved')}`} title={t('ch.title')} sub={t('ch.sub')} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CHALLENGES.map((c, i) => {
          const done = !!state.challenges[c.id];
          const badge = BADGE_BY_ID.get(c.badge)!;
          return (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/challenges/${c.id}`} className={`arcade group flex h-full flex-col p-5 transition hover:-translate-y-1 ${done ? '' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className={`chip ${TONE_BG[c.color]}`}>
                    <Stars n={c.difficulty} />
                  </span>
                  {done && (
                    <span className="chip bg-mint">
                      <Check size={12} /> {t('ch.solved')}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <BadgeImage badge={badge} locked={!state.badges[c.badge]} className="h-16 w-16 shrink-0 transition group-hover:rotate-6" />
                  <div>
                    <h3 className="font-display text-lg leading-tight font-bold">{c.title}</h3>
                    <div className="text-[11px] text-ink-soft">
                      {t('ch.reward')}: {badge.name} · +150 XP
                    </div>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-[13px] text-ink-soft">{c.blurb}</p>
                <span className="btn btn-primary mt-4 justify-center text-xs">{done ? t('ch.retry') : t('ch.start')}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* --------- per-kind games. each calls onSolve() when won --------- */
type GameProps<K extends Challenge['kind']> = { c: Extract<Challenge, { kind: K }>; onSolve: () => void; solved: boolean };

function CaesarGame({ c, onSolve, solved }: GameProps<'caesar'>) {
  const [shift, setShift] = useState(0);
  const plain = caesar(c.cipher, -shift);
  const ok = plain === c.answer;
  return (
    <div className="space-y-5">
      <div className="arcade-sm bg-paper-2 p-4 font-bold tracking-widest break-words">{c.cipher}</div>
      <label className="block text-xs font-bold">
        Shift back by: <span className="font-pixel text-sm">{shift}</span>
        <input type="range" min={0} max={25} value={shift} onChange={(e) => setShift(+e.target.value)} className="mt-2 w-full accent-[var(--lilac-ink)]" />
      </label>
      <div className={`arcade-sm p-4 text-lg font-bold tracking-widest break-words ${ok ? 'bg-mint' : ''}`}>{plain}</div>
      <button className="btn btn-primary" disabled={solved && ok} onClick={() => ok && onSolve()}>
        {ok ? 'Submit decryption' : 'Keep turning the dial'}
      </button>
    </div>
  );
}

function FreqGame({ c, onSolve }: GameProps<'freq'>) {
  const letters = c.cipher.replace(/[^A-Z]/g, '');
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const ch of letters) m[ch] = (m[ch] ?? 0) + 1;
    return m;
  }, [letters]);
  const max = Math.max(...Object.values(counts));
  const [shift, setShift] = useState<string>('');
  const n = parseInt(shift, 10);
  const plain = Number.isFinite(n) ? caesar(c.cipher, -n) : '';
  const ok = n === c.shift;
  return (
    <div className="space-y-5">
      <div className="arcade-sm bg-paper-2 p-4 text-sm leading-relaxed tracking-wider break-words">{c.cipher}</div>
      <div className="flex h-40 items-end gap-1">
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
          <div key={ch} className="flex flex-1 flex-col items-center gap-1">
            <div className="w-full rounded-t border-2 border-ink bg-lilac" style={{ height: `${((counts[ch] ?? 0) / max) * 120}px` }} />
            <span className="text-[10px] font-bold">{ch}</span>
          </div>
        ))}
      </div>
      <label className="block text-xs font-bold">
        The cipher shifted every letter forward by how many places?
        <input value={shift} onChange={(e) => setShift(e.target.value.replace(/\D/g, '').slice(0, 2))} className="arcade-sm mt-2 block w-32 px-3 py-2 text-lg" inputMode="numeric" />
      </label>
      {plain && <div className={`arcade-sm p-4 text-sm tracking-wider break-words ${ok ? 'bg-mint' : ''}`}>{plain}</div>}
      <button className="btn btn-primary" disabled={!ok} onClick={onSolve}>
        Submit
      </button>
    </div>
  );
}

function QuizGame({ c, onSolve }: GameProps<'quiz'>) {
  const [ans, setAns] = useState<(number | null)[]>(c.questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const score = c.questions.reduce((n, q, i) => n + (ans[i] === q.answer ? 1 : 0), 0);
  return (
    <div className="space-y-5">
      {c.questions.map((q, qi) => (
        <div key={qi} className="space-y-1.5">
          <div className="text-sm font-bold">
            {qi + 1}. {q.q}
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {q.options.map((o, oi) => {
              const picked = ans[qi] === oi;
              const right = checked && oi === q.answer;
              const wrong = checked && picked && oi !== q.answer;
              return (
                <button
                  key={oi}
                  disabled={checked}
                  onClick={() => setAns((a) => a.map((v, i) => (i === qi ? oi : v)))}
                  className={`rounded-lg border-2 px-3 py-2 text-left text-[12.5px] ${right ? 'border-ink bg-mint' : wrong ? 'border-ink bg-rose' : picked ? 'border-ink bg-lilac' : 'border-line hover:border-ink'}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {checked && <p className="text-[11.5px] text-ink-soft">{q.why}</p>}
        </div>
      ))}
      {!checked ? (
        <button
          className="btn btn-primary"
          disabled={ans.some((a) => a === null)}
          onClick={() => {
            setChecked(true);
            if (score >= c.pass) onSolve();
          }}
        >
          Check answers
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <span className={`chip ${score >= c.pass ? 'bg-mint' : 'bg-rose'}`}>
            {score} / {c.questions.length} (need {c.pass})
          </span>
          <button
            className="btn text-xs"
            onClick={() => {
              setChecked(false);
              setAns(c.questions.map(() => null));
            }}
          >
            <RotateCcw size={14} /> Try again
          </button>
        </div>
      )}
    </div>
  );
}

function shuffle<T>(arr: T[], seed = 7): T[] {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.every((x, i) => x === arr[i])) a.reverse();
  return a;
}

function OrderGame({ c, onSolve }: GameProps<'order'>) {
  const [items, setItems] = useState(() => shuffle(c.items, c.id.length * 13));
  const [checked, setChecked] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const a = [...items];
    [a[i], a[j]] = [a[j], a[i]];
    setItems(a);
    setChecked(false);
  };
  const ok = items.every((x, i) => x === c.items[i]);
  return (
    <div className="space-y-4">
      <p className="text-xs text-ink-soft">{c.prompt}</p>
      <ol className="space-y-2">
        {items.map((it, i) => {
          const right = checked && it === c.items[i];
          return (
            <motion.li
              layout
              key={it}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (drag === null || drag === i) return;
                const a = [...items];
                const [x] = a.splice(drag, 1);
                a.splice(i, 0, x);
                setItems(a);
                setDrag(null);
                setChecked(false);
              }}
              className={`arcade-sm flex cursor-grab items-center gap-3 px-3 py-2 text-[13px] ${checked ? (right ? 'bg-mint' : 'bg-rose') : ''}`}
            >
              <span className="font-pixel text-[10px]">{i + 1}</span>
              <span className="flex-1">{it}</span>
              <button className="p-1" onClick={() => move(i, -1)} aria-label="move up">
                <ArrowUp size={14} />
              </button>
              <button className="p-1" onClick={() => move(i, 1)} aria-label="move down">
                <ArrowDown size={14} />
              </button>
            </motion.li>
          );
        })}
      </ol>
      <button
        className="btn btn-primary"
        onClick={() => {
          setChecked(true);
          if (ok) onSolve();
        }}
      >
        Check order
      </button>
    </div>
  );
}

function MatchGame({ c, onSolve }: GameProps<'match'>) {
  const options = useMemo(() => shuffle(c.rows.map((r) => r.right), 3), [c.rows]);
  const [pick, setPick] = useState<string[]>(c.rows.map(() => ''));
  const [checked, setChecked] = useState(false);
  const ok = c.rows.every((r, i) => pick[i] === r.right);
  return (
    <div className="space-y-4">
      <p className="text-xs text-ink-soft">{c.prompt}</p>
      {c.rows.map((r, i) => (
        <div key={r.left} className={`arcade-sm flex flex-wrap items-center gap-3 px-3 py-2 ${checked ? (pick[i] === r.right ? 'bg-mint' : 'bg-rose') : ''}`}>
          <span className="flex-1 text-[13px] font-bold">{r.left}</span>
          <select
            value={pick[i]}
            onChange={(e) => {
              setPick((p) => p.map((v, j) => (j === i ? e.target.value : v)));
              setChecked(false);
            }}
            className="rounded-lg border-2 border-ink bg-card px-2 py-1 text-[13px]"
          >
            <option value="">choose…</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      ))}
      <button
        className="btn btn-primary"
        disabled={pick.some((p) => !p)}
        onClick={() => {
          setChecked(true);
          if (ok) onSolve();
        }}
      >
        Check
      </button>
    </div>
  );
}

function MoscaGame({ c, onSolve }: GameProps<'mosca'>) {
  const [marks, setMarks] = useState<(boolean | null)[]>(c.systems.map(() => null));
  const [checked, setChecked] = useState(false);
  const truth = c.systems.map((s) => s.x + s.y > c.z);
  const ok = marks.every((m, i) => m === truth[i]);
  return (
    <div className="space-y-4">
      <div className="chip bg-lemon">z = {c.z} years until a CRQC (assumed)</div>
      {c.systems.map((s, i) => (
        <div key={s.name} className={`arcade-sm flex flex-wrap items-center gap-3 px-3 py-2 ${checked ? (marks[i] === truth[i] ? 'bg-mint' : 'bg-rose') : ''}`}>
          <div className="flex-1">
            <div className="text-[13px] font-bold">{s.name}</div>
            <div className="text-[11px] text-ink-soft">
              secret for x = {s.x}y · migration y = {s.y}y
            </div>
          </div>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              onClick={() => {
                setMarks((m) => m.map((x, j) => (j === i ? v : x)));
                setChecked(false);
              }}
              className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${marks[i] === v ? 'border-ink ' + (v ? 'bg-rose' : 'bg-sky') : 'border-line'}`}
            >
              {v ? 'Migrate now' : 'Can wait'}
            </button>
          ))}
        </div>
      ))}
      <button
        className="btn btn-primary"
        disabled={marks.some((m) => m === null)}
        onClick={() => {
          setChecked(true);
          if (ok) onSolve();
        }}
      >
        Submit triage
      </button>
    </div>
  );
}

function modpow(a: number, e: number, n: number) {
  let r = 1;
  for (let i = 0; i < e; i++) r = (r * a) % n;
  return r;
}
function PeriodGame({ c, onSolve }: GameProps<'period'>) {
  const [shown, setShown] = useState(1);
  const [r, setR] = useState('');
  const [p, setP] = useState('');
  const [q, setQ] = useState('');
  let period = 1;
  while (modpow(c.a, period, c.N) !== 1) period++;
  const rOk = parseInt(r, 10) === period;
  const fp = parseInt(p, 10);
  const fq = parseInt(q, 10);
  const fOk = fp > 1 && fq > 1 && fp * fq === c.N;
  return (
    <div className="space-y-5">
      <div className="text-sm">
        Compute <b>{c.a}ˣ mod {c.N}</b>. Click to reveal the next value.
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: shown }, (_, x) => (
          <motion.div key={x} initial={{ scale: 0 }} animate={{ scale: 1 }} className={`arcade-sm w-16 p-2 text-center ${modpow(c.a, x, c.N) === 1 ? 'bg-lemon' : ''}`}>
            <div className="text-[10px] text-ink-soft">x={x}</div>
            <div className="text-lg font-bold">{modpow(c.a, x, c.N)}</div>
          </motion.div>
        ))}
        <button className="btn text-xs" onClick={() => setShown((s) => Math.min(s + 1, 16))}>
          next x
        </button>
      </div>
      <label className="block text-xs font-bold">
        Period r =
        <input value={r} onChange={(e) => setR(e.target.value.replace(/\D/g, ''))} className={`arcade-sm ml-2 w-20 px-2 py-1 text-base ${rOk ? 'bg-mint' : ''}`} />
      </label>
      {rOk && (
        <div className="space-y-2">
          <div className="text-xs">
            Now {c.a}^({period}/2) mod {c.N} = <b>{modpow(c.a, period / 2, c.N)}</b>. Try gcd of that ± 1 with {c.N}.
          </div>
          <div className="flex items-center gap-2 text-sm font-bold">
            {c.N} =
            <input value={p} onChange={(e) => setP(e.target.value.replace(/\D/g, ''))} className="arcade-sm w-16 px-2 py-1" />×
            <input value={q} onChange={(e) => setQ(e.target.value.replace(/\D/g, ''))} className="arcade-sm w-16 px-2 py-1" />
          </div>
        </div>
      )}
      <button className="btn btn-primary" disabled={!(rOk && fOk)} onClick={onSolve}>
        Submit factors
      </button>
    </div>
  );
}

function CvpGame({ c, onSolve }: GameProps<'cvp'>) {
  const [round, setRound] = useState(0);
  const [msg, setMsg] = useState('');
  const seed = round * 17 + 5;
  const b1 = [2 + (seed % 3) * 0.4, 0.4];
  const b2 = [0.7 + (seed % 2) * 0.5, 1.8];
  const target = { x: 2.3 + ((seed * 7) % 5) * 0.37, y: 1.6 + ((seed * 3) % 4) * 0.41 };
  const pts: { x: number; y: number }[] = [];
  for (let i = -4; i <= 5; i++)
    for (let j = -3; j <= 5; j++) {
      const x = i * b1[0] + j * b2[0];
      const y = i * b1[1] + j * b2[1];
      if (x > -1 && x < 8 && y > -1 && y < 6.2) pts.push({ x, y });
    }
  const d = (p: { x: number; y: number }) => Math.hypot(p.x - target.x, p.y - target.y);
  const best = pts.reduce((a, b) => (d(b) < d(a) ? b : a));
  const S = 62;
  const X = (x: number) => 40 + (x + 1) * S;
  const Y = (y: number) => 420 - (y + 1) * S;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-sm">
        <span className="chip bg-lilac">
          Round {Math.min(round + 1, c.rounds)} / {c.rounds}
        </span>
        <span className="text-ink-soft">Click the lattice point closest to the yellow diamond.</span>
      </div>
      <svg viewBox="0 0 640 440" className="paper-grid w-full rounded-xl border-2 border-ink">
        <line x1={X(0)} y1={Y(0)} x2={X(b1[0])} y2={Y(b1[1])} stroke="#22a35a" strokeWidth={3} />
        <line x1={X(0)} y1={Y(0)} x2={X(b2[0])} y2={Y(b2[1])} stroke="#22a35a" strokeWidth={3} />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={X(p.x)}
            cy={Y(p.y)}
            r={9}
            fill="#7b55d6"
            stroke="var(--ink)"
            strokeWidth={1.5}
            className="cursor-pointer hover:fill-[#22a35a]"
            onClick={() => {
              if (p === best) {
                setMsg('Correct!');
                if (round + 1 >= c.rounds) onSolve();
                else setRound(round + 1);
              } else setMsg(`Not that one: it is ${(d(p) - d(best)).toFixed(2)} units further than the closest point.`);
            }}
          />
        ))}
        <rect x={X(target.x) - 8} y={Y(target.y) - 8} width={16} height={16} transform={`rotate(45 ${X(target.x)} ${Y(target.y)})`} fill="#d19a17" stroke="var(--ink)" strokeWidth={2} />
      </svg>
      {msg && <div className="text-sm font-bold">{msg}</div>}
    </div>
  );
}

function LweGame({ c, onSolve }: GameProps<'lwe'>) {
  const [bits, setBits] = useState<(0 | 1 | null)[]>(c.values.map(() => null));
  const truth = c.values.map((v) => (Math.min(v, c.q - v) < Math.abs(v - Math.floor(c.q / 2)) ? 0 : 1));
  const done = bits.every((b) => b !== null);
  const ok = bits.every((b, i) => b === truth[i]);
  const byte = done ? parseInt(bits.join(''), 2) : null;
  return (
    <div className="space-y-4">
      <div className="text-sm">
        Each value is <b>v − a·s mod {c.q}</b>. Decide each bit, most significant first.
      </div>
      <div className="relative h-10 rounded-full border-2 border-ink bg-card">
        <div className="absolute inset-y-0 left-0 w-1/4 rounded-l-full bg-sky" />
        <div className="absolute inset-y-0 left-1/4 w-1/2 bg-peach" />
        <div className="absolute inset-y-0 right-0 w-1/4 rounded-r-full bg-sky" />
        {c.values.map((v, i) => (
          <div key={i} className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-ink" style={{ left: `${(v / c.q) * 100}%` }} title={String(v)} />
        ))}
        <span className="absolute top-full left-0 text-[10px]">0</span>
        <span className="absolute top-full left-1/2 -translate-x-1/2 text-[10px]">48</span>
        <span className="absolute top-full right-0 text-[10px]">96</span>
      </div>
      <div className="grid grid-cols-4 gap-2 pt-3 sm:grid-cols-8">
        {c.values.map((v, i) => (
          <div key={i} className="arcade-sm p-2 text-center">
            <div className="text-lg font-bold">{v}</div>
            <div className="mt-1 flex justify-center gap-1">
              {[0, 1].map((b) => (
                <button key={b} onClick={() => setBits((x) => x.map((y, j) => (j === i ? (b as 0 | 1) : y)))} className={`h-7 w-7 rounded border-2 text-xs font-bold ${bits[i] === b ? 'border-ink bg-mint' : 'border-line'}`}>
                  {b}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {done && (
        <div className={`arcade-sm p-3 text-sm ${ok ? 'bg-mint' : 'bg-rose'}`}>
          bits {bits.join('')} = 0x{byte!.toString(16).padStart(2, '0')} = "{String.fromCharCode(byte!)}" {ok ? '· decrypted!' : '· some bits are off'}
        </div>
      )}
      <button className="btn btn-primary" disabled={!ok} onClick={onSolve}>
        Submit
      </button>
    </div>
  );
}

export function ChallengeDetail() {
  const { id = '' } = useParams();
  const c = CHALLENGE_BY_ID.get(id);
  const { t } = useI18n();
  const { state, completeChallenge, openBadge } = useProgress();
  const [hint, setHint] = useState(false);
  const [round, setRound] = useState(0);
  const [won, setWon] = useState(false);
  if (!c) return <Navigate to="/challenges" replace />;
  const solved = !!state.challenges[c.id];
  const badge = BADGE_BY_ID.get(c.badge)!;
  const lesson = LESSON_BY_ID.get(c.lesson);
  const onSolve = () => {
    setWon(true);
    completeChallenge(c.id, c.badge);
  };
  const game = (() => {
    const p = { onSolve, solved };
    switch (c.kind) {
      case 'caesar':
        return <CaesarGame c={c} {...p} />;
      case 'freq':
        return <FreqGame c={c} {...p} />;
      case 'quiz':
        return <QuizGame c={c} {...p} />;
      case 'order':
        return <OrderGame c={c} {...p} />;
      case 'match':
        return <MatchGame c={c} {...p} />;
      case 'mosca':
        return <MoscaGame c={c} {...p} />;
      case 'period':
        return <PeriodGame c={c} {...p} />;
      case 'cvp':
        return <CvpGame c={c} {...p} />;
      case 'lwe':
        return <LweGame c={c} {...p} />;
    }
  })();
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_300px]">
      <div>
        <Link to="/challenges" className="mb-4 inline-flex items-center gap-1 text-xs font-bold underline">
          <ArrowLeft size={14} /> {t('ch.allChallenges')}
        </Link>
        <div className="arcade p-6">
          <div className="mb-1 flex items-center gap-2">
            <span className={`chip ${TONE_BG[c.color]}`}>
              <Stars n={c.difficulty} />
            </span>
            {solved && (
              <span className="chip bg-mint">
                <Check size={12} /> {t('ch.solved')}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-bold">{c.title}</h1>
          <p className="mt-1 mb-6 text-ink-soft">{c.blurb}</p>
          <div key={round}>{game}</div>
          {won && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="arcade-sm mt-6 flex flex-wrap items-center justify-between gap-3 bg-lemon p-4">
              <span className="flex items-center gap-2 font-bold">
                <Trophy size={18} /> {t('ch.success')}
              </span>
              <span className="flex gap-2">
                <button
                  className="btn text-xs"
                  onClick={() => {
                    setWon(false);
                    setRound((r) => r + 1);
                  }}
                >
                  <RotateCcw size={14} /> {t('ch.retry')}
                </button>
                <Link to="/challenges" className="btn btn-primary text-xs">
                  {t('ch.allChallenges')}
                </Link>
              </span>
            </motion.div>
          )}
        </div>
      </div>
      <aside className="space-y-4">
        <SignInPanel />
        <div className="arcade p-5 text-center">
          <div className="mb-2 text-xs font-bold tracking-widest text-ink-soft uppercase">{t('ch.reward')}</div>
          <button onClick={() => openBadge(c.badge)} className="mx-auto block">
            <BadgeImage badge={badge} locked={!state.badges[c.badge]} className="mx-auto w-40" />
          </button>
          <div className="mt-2 font-bold">{badge.name}</div>
          <div className="text-xs text-ink-soft">{badge.tagline}</div>
          <div className="chip mt-3 bg-lemon">+150 XP</div>
          {state.pending.includes(c.badge) && <div className="mt-2 text-[11px] font-bold">Solved. Sign in above to claim this badge.</div>}
        </div>
        <div className="arcade p-5">
          <button className="flex w-full items-center gap-2 text-sm font-bold" onClick={() => setHint((h) => !h)}>
            <Lightbulb size={16} /> {t('ch.hint')}
          </button>
          {hint && <p className="mt-2 text-[13px] text-ink-soft">{c.hint}</p>}
        </div>
        {lesson && (
          <Link to={lessonPath(lesson.lesson.id)} className="arcade flex items-center gap-3 p-5 text-sm">
            <BookOpen size={18} />
            <span>
              <span className="block text-[10px] font-bold tracking-widest text-ink-soft uppercase">{t('ch.recommended')}</span>
              <span className="font-bold">{lesson.lesson.title}</span>
            </span>
          </Link>
        )}
      </aside>
    </div>
  );
}
