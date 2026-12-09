import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { Out, enc, hex, type Bytes } from './kit';

export default function HashLab() {
  const { t } = useI18n();
  const [a, setA] = useState('post-quantum');
  const [b, setB] = useState('post-quantun');
  const [algo, setAlgo] = useState<'SHA-256' | 'SHA3-256' | 'SHAKE256'>('SHA-256');
  const [res, setRes] = useState<{ da?: Bytes; db?: Bytes }>({});
  useEffect(() => {
    let live = true;
    (async () => {
      const [{ sha256 }, { sha3_256, shake256 }] = await Promise.all([import('@noble/hashes/sha2.js'), import('@noble/hashes/sha3.js')]);
      const f = (x: string) => (algo === 'SHA-256' ? sha256(enc.encode(x)) : algo === 'SHA3-256' ? sha3_256(enc.encode(x)) : shake256(enc.encode(x), { dkLen: 32 }));
      if (live) setRes({ da: f(a), db: f(b) });
    })();
    return () => {
      live = false;
    };
  }, [a, b, algo]);
  const diff = useMemo(() => {
    if (!res.da || !res.db) return 0;
    let n = 0;
    for (let i = 0; i < res.da.length; i++) {
      let x = res.da[i] ^ res.db[i];
      while (x) {
        n += x & 1;
        x >>= 1;
      }
    }
    return n;
  }, [res]);
  const bits = (d?: Bytes) => (d ? Array.from(d).flatMap((x) => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1)) : []);
  const ba = bits(res.da);
  const bb = bits(res.db);
  return (
    <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
        {(['SHA-256', 'SHA3-256', 'SHAKE256'] as const).map((o) => (
          <button key={o} onClick={() => setAlgo(o)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${algo === o ? 'border-ink bg-mint' : 'border-line'}`}>
            {o}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          [a, setA, res.da, ba] as const,
          [b, setB, res.db, bb] as const,
        ].map(([v, set, d, bitsArr], k) => (
          <div key={k} className="space-y-2">
            <input value={v} onChange={(e) => set(e.target.value)} className="arcade-sm block w-full px-3 py-2 text-sm" />
            <Out label={`${algo} digest`} value={hex(d, 32)} bytes={d?.length} />
            <div className="grid grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px]">
              {bitsArr.map((bit, i) => (
                <div key={i} className={`aspect-square rounded-[2px] border border-ink/40 ${k === 1 && ba[i] !== bit ? 'bg-[#d64545]' : bit ? 'bg-ink' : 'bg-card'}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="chip bg-lemon">
        {t('sb.hash.differ', { n: diff, p: Math.round((diff / 256) * 100) })}
      </div>
    </div>
  );
}

