export type KemId = 'ML-KEM-512' | 'ML-KEM-768' | 'ML-KEM-1024';
export type SigId = 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87' | 'SLH-DSA-SHA2-128f' | 'SLH-DSA-SHA2-128s' | 'Falcon-512' | 'Ed25519' | 'ECDSA P-256';

export interface BenchRow {
  alg: string;
  rounds: number;
  keygen: number;
  op: number;
  check: number;
  pk: number;
  sk: number;
  out: number;
}

type Pending = { res: (v: unknown) => void; rej: (e: Error) => void; onProgress?: (p: never) => void };
let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./crypto.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<{ id: number; ok?: boolean; result?: unknown; error?: string; progress?: unknown }>) => {
    const p = pending.get(e.data.id);
    if (!p) return;
    if ('progress' in e.data) return p.onProgress?.(e.data.progress as never);
    pending.delete(e.data.id);
    if (e.data.ok) p.res(e.data.result);
    else p.rej(new Error(e.data.error));
  };
  return worker;
}

/** run one crypto op in the shared sandbox worker */
export function call<T>(op: string, args: unknown, onProgress?: (p: never) => void): Promise<T> {
  const id = ++seq;
  return new Promise<T>((res, rej) => {
    pending.set(id, { res: res as (v: unknown) => void, rej, onProgress });
    getWorker().postMessage({ id, op, args });
  });
}
