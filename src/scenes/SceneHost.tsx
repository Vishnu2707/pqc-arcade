import { useEffect, useRef } from 'react';
import type { SceneProps, SceneType } from '../content/types';
import { H, W } from './kit';
import { CaesarScene, FrequencyScene, HashScene, KeyspaceScene, MessagingScene, MoscaScene } from './scenesA';
import { LatticeScene, LweScene, PaintScene, PeriodScene, QubitScene, StructureScene } from './scenesB';
import { InventoryScene, KemScene, RejectionScene, SizesScene, TimelineScene, TimingScene, TlsScene, TreeScene } from './scenesC';

const MAP: Partial<Record<SceneType, (p: { s: SceneProps }) => React.JSX.Element>> = {
  messaging: MessagingScene,
  caesar: CaesarScene,
  frequency: FrequencyScene,
  keyspace: KeyspaceScene,
  hash: HashScene,
  mosca: MoscaScene,
  paint: PaintScene,
  period: PeriodScene,
  qubit: QubitScene,
  lattice: LatticeScene,
  lwe: LweScene,
  structure: StructureScene,
  kem: KemScene,
  sizes: SizesScene,
  tree: TreeScene,
  tls: TlsScene,
  timeline: TimelineScene,
  rejection: RejectionScene,
  inventory: InventoryScene,
  timing: TimingScene,
};

export default function SceneHost({ type, s, paused, label }: { type: SceneType; s: SceneProps; paused?: boolean; label?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (paused) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [paused]);
  const Comp = MAP[type] ?? MAP.lattice!;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="h-full w-full select-none" role="img" aria-label={label ?? `${type} illustration`}>
      <Comp s={s} />
    </svg>
  );
}
