import { useState } from 'react';
import { Gauge, Loader2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { call, type BenchRow } from './algos';
import { Bars, Range, fmtMs } from './kit';

const KEMS = ['X25519', 'ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024'];
const SIGS = ['Ed25519', 'ECDSA P-256', 'ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87', 'Falcon-512', 'SLH-DSA-SHA2-128f', 'SLH-DSA-SHA2-128s'];
const tint = (a: string) => (a.startsWith('ML-KEM') || a.startsWith('ML-DSA') ? 'bg-mint' : a.startsWith('SLH') ? 'bg-peach' : a.startsWith('Falcon') ? 'bg-lilac' : 'bg-sky');

export default function BenchLab() {
  const { t } = useI18n();
  const [sel, setSel] = useState<string[]>(['X25519', 'ML-KEM-768', 'Ed25519', 'ML-DSA-65', 'Falcon-512', 'SLH-DSA-SHA2-128f']);
  const [n, setN] = useState(10);
  const [rows, setRows] = useState<BenchRow[]>([]);
  const [prog, setProg] = useState<{ done: number; of: number } | null>(null);

  const run = async () => {
    const algs = [...KEMS, ...SIGS].filter((a) => sel.includes(a));
    setRows([]);
    setProg({ done: 0, of: algs.length });
    const r = await call<BenchRow[]>('bench', { algs, n }, (p: { done: number; of: number; rows: BenchRow[] }) => {
      setProg({ done: p.done, of: p.of });
      setRows(p.rows);
    });
    setRows(r);
    setProg(null);
  };
  const toggle = (a: string) => setSel((s) => (s.includes(a) ? s.filter((x) => x !== a) : [...s, a]));
  const kemRows = rows.filter((r) => KEMS.includes(r.alg));
  const sigRows = rows.filter((r) => SIGS.includes(r.alg));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ['KEM / key exchange', KEMS],
          [t('sb.bench.sigs'), SIGS],
        ].map(([title, list]) => (
          <fieldset key={title as string} className="arcade-sm p-3">
            <legend className="px-1 text-xs font-bold">{title as string}</legend>
            <div className="flex flex-wrap gap-1.5">
              {(list as string[]).map((a) => (
                <label key={a} className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-2 px-2 py-1 text-[12px] font-bold ${sel.includes(a) ? 'border-ink bg-lemon' : 'border-line'}`}>
                  <input type="checkbox" checked={sel.includes(a)} onChange={() => toggle(a)} className="sr-only" />
                  {a}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <Range label={t('sb.bench.rounds')} value={n} min={1} max={50} onChange={setN} />
        <button className="btn btn-primary text-xs" onClick={run} disabled={!!prog || !sel.length}>
          {prog ? <Loader2 size={14} className="animate-spin" /> : <Gauge size={14} />} {prog ? `${prog.done} / ${prog.of}` : t('sb.bench.run')}
        </button>
      </div>
      {sel.some((a) => a.startsWith('SLH')) && <p className="text-[12px] text-ink-soft">{t('sb.bench.slhNote')}</p>}

      {kemRows.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display font-bold">KEM / key exchange</h3>
          <div className="grid gap-4 lg:grid-cols-3">
            {(
              [
                ['KeyGen', 'keygen'],
                ['Encaps', 'op'],
                ['Decaps', 'check'],
              ] as const
            ).map(([label, k]) => (
              <div key={k}>
                <div className="mb-1 text-xs font-bold">{label}</div>
                <Bars log rows={kemRows.map((r) => ({ label: r.alg, value: r[k], tint: tint(r.alg) }))} unit={fmtMs} />
              </div>
            ))}
          </div>
        </section>
      )}
      {sigRows.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display font-bold">{t('sb.bench.sigs')}</h3>
          <div className="grid gap-4 lg:grid-cols-3">
            {(
              [
                ['KeyGen', 'keygen'],
                ['Sign', 'op'],
                ['Verify', 'check'],
              ] as const
            ).map(([label, k]) => (
              <div key={k}>
                <div className="mb-1 text-xs font-bold">{label}</div>
                <Bars log rows={sigRows.map((r) => ({ label: r.alg, value: r[k], tint: tint(r.alg) }))} unit={fmtMs} />
              </div>
            ))}
          </div>
        </section>
      )}
      {rows.length > 0 && (
        <div className="arcade-sm overflow-x-auto">
          <table className="w-full text-[12px]">
            <caption className="sr-only">{t('sb.bench.table')}</caption>
            <thead>
              <tr className="border-b-2 border-ink bg-paper-2 text-left">
                <th className="px-3 py-1.5">{t('sb.algorithm')}</th>
                <th className="px-3 py-1.5 text-right">{t('sb.bench.rounds')}</th>
                <th className="px-3 py-1.5 text-right">public key</th>
                <th className="px-3 py-1.5 text-right">secret key</th>
                <th className="px-3 py-1.5 text-right">ct / sig</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {rows.map((r) => (
                <tr key={r.alg} className="border-b border-line last:border-0">
                  <td className="px-3 py-1 font-sans font-bold">{r.alg}</td>
                  <td className="px-3 py-1 text-right">{r.rounds}</td>
                  <td className="px-3 py-1 text-right">{r.pk.toLocaleString()} B</td>
                  <td className="px-3 py-1 text-right">{r.sk.toLocaleString()} B</td>
                  <td className="px-3 py-1 text-right">{r.out.toLocaleString()} B</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[11px] text-ink-soft">{t('sb.bench.caveat')}</p>
    </div>
  );
}
