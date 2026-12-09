import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Play, RotateCcw, X } from 'lucide-react';
import type { QuizQ, Task } from '../content/types';
import { caesar } from '../scenes/scenesA';
import { useI18n } from '../i18n';

type Props<K extends Task['kind']> = { task: Extract<Task, { kind: K }>; onPass: () => void };

function Verdict({ ok, children }: { ok: boolean; children?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div role="status" className={`arcade-sm flex items-start gap-2 p-3 text-[13px] ${ok ? 'bg-mint' : 'bg-rose'}`}>
      {ok ? <Check size={16} className="mt-0.5 shrink-0" /> : <X size={16} className="mt-0.5 shrink-0" />}
      <span>
        <b>{ok ? t('lab.correct') : t('ch.tryAgain')}</b> {children}
      </span>
    </div>
  );
}

/* ---------------- quiz ---------------- */

function Questions({ questions, onAllRight }: { questions: QuizQ[]; onAllRight: () => void }) {
  const { t } = useI18n();
  const [ans, setAns] = useState<(number | null)[]>(questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const score = questions.reduce((n, q, i) => n + (ans[i] === q.answer ? 1 : 0), 0);
  const all = score === questions.length;
  return (
    <div className="space-y-5">
      {questions.map((q, qi) => (
        <fieldset key={qi} className="space-y-1.5">
          <legend className="mb-1.5 text-sm font-bold">
            {qi + 1}. {q.q}
          </legend>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {q.options.map((o, oi) => {
              const picked = ans[qi] === oi;
              const right = checked && all && oi === q.answer;
              const wrong = checked && picked && oi !== q.answer;
              return (
                <button
                  key={oi}
                  aria-pressed={picked}
                  onClick={() => {
                    setAns((a) => a.map((v, i) => (i === qi ? oi : v)));
                    setChecked(false);
                  }}
                  className={`rounded-lg border-2 px-3 py-2 text-left text-[12.5px] ${right ? 'border-ink bg-mint' : wrong ? 'border-ink bg-rose' : picked ? 'border-ink bg-lilac' : 'border-line hover:border-ink'}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {checked && all && <p className="text-[11.5px] text-ink-soft">{q.why}</p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="btn btn-primary"
          disabled={ans.some((a) => a === null)}
          onClick={() => {
            setChecked(true);
            if (all) onAllRight();
          }}
        >
          {t('ch.check')}
        </button>
        {checked && <span className={`chip ${all ? 'bg-mint' : 'bg-rose'}`}>{t('lab.score', { n: score, of: questions.length })}</span>}
      </div>
      {checked && !all && <p className="text-[12px] text-ink-soft">{t('lab.allNeeded')}</p>}
    </div>
  );
}

function QuizTask({ task, onPass }: Props<'quiz'>) {
  return <Questions questions={task.questions} onAllRight={onPass} />;
}

/* ---------------- compute and flag ---------------- */

function ComputeTask({ task, onPass }: Props<'compute'>) {
  const { t } = useI18n();
  const [v, setV] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const check = () => {
    let ok: boolean;
    if (typeof task.answer === 'number') {
      const n = parseFloat(v.replace(/[\s,]/g, ''));
      ok = Number.isFinite(n) && Math.abs(n - task.answer) <= (task.tolerance ?? 0);
    } else ok = v.trim().toLowerCase() === task.answer.toLowerCase();
    setRes(ok);
    if (ok) onPass();
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`in-${task.id}`}>
          {t('lab.answer')}
        </label>
        <input
          id={`in-${task.id}`}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setRes(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && v && check()}
          inputMode={typeof task.answer === 'number' ? 'decimal' : 'text'}
          autoComplete="off"
          className="arcade-sm w-48 px-3 py-2 text-lg"
        />
        {task.unit && <span className="text-sm font-bold">{task.unit}</span>}
        <button className="btn btn-primary" disabled={!v} onClick={check}>
          {t('ch.check')}
        </button>
      </div>
      {res !== null && <Verdict ok={res}>{res ? task.why : ''}</Verdict>}
    </div>
  );
}

function FlagTask({ task, onPass }: Props<'flag'>) {
  const { t } = useI18n();
  const [v, setV] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const norm = (x: string) => x.replace(/\s+/g, '').toUpperCase();
  const check = () => {
    const ok = norm(v) === norm(task.answer);
    setRes(ok);
    if (ok) onPass();
  };
  return (
    <div className="space-y-4">
      <div className="chip bg-paper-2 font-mono">{task.format}</div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`flag-${task.id}`}>
          {t('lab.flag')}
        </label>
        <input
          id={`flag-${task.id}`}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setRes(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && v && check()}
          placeholder="PQC{...}"
          autoComplete="off"
          spellCheck={false}
          className="arcade-sm w-72 max-w-full px-3 py-2 font-mono text-lg"
        />
        <button className="btn btn-primary" disabled={!v} onClick={check}>
          {t('lab.submitFlag')}
        </button>
      </div>
      {res !== null && <Verdict ok={res} />}
    </div>
  );
}

/* ---------------- order and match ---------------- */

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

function OrderTask({ task, onPass }: Props<'order'>) {
  const { t } = useI18n();
  const [items, setItems] = useState(() => shuffle(task.items, task.id.length * 13 + task.items.length));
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
  const ok = items.every((x, i) => x === task.items[i]);
  return (
    <div className="space-y-4">
      <ol className="space-y-2">
        {items.map((it, i) => {
          const right = checked && it === task.items[i];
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
              <button className="p-1" onClick={() => move(i, -1)} aria-label={t('lab.moveUp')}>
                <ArrowUp size={14} />
              </button>
              <button className="p-1" onClick={() => move(i, 1)} aria-label={t('lab.moveDown')}>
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
          if (ok) onPass();
        }}
      >
        {t('ch.check')}
      </button>
    </div>
  );
}

function MatchTask({ task, onPass }: Props<'match'>) {
  const { t } = useI18n();
  const options = useMemo(() => shuffle(Array.from(new Set(task.rows.map((r) => r.right))), 3), [task.rows]);
  const [pick, setPick] = useState<string[]>(task.rows.map(() => ''));
  const [checked, setChecked] = useState(false);
  const ok = task.rows.every((r, i) => pick[i] === r.right);
  return (
    <div className="space-y-3">
      {task.rows.map((r, i) => (
        <div key={r.left} className={`arcade-sm flex flex-wrap items-center gap-3 px-3 py-2 ${checked ? (pick[i] === r.right ? 'bg-mint' : 'bg-rose') : ''}`}>
          <label htmlFor={`m-${task.id}-${i}`} className="flex-1 text-[13px] font-bold">
            {r.left}
          </label>
          <select
            id={`m-${task.id}-${i}`}
            value={pick[i]}
            onChange={(e) => {
              setPick((p) => p.map((v, j) => (j === i ? e.target.value : v)));
              setChecked(false);
            }}
            className="rounded-lg border-2 border-ink bg-card px-2 py-1 text-[13px]"
          >
            <option value="">{t('lab.choose')}</option>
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
          if (ok) onPass();
        }}
      >
        {t('ch.check')}
      </button>
    </div>
  );
}

/* ---------------- inspect and code ---------------- */

const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));

function InspectTask({ task, onPass }: Props<'inspect'>) {
  const { t } = useI18n();
  const [sel, setSel] = useState<number[]>([]);
  const [res, setRes] = useState<boolean | null>(null);
  const toggle = (i: number) => {
    setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
    setRes(null);
  };
  return (
    <div className="space-y-4">
      <div className="arcade-sm overflow-x-auto">
        <table className="w-full font-mono text-[12px]">
          <thead>
            <tr className="border-b-2 border-ink bg-paper-2 text-left">
              <th className="w-8 px-2 py-1.5" aria-label={t('lab.selected')} />
              {task.columns.map((c) => (
                <th key={c} className="px-2 py-1.5">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {task.rows.map((r, i) => {
              const on = sel.includes(i);
              const mark = res !== null && res && task.answer.includes(i);
              return (
                <tr
                  key={i}
                  tabIndex={0}
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), toggle(i))}
                  className={`cursor-pointer border-b border-line last:border-0 ${mark ? 'bg-rose' : on ? 'bg-lilac' : 'hover:bg-paper-2'}`}
                >
                  <td className="px-2 py-1.5">{on ? <Check size={13} /> : <span className="inline-block h-3 w-3 rounded-sm border-2 border-line" />}</td>
                  {r.map((c, j) => (
                    <td key={j} className="px-2 py-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        className="btn btn-primary"
        disabled={!sel.length}
        onClick={() => {
          const ok = sameSet(sel, task.answer);
          setRes(ok);
          if (ok) onPass();
        }}
      >
        {t('ch.check')}
      </button>
      {res !== null && <Verdict ok={res}>{res ? task.why : t('lab.selectAll')}</Verdict>}
    </div>
  );
}

function CodeTask({ task, onPass }: Props<'code'>) {
  const { t } = useI18n();
  const [sel, setSel] = useState<number | null>(null);
  const [res, setRes] = useState<boolean | null>(null);
  return (
    <div className="space-y-4">
      <div className="arcade-sm overflow-x-auto bg-paper-2 py-2 font-mono text-[12.5px]" role="listbox" aria-label={t('lab.pickLine')}>
        {task.lines.map((l, i) => (
          <button
            key={i}
            role="option"
            aria-selected={sel === i}
            onClick={() => {
              setSel(i);
              setRes(null);
            }}
            className={`flex w-full items-start gap-3 px-3 py-0.5 text-left whitespace-pre ${sel === i ? (res === true ? 'bg-mint' : res === false ? 'bg-rose' : 'bg-lilac') : 'hover:bg-card'}`}
          >
            <span className="w-5 shrink-0 text-right text-ink-soft select-none">{i + 1}</span>
            <span>{l || ' '}</span>
          </button>
        ))}
      </div>
      <button
        className="btn btn-primary"
        disabled={sel === null}
        onClick={() => {
          const ok = sel !== null && task.answer.includes(sel);
          setRes(ok);
          if (ok) onPass();
        }}
      >
        {t('ch.check')}
      </button>
      {res !== null && <Verdict ok={res}>{res ? task.why : ''}</Verdict>}
    </div>
  );
}

/* ---------------- sim: real crypto in the browser ---------------- */

const hex = (b: Uint8Array, n = 12) => Array.from(b.slice(0, n), (x) => x.toString(16).padStart(2, '0')).join('') + (b.length > n ? '…' : '');
const eq = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

interface Line {
  k: string;
  v: string;
  tone?: 'good' | 'bad';
}

function SimTask({ task, onPass }: Props<'sim'>) {
  const { t } = useI18n();
  const [lines, setLines] = useState<Line[]>([]);
  const [stage, setStage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('Ship firmware 2.1 to all trackers');
  const [ctx, setCtx] = useState<Record<string, Uint8Array>>({});
  const kem = task.sim === 'kem-tamper';
  const steps = kem ? [t('lab.sim.keygen'), t('lab.sim.encaps'), t('lab.sim.decaps'), t('lab.sim.flip')] : [t('lab.sim.keygen'), t('lab.sim.sign'), t('lab.sim.verify'), t('lab.sim.verifyEdited')];

  const run = async () => {
    setBusy(true);
    try {
      const enc = new TextEncoder();
      if (kem) {
        const { ml_kem768 } = await import('@noble/post-quantum/ml-kem.js');
        if (stage === 0) {
          const k = ml_kem768.keygen();
          setCtx({ pk: k.publicKey, sk: k.secretKey });
          setLines([{ k: 'ek', v: `${k.publicKey.length} B  ${hex(k.publicKey)}` }, { k: 'dk', v: `${k.secretKey.length} B (stays here)` }]);
        } else if (stage === 1) {
          const { cipherText, sharedSecret } = ml_kem768.encapsulate(ctx.pk);
          setCtx({ ...ctx, ct: cipherText, ss: sharedSecret });
          setLines((l) => [...l, { k: 'ciphertext', v: `${cipherText.length} B  ${hex(cipherText)}` }, { k: 'K (Bob)', v: `${sharedSecret.length} B  ${hex(sharedSecret, 16)}` }]);
        } else if (stage === 2) {
          const k2 = ml_kem768.decapsulate(ctx.ct, ctx.sk);
          setLines((l) => [...l, { k: 'K (Alice)', v: `${hex(k2, 16)}  ${eq(k2, ctx.ss) ? 'match' : 'mismatch'}`, tone: eq(k2, ctx.ss) ? 'good' : 'bad' }]);
        } else {
          const bad = ctx.ct.slice();
          bad[17] ^= 0x01;
          const k3 = ml_kem768.decapsulate(bad, ctx.sk);
          setLines((l) => [...l, { k: 'flipped bit', v: 'ciphertext byte 17, bit 0' }, { k: 'K (tampered)', v: `${k3.length} B  ${hex(k3, 16)}  ${eq(k3, ctx.ss) ? 'same' : 'different, no error'}`, tone: 'bad' }]);
        }
      } else {
        const { ml_dsa65 } = await import('@noble/post-quantum/ml-dsa.js');
        if (stage === 0) {
          const k = ml_dsa65.keygen();
          setCtx({ pk: k.publicKey, sk: k.secretKey });
          setLines([{ k: 'public key', v: `${k.publicKey.length} B  ${hex(k.publicKey)}` }]);
        } else if (stage === 1) {
          const m = enc.encode(msg);
          const sig = ml_dsa65.sign(m, ctx.sk);
          setCtx({ ...ctx, sig, m });
          setLines((l) => [...l, { k: 'signature', v: `${sig.length} B  ${hex(sig)}` }]);
        } else if (stage === 2) {
          const ok = ml_dsa65.verify(ctx.sig, ctx.m, ctx.pk);
          setLines((l) => [...l, { k: 'verify', v: String(ok), tone: ok ? 'good' : 'bad' }]);
        } else {
          const m2 = enc.encode(msg);
          const ok = ml_dsa65.verify(ctx.sig, m2, ctx.pk);
          setLines((l) => [...l, { k: 'message now', v: msg }, { k: 'verify', v: String(ok), tone: ok ? 'good' : 'bad' }]);
        }
      }
      setStage((s) => s + 1);
    } finally {
      setBusy(false);
    }
  };

  const finished = stage >= steps.length;
  return (
    <div className="space-y-4">
      <ol className="flex flex-wrap gap-2 text-[12px]">
        {steps.map((s, i) => (
          <li key={s} className={`chip ${i < stage ? 'bg-mint' : i === stage ? 'bg-lemon' : ''}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      {!kem && stage === 3 && (
        <label className="block text-xs font-bold">
          {t('lab.sim.editMessage')}
          <input value={msg} onChange={(e) => setMsg(e.target.value)} className="arcade-sm mt-1 block w-full px-3 py-2 text-sm" />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {!finished && (
          <button className="btn btn-primary" onClick={run} disabled={busy}>
            <Play size={14} /> {steps[stage]}
          </button>
        )}
        {stage > 0 && (
          <button
            className="btn text-xs"
            onClick={() => {
              setStage(0);
              setLines([]);
              setCtx({});
            }}
          >
            <RotateCcw size={14} /> {t('lab.sim.restart')}
          </button>
        )}
      </div>
      {lines.length > 0 && (
        <div className="arcade-sm space-y-0.5 overflow-x-auto bg-paper-2 p-3 font-mono text-[12px]" aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className="flex gap-3 whitespace-pre">
              <span className="w-28 shrink-0 text-ink-soft">{l.k}</span>
              <span className={l.tone === 'good' ? 'font-bold text-mint-ink' : l.tone === 'bad' ? 'font-bold text-rose-ink' : ''}>{l.v}</span>
            </div>
          ))}
        </div>
      )}
      {finished ? <Questions questions={task.questions} onAllRight={onPass} /> : <p className="text-[12px] text-ink-soft">{t('lab.sim.runFirst')}</p>}
    </div>
  );
}

/* ---------------- interactive puzzles from the first version of the site ---------------- */

function CaesarTask({ task, onPass }: Props<'caesar'>) {
  const { t } = useI18n();
  const [shift, setShift] = useState(0);
  const plain = caesar(task.cipher, -shift);
  const ok = plain === task.answer;
  return (
    <div className="space-y-5">
      <div className="arcade-sm bg-paper-2 p-4 font-bold tracking-widest break-words">{task.cipher}</div>
      <label className="block text-xs font-bold">
        {t('lab.shiftBack')}: <span className="font-pixel text-sm">{shift}</span>
        <input type="range" min={0} max={25} value={shift} onChange={(e) => setShift(+e.target.value)} className="mt-2 w-full accent-[var(--lilac-ink)]" />
      </label>
      <div className={`arcade-sm p-4 text-lg font-bold tracking-widest break-words ${ok ? 'bg-mint' : ''}`}>{plain}</div>
      <button className="btn btn-primary" disabled={!ok} onClick={onPass}>
        {t('ch.check')}
      </button>
    </div>
  );
}

function FreqTask({ task, onPass }: Props<'freq'>) {
  const { t } = useI18n();
  const letters = task.cipher.replace(/[^A-Z]/g, '');
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const ch of letters) m[ch] = (m[ch] ?? 0) + 1;
    return m;
  }, [letters]);
  const max = Math.max(...Object.values(counts));
  const [shift, setShift] = useState<string>('');
  const n = parseInt(shift, 10);
  const plain = Number.isFinite(n) ? caesar(task.cipher, -n) : '';
  const ok = n === task.shift;
  return (
    <div className="space-y-5">
      <div className="arcade-sm bg-paper-2 p-4 text-sm leading-relaxed tracking-wider break-words">{task.cipher}</div>
      <div className="flex h-40 items-end gap-1" aria-hidden>
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
          <div key={ch} className="flex flex-1 flex-col items-center gap-1">
            <div className="w-full rounded-t border-2 border-ink bg-lilac" style={{ height: `${((counts[ch] ?? 0) / max) * 120}px` }} />
            <span className="text-[10px] font-bold">{ch}</span>
          </div>
        ))}
      </div>
      <label className="block text-xs font-bold">
        {t('lab.shiftForward')}
        <input value={shift} onChange={(e) => setShift(e.target.value.replace(/\D/g, '').slice(0, 2))} className="arcade-sm mt-2 block w-32 px-3 py-2 text-lg" inputMode="numeric" />
      </label>
      {plain && <div className={`arcade-sm p-4 text-sm tracking-wider break-words ${ok ? 'bg-mint' : ''}`}>{plain}</div>}
      <button className="btn btn-primary" disabled={!ok} onClick={onPass}>
        {t('ch.check')}
      </button>
    </div>
  );
}

function MoscaTask({ task, onPass }: Props<'mosca'>) {
  const { t } = useI18n();
  const [marks, setMarks] = useState<(boolean | null)[]>(task.systems.map(() => null));
  const [checked, setChecked] = useState(false);
  const truth = task.systems.map((s) => s.x + s.y > task.z);
  const ok = marks.every((m, i) => m === truth[i]);
  return (
    <div className="space-y-3">
      <div className="chip bg-lemon">z = {task.z}</div>
      {task.systems.map((s, i) => (
        <div key={s.name} className={`arcade-sm flex flex-wrap items-center gap-3 px-3 py-2 ${checked ? (marks[i] === truth[i] ? 'bg-mint' : 'bg-rose') : ''}`}>
          <div className="flex-1">
            <div className="text-[13px] font-bold">{s.name}</div>
            <div className="text-[11px] text-ink-soft">
              x = {s.x} · y = {s.y}
            </div>
          </div>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              aria-pressed={marks[i] === v}
              onClick={() => {
                setMarks((m) => m.map((x, j) => (j === i ? v : x)));
                setChecked(false);
              }}
              className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${marks[i] === v ? 'border-ink ' + (v ? 'bg-rose' : 'bg-sky') : 'border-line'}`}
            >
              {v ? t('lab.migrateNow') : t('lab.canWait')}
            </button>
          ))}
        </div>
      ))}
      <button
        className="btn btn-primary"
        disabled={marks.some((m) => m === null)}
        onClick={() => {
          setChecked(true);
          if (ok) onPass();
        }}
      >
        {t('ch.check')}
      </button>
    </div>
  );
}

function modpow(a: number, e: number, n: number) {
  let r = 1;
  for (let i = 0; i < e; i++) r = (r * a) % n;
  return r;
}

function PeriodTask({ task, onPass }: Props<'period'>) {
  const { t } = useI18n();
  const [shown, setShown] = useState(1);
  const [r, setR] = useState('');
  const [p, setP] = useState('');
  const [q, setQ] = useState('');
  let period = 1;
  while (modpow(task.a, period, task.N) !== 1) period++;
  const rOk = parseInt(r, 10) === period;
  const fp = parseInt(p, 10);
  const fq = parseInt(q, 10);
  const fOk = fp > 1 && fq > 1 && fp * fq === task.N;
  return (
    <div className="space-y-5">
      <div className="text-sm">
        <b>
          {task.a}ˣ mod {task.N}
        </b>
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: shown }, (_, x) => (
          <motion.div key={x} initial={{ scale: 0 }} animate={{ scale: 1 }} className={`arcade-sm w-16 p-2 text-center ${modpow(task.a, x, task.N) === 1 ? 'bg-lemon' : ''}`}>
            <div className="text-[10px] text-ink-soft">x={x}</div>
            <div className="text-lg font-bold">{modpow(task.a, x, task.N)}</div>
          </motion.div>
        ))}
        <button className="btn text-xs" onClick={() => setShown((s) => Math.min(s + 1, 16))}>
          {t('lab.nextX')}
        </button>
      </div>
      <label className="block text-xs font-bold">
        r =
        <input value={r} onChange={(e) => setR(e.target.value.replace(/\D/g, ''))} className={`arcade-sm ml-2 w-20 px-2 py-1 text-base ${rOk ? 'bg-mint' : ''}`} inputMode="numeric" />
      </label>
      {rOk && (
        <div className="space-y-2">
          <div className="text-xs">
            {task.a}^({period}/2) mod {task.N} = <b>{modpow(task.a, period / 2, task.N)}</b> · gcd(… ± 1, {task.N})
          </div>
          <div className="flex items-center gap-2 text-sm font-bold">
            {task.N} =
            <input aria-label="p" value={p} onChange={(e) => setP(e.target.value.replace(/\D/g, ''))} className="arcade-sm w-16 px-2 py-1" inputMode="numeric" />×
            <input aria-label="q" value={q} onChange={(e) => setQ(e.target.value.replace(/\D/g, ''))} className="arcade-sm w-16 px-2 py-1" inputMode="numeric" />
          </div>
        </div>
      )}
      <button className="btn btn-primary" disabled={!(rOk && fOk)} onClick={onPass}>
        {t('ch.check')}
      </button>
    </div>
  );
}

function CvpTask({ task, onPass }: Props<'cvp'>) {
  const { t } = useI18n();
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
  const pickPoint = (p: { x: number; y: number }) => {
    if (p === best) {
      setMsg(t('lab.correct'));
      if (round + 1 >= task.rounds) onPass();
      else setRound(round + 1);
    } else setMsg(t('lab.cvpMiss', { d: (d(p) - d(best)).toFixed(2) }));
  };
  return (
    <div className="space-y-3">
      <span className="chip bg-lilac">
        {Math.min(round + 1, task.rounds)} / {task.rounds}
      </span>
      <svg viewBox="0 0 640 440" className="paper-grid w-full rounded-xl border-2 border-ink" role="group" aria-label={t('lab.cvpLabel')}>
        <line x1={X(0)} y1={Y(0)} x2={X(b1[0])} y2={Y(b1[1])} stroke="var(--mint-ink)" strokeWidth={3} />
        <line x1={X(0)} y1={Y(0)} x2={X(b2[0])} y2={Y(b2[1])} stroke="var(--mint-ink)" strokeWidth={3} />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={X(p.x)}
            cy={Y(p.y)}
            r={9}
            fill="var(--lilac-ink)"
            stroke="var(--ink)"
            strokeWidth={1.5}
            tabIndex={0}
            role="button"
            aria-label={`(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`}
            className="cursor-pointer hover:fill-[var(--mint-ink)] focus:fill-[var(--mint-ink)]"
            onClick={() => pickPoint(p)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pickPoint(p))}
          />
        ))}
        <rect x={X(target.x) - 8} y={Y(target.y) - 8} width={16} height={16} transform={`rotate(45 ${X(target.x)} ${Y(target.y)})`} fill="var(--lemon)" stroke="var(--ink)" strokeWidth={2} />
      </svg>
      {msg && (
        <div className="text-sm font-bold" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}

function LweTask({ task, onPass }: Props<'lwe'>) {
  const { t } = useI18n();
  const [bits, setBits] = useState<(0 | 1 | null)[]>(task.values.map(() => null));
  const truth = task.values.map((v) => (Math.min(v, task.q - v) < Math.abs(v - Math.floor(task.q / 2)) ? 0 : 1));
  const done = bits.every((b) => b !== null);
  const ok = bits.every((b, i) => b === truth[i]);
  const byte = done ? parseInt(bits.join(''), 2) : null;
  return (
    <div className="space-y-4">
      <div className="relative h-10 rounded-full border-2 border-ink bg-card" aria-hidden>
        <div className="absolute inset-y-0 left-0 w-1/4 rounded-l-full bg-sky" />
        <div className="absolute inset-y-0 left-1/4 w-1/2 bg-peach" />
        <div className="absolute inset-y-0 right-0 w-1/4 rounded-r-full bg-sky" />
        {task.values.map((v, i) => (
          <div key={i} className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-ink" style={{ left: `${(v / task.q) * 100}%` }} />
        ))}
        <span className="absolute top-full left-0 text-[10px]">0</span>
        <span className="absolute top-full left-1/2 -translate-x-1/2 text-[10px]">{Math.floor(task.q / 2)}</span>
        <span className="absolute top-full right-0 text-[10px]">{task.q - 1}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 pt-3 sm:grid-cols-8">
        {task.values.map((v, i) => (
          <div key={i} className="arcade-sm p-2 text-center">
            <div className="text-lg font-bold">{v}</div>
            <div className="mt-1 flex justify-center gap-1">
              {[0, 1].map((b) => (
                <button key={b} aria-pressed={bits[i] === b} aria-label={`${v}: ${b}`} onClick={() => setBits((x) => x.map((y, j) => (j === i ? (b as 0 | 1) : y)))} className={`h-7 w-7 rounded border-2 text-xs font-bold ${bits[i] === b ? 'border-ink bg-mint' : 'border-line'}`}>
                  {b}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {done && (
        <div className={`arcade-sm p-3 font-mono text-sm ${ok ? 'bg-mint' : 'bg-rose'}`} role="status">
          {bits.join('')} = 0x{byte!.toString(16).padStart(2, '0')} = "{String.fromCharCode(byte!)}"
        </div>
      )}
      <button className="btn btn-primary" disabled={!ok} onClick={onPass}>
        {t('ch.check')}
      </button>
    </div>
  );
}

export default function TaskView({ task, onPass }: { task: Task; onPass: () => void }) {
  switch (task.kind) {
    case 'quiz':
      return <QuizTask task={task} onPass={onPass} />;
    case 'compute':
      return <ComputeTask task={task} onPass={onPass} />;
    case 'order':
      return <OrderTask task={task} onPass={onPass} />;
    case 'match':
      return <MatchTask task={task} onPass={onPass} />;
    case 'inspect':
      return <InspectTask task={task} onPass={onPass} />;
    case 'code':
      return <CodeTask task={task} onPass={onPass} />;
    case 'sim':
      return <SimTask task={task} onPass={onPass} />;
    case 'flag':
      return <FlagTask task={task} onPass={onPass} />;
    case 'caesar':
      return <CaesarTask task={task} onPass={onPass} />;
    case 'freq':
      return <FreqTask task={task} onPass={onPass} />;
    case 'mosca':
      return <MoscaTask task={task} onPass={onPass} />;
    case 'period':
      return <PeriodTask task={task} onPass={onPass} />;
    case 'cvp':
      return <CvpTask task={task} onPass={onPass} />;
    case 'lwe':
      return <LweTask task={task} onPass={onPass} />;
  }
}
