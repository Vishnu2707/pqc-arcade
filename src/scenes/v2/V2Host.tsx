import { lazy, Suspense } from 'react';
import type { SceneProps, SceneType } from '../../content/types';

const net = () => import('./scenesNet');
const math = () => import('./scenesMath');
const ops = () => import('./scenesOps');
const world = () => import('./scenesWorld');

const MAP = {
  'v2-everyday': lazy(() => world().then((m) => ({ default: m.EverydayScene }))),
  'v2-keys': lazy(() => world().then((m) => ({ default: m.KeysScene }))),
  'v2-tls': lazy(() => net().then((m) => ({ default: m.TlsPathScene }))),
  'v2-hndl': lazy(() => net().then((m) => ({ default: m.HndlScene }))),
  'v2-sdwan': lazy(() => net().then((m) => ({ default: m.SdwanScene }))),
  'v2-hsm': lazy(() => net().then((m) => ({ default: m.HsmScene }))),
  'v2-iot': lazy(() => net().then((m) => ({ default: m.IotFleetScene }))),
  'v2-pki': lazy(() => net().then((m) => ({ default: m.PkiChainScene }))),
  'v2-messaging': lazy(() => net().then((m) => ({ default: m.MessagingRatchetScene }))),
  'v2-lattice': lazy(() => math().then((m) => ({ default: m.LatticeExplorerScene }))),
  'v2-lwe': lazy(() => math().then((m) => ({ default: m.LweCloudScene }))),
  'v2-quantum': lazy(() => math().then((m) => ({ default: m.ShorGroverScene }))),
  'v2-timing': lazy(() => ops().then((m) => ({ default: m.TimingScene }))),
  'v2-cbom': lazy(() => ops().then((m) => ({ default: m.CbomScene }))),
  'v2-qkd': lazy(() => ops().then((m) => ({ default: m.QkdScene }))),
  'v2-crqc': lazy(() => ops().then((m) => ({ default: m.CrqcScene }))),
} as const;

export type V2Type = keyof typeof MAP;
export const isV2 = (t: SceneType): t is V2Type => t in MAP;

export default function V2Host({ type, s, paused, label }: { type: V2Type; s: SceneProps; paused?: boolean; label: string }) {
  const Comp = MAP[type];
  return (
    <Suspense fallback={<div className="scene-dots h-full w-full" />}>
      <Comp s={s} paused={paused} label={label} />
    </Suspense>
  );
}
