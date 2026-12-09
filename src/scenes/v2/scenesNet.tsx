import { useMemo, useState } from 'react';
import type { SceneProps } from '../../content/types';
import { KEM_BY_ID, SIGS, SIG_BY_ID, authBytes } from '../../content/sizes';
import { SceneShell, Segmented, Slider, Toggle, beatP, useTimeline, type Beat } from './engine';
import { Bar, Device, Packet, Tag, Wire, along, curve, type PacketSpec, type Pt } from './net';
import { useDrag } from './drag';

export interface V2Props {
  s: SceneProps;
  paused?: boolean;
  label: string;
}

type Mode = 'classical' | 'hybrid' | 'pq';
const MODE_OPTS: { v: Mode; label: string }[] = [
  { v: 'classical', label: 'Classical' },
  { v: 'hybrid', label: 'Hybrid' },
  { v: 'pq', label: 'PQ-only' },
];
const shareFor = (m: Mode) => (m === 'classical' ? KEM_BY_ID.get('x25519')! : m === 'hybrid' ? KEM_BY_ID.get('x25519mlkem768')! : KEM_BY_ID.get('mlkem768')!);
const groupName = (m: Mode) => (m === 'classical' ? 'x25519' : m === 'hybrid' ? 'X25519MLKEM768' : 'MLKEM768');

/* ================= TLS 1.3 across a real path ================= */

export function TlsPathScene({ s, paused, label }: V2Props) {
  const [mode, setMode] = useState<Mode>(s.mode ?? 'hybrid');
  const [mtu, setMtu] = useState<number>(s.mtu ?? 1500);
  const [tap, setTap] = useState<boolean>(!!s.tap);
  const [pqCerts, setPqCerts] = useState<boolean>(!!s.pqCerts);
  const quic = s.transport === 'quic';
  const { pos, start, key } = useDrag({ phone: { x: 80, y: 250 }, wifi: { x: 235, y: 170 }, isp: { x: 400, y: 250 }, cdn: { x: 590, y: 170 }, bank: { x: 800, y: 250 } });
  const share = shareFor(mode);
  const leaf = pqCerts ? SIG_BY_ID.get('mldsa44')! : SIG_BY_ID.get('ecdsa')!;
  const auth = authBytes(leaf);
  // ClientHello without the key share is a few hundred bytes; 300 is a fair middle
  const chBase = 300;
  const ch = chBase + share.pk + 4;
  const sh = 90 + share.ct + 4;
  const flight = auth.total + 120;
  // QUIC pads the client's first datagrams to at least 1200 bytes (RFC 9000)
  const pmtu = quic ? Math.max(1200, Math.min(mtu, 1452)) : mtu - 40;

  const beats: Beat[] = [
    { label: 'ClientHello with key share' },
    { label: 'ServerHello with key share' },
    { label: 'Certificates and CertificateVerify' },
    { label: 'Client Finished, keys ready' },
    { label: 'CDN to bank: second TLS hop' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const hop = (a: Pt, b: Pt) => curve(a, b, 0.12);
  const wires = [hop(pos.phone, pos.wifi), hop(pos.wifi, pos.isp), hop(pos.isp, pos.cdn), hop(pos.cdn, pos.bank)];

  // a packet travels the three hops from phone to CDN in one beat
  const ride = (p: number, forward: boolean, spec: PacketSpec, ws = wires.slice(0, 3)) => {
    if (p <= 0 || p >= 1) return null;
    const seg = Math.min(ws.length - 1, Math.floor(p * ws.length));
    const local = p * ws.length - seg;
    const w = forward ? ws[seg] : ws[ws.length - 1 - seg];
    const cv = forward ? w : { a: w.b, b: w.a, c: w.c };
    return <Packet cv={cv} p={Math.min(0.99, Math.max(0.01, local))} spec={spec} mtu={pmtu} copy={false} />;
  };

  const chSpec: PacketSpec = {
    label: quic ? 'Initial: ClientHello' : 'ClientHello',
    bytes: ch,
    tint: 'sky',
    inspect: {
      title: quic ? 'QUIC Initial carrying ClientHello' : 'ClientHello',
      fields: [
        { k: 'base fields', v: 'random, ciphers, SNI, ALPN…', bytes: chBase },
        { k: 'supported_groups', v: groupName(mode) },
        { k: 'key_share', v: mode === 'hybrid' ? 'ML-KEM-768 ek ‖ X25519' : mode === 'pq' ? 'ML-KEM-768 ek' : 'X25519 public', bytes: share.pk + 4 },
      ],
      note: `${Math.ceil(ch / pmtu)} packet(s) at a ${pmtu}-byte payload. Base size is an estimate; real ClientHellos vary.`,
    },
  };
  const shSpec: PacketSpec = {
    label: 'ServerHello',
    bytes: sh,
    tint: 'mint',
    inspect: {
      title: 'ServerHello',
      fields: [
        { k: 'base fields', v: 'random, cipher', bytes: 90 },
        { k: 'key_share', v: mode === 'hybrid' ? 'ML-KEM-768 ct ‖ X25519' : mode === 'pq' ? 'ML-KEM-768 ct' : 'X25519 public', bytes: share.ct + 4 },
      ],
      note: 'From here on everything is encrypted under handshake keys.',
    },
  };
  const certSpec: PacketSpec = {
    label: 'Certificate…Finished',
    bytes: flight,
    tint: 'lilac',
    inspect: {
      title: `Server auth flight (${leaf.name})`,
      fields: [
        { k: 'leaf cert', v: `${leaf.name} key + CA sig`, bytes: auth.leafCert },
        { k: 'intermediate', v: `${leaf.name} key + root sig`, bytes: auth.interCert },
        { k: '2 × SCT', v: 'CT log signatures', bytes: auth.scts },
        { k: 'CertificateVerify', v: `${leaf.name} signature`, bytes: auth.certVerify },
        { k: 'EE + Finished', v: 'extensions, MAC', bytes: 120 },
      ],
      note: 'Model: 400 B of names and extensions per certificate plus keys and signatures.',
    },
  };

  const p = (i: number) => beatP(tl, i);
  const recorded = tap ? Math.min(3, Math.floor(tl.t)) : 0;

  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented label="Key exchange" value={mode} options={MODE_OPTS} onChange={setMode} />
          <Toggle on={pqCerts} onClick={() => setPqCerts((v) => !v)} title="Use ML-DSA-44 certificates">
            PQ certs
          </Toggle>
          <Toggle on={tap} onClick={() => setTap((v) => !v)} title="Put a tap on the ISP link">
            Attacker
          </Toggle>
          <Slider label="MTU" value={mtu} min={1280} max={1500} step={20} onChange={setMtu} />
        </>
      }
    >
      {wires.map((w, i) => (
        <Wire key={i} cv={w} active={i < 3 ? tl.t < 4 : tl.t >= 4} dashed={i === 3} />
      ))}
      <Device kind="phone" {...pos.phone} label="Phone" tint="sky" onPointerDown={start('phone')} onKeyDown={key('phone')} focusable />
      <Device kind="wifi" {...pos.wifi} label="Wi-Fi" onPointerDown={start('wifi')} onKeyDown={key('wifi')} focusable />
      <Device kind="isp" {...pos.isp} label="ISP edge" alert={tap} onPointerDown={start('isp')} onKeyDown={key('isp')} focusable />
      <Device kind="cdn" {...pos.cdn} label="CDN edge" sub="TLS ends here" tint="lilac" onPointerDown={start('cdn')} onKeyDown={key('cdn')} focusable />
      <Device kind="server" {...pos.bank} label="Bank origin" tint="mint" onPointerDown={start('bank')} onKeyDown={key('bank')} focusable />
      {tap && (
        <g>
          <Device kind="tap" x={pos.isp.x} y={pos.isp.y + 120} label="Recorder" sub={`${recorded} flight(s) stored`} tint="rose" />
          <line x1={pos.isp.x} y1={pos.isp.y + 30} x2={pos.isp.x} y2={pos.isp.y + 92} stroke="var(--rose-ink)" strokeWidth={2} strokeDasharray="4 4" />
        </g>
      )}
      {ride(p(0), true, chSpec)}
      {ride(p(1), false, shSpec)}
      {ride(p(2), false, certSpec)}
      {ride(p(3), true, { label: 'Finished', bytes: 52, tint: 'card' })}
      {tl.t >= 4 && <Packet cv={wires[3]} p={Math.min(0.99, Math.max(0.01, p(4)))} spec={{ label: 'origin TLS', bytes: ch, tint: 'sky' }} mtu={pmtu} />}

      {/* flight budget */}
      <g transform="translate(40 400)">
        <text fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          Bytes per flight ({groupName(mode)}{pqCerts ? ', ML-DSA-44 certs' : ', ECDSA certs'})
        </text>
        {[
          ['Client → ClientHello', ch, 'sky'],
          ['Server → ServerHello', sh, 'mint'],
          ['Server → auth flight', flight, 'lilac'],
        ].map(([n, v, c], i) => (
          <g key={String(n)} transform={`translate(0 ${12 + i * 20})`}>
            <text y={11} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
              {n}
            </text>
            <Bar x={190} y={0} w={420} value={Number(v)} max={18000} tint={c as 'sky'} label={`${Number(v).toLocaleString()} B · ${Math.ceil(Number(v) / pmtu)} pkt`} />
          </g>
        ))}
      </g>
      {tl.t >= 3 && tl.t < 4 && <Tag x={pos.phone.x + 40} y={pos.phone.y - 60} tone="good">keys derived</Tag>}
    </SceneShell>
  );
}

/* ================= Harvest now, decrypt later ================= */

export function HndlScene({ s, paused, label }: V2Props) {
  const [attacker, setAttacker] = useState<boolean>(s.attacker ?? true);
  const [lane, setLane] = useState<'both' | 'classical' | 'hybrid'>(s.lane ?? 'both');
  const beats: Beat[] = [
    { label: 'Two sessions cross the ISP' },
    { label: 'The tap copies every packet' },
    { label: 'Years pass, the archive waits' },
    { label: 'A quantum computer replays the archive' },
    { label: 'Result: classical opens, hybrid holds' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const A = { x: 90, y: 140 };
  const B = { x: 810, y: 140 };
  const A2 = { x: 90, y: 300 };
  const B2 = { x: 810, y: 300 };
  const isp = { x: 450, y: 220 };
  const cvA = curve(A, B, 0.06);
  const cvB = curve(A2, B2, -0.06);
  const p = (i: number) => beatP(tl, i);
  const showA = lane !== 'hybrid';
  const showB = lane !== 'classical';
  const loop = (k: number) => (p(0) + k * 0.33) % 1;
  const after = tl.t >= 3;
  const res = tl.t >= 4;
  const years = Math.round(p(2) * 10);
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Toggle on={attacker} onClick={() => setAttacker((v) => !v)}>
            Attacker
          </Toggle>
          <Segmented
            label="Sessions"
            value={lane}
            onChange={setLane}
            options={[
              { v: 'both', label: 'Both' },
              { v: 'classical', label: 'Classical' },
              { v: 'hybrid', label: 'Hybrid' },
            ]}
          />
        </>
      }
    >
      {showA && (
        <g>
          <Wire cv={cvA} label="session A · X25519 only" />
          <Device kind="laptop" {...A} label="Clinic" tint="peach" />
          <Device kind="server" {...B} label="Records API" />
          {tl.t < 2 && [0, 1, 2].map((k) => <Packet key={k} cv={cvA} p={loop(k)} spec={{ label: 'TLS rec', bytes: 1400, tint: 'peach' }} />)}
        </g>
      )}
      {showB && (
        <g>
          <Wire cv={cvB} label="session B · X25519MLKEM768" />
          <Device kind="laptop" {...A2} label="Clinic" tint="mint" />
          <Device kind="server" {...B2} label="Records API" />
          {tl.t < 2 && [0, 1, 2].map((k) => <Packet key={k} cv={cvB} p={loop(k)} spec={{ label: 'TLS rec', bytes: 1400, tint: 'mint' }} />)}
        </g>
      )}
      {attacker && (
        <g>
          <Device kind="tap" {...isp} label="ISP tap" tint="rose" alert />
          {tl.t >= 1 && (
            <g transform="translate(450 330)">
              <rect x={-90} y={0} width={180} height={64} rx={10} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
              <text x={0} y={22} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
                archive
              </text>
              <text x={0} y={42} textAnchor="middle" fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                {Math.round(Math.min(1, p(1)) * 48) + (tl.t >= 2 ? 0 : 0)} GB of ciphertext
              </text>
              {tl.t >= 2 && (
                <text x={0} y={58} textAnchor="middle" fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                  stored for {years}+ years
                </text>
              )}
            </g>
          )}
          {after && <Device kind="quantum" x={450} y={460} label="future quantum computer" tint="lilac" />}
        </g>
      )}
      {res && attacker && showA && <Tag x={450} y={95} tone="bad">A: Shor recovers X25519 key, plaintext exposed</Tag>}
      {res && attacker && showB && <Tag x={450} y={262} tone="good">B: ML-KEM share holds, no session key</Tag>}
      {!attacker && tl.t >= 1 && <Tag x={450} y={220} tone="good">no tap: nothing recorded</Tag>}
    </SceneShell>
  );
}

/* ================= SD-WAN with hybrid IKEv2 ================= */

export function SdwanScene({ s, paused, label }: V2Props) {
  const [level, setLevel] = useState<'512' | '768' | '1024'>(s.level ?? '768');
  const [inInit, setInInit] = useState<boolean>(!!s.inInit);
  const [mtu, setMtu] = useState<number>(s.mtu ?? 1500);
  const kem = KEM_BY_ID.get(`mlkem${level}`)!;
  const { pos, start, key } = useDrag({ hub: { x: 470, y: 260 }, orch: { x: 470, y: 70 }, b1: { x: 130, y: 120 }, b2: { x: 110, y: 380 }, b3: { x: 810, y: 330 } });
  const beats: Beat[] = [
    { label: 'IKE_SA_INIT: classical KE' },
    { label: inInit ? 'ML-KEM stuffed into IKE_SA_INIT' : 'IKE_INTERMEDIATE: ADDKE1 = ML-KEM' },
    { label: 'IKE_AUTH: identities and signatures' },
    { label: 'Orchestrator pushes rotation policy' },
    { label: 'Rekey: fresh X25519 + ML-KEM' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const p = (i: number) => beatP(tl, i);
  const branches = ['b1', 'b2', 'b3'] as const;
  const cvs = branches.map((b) => curve(pos[b], pos.hub, 0.1));
  const orchCvs = branches.map((b) => curve(pos.orch, pos[b], -0.15));
  // IKE_SA_INIT cannot use IKE fragmentation (RFC 7383), so a big KEM there risks IP fragmentation
  const initBytes = 300 + 36 + (inInit ? kem.pk : 0);
  const initFrag = initBytes > mtu - 28;
  const spec = (i: number): PacketSpec | null => {
    if (i === 0) return { label: 'IKE_SA_INIT', bytes: initBytes, tone: initFrag ? 'bad' : undefined, tint: 'sky', inspect: { title: 'IKE_SA_INIT', tone: initFrag ? 'bad' : undefined, fields: [{ k: 'SA, Nonce, N', v: 'proposals incl. ADDKE', bytes: 300 }, { k: 'KE', v: 'group 31 (X25519)', bytes: 36 }, ...(inInit ? [{ k: 'KE (ML-KEM)', v: `ML-KEM-${level} ek`, bytes: kem.pk }] : [])], note: initFrag ? 'Larger than the path MTU. IKE_SA_INIT cannot use IKE fragmentation, so IP fragments get dropped by some middleboxes.' : 'Fits one datagram.' } };
    if (i === 1) return inInit ? null : { label: 'IKE_INTERMEDIATE', bytes: kem.pk + 60, tint: 'lilac', inspect: { title: 'IKE_INTERMEDIATE (RFC 9370)', fields: [{ k: 'ADDKE1', v: `ML-KEM-${level} ek`, bytes: kem.pk }, { k: 'header, SK', v: 'encrypted under first keys', bytes: 60 }], note: 'Runs after IKE_SA_INIT, is encrypted, and can use IKE fragmentation (RFC 7383).' } };
    if (i === 2) return { label: 'IKE_AUTH', bytes: 1800, tint: 'mint' };
    if (i === 4) return { label: 'CREATE_CHILD_SA', bytes: kem.ct + 120, tint: 'lemon' };
    return null;
  };
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="ML-KEM level"
            value={level}
            onChange={setLevel}
            options={[
              { v: '512', label: '512' },
              { v: '768', label: '768' },
              { v: '1024', label: '1024' },
            ]}
          />
          <Toggle on={inInit} onClick={() => setInInit((v) => !v)} title="Put ML-KEM straight into IKE_SA_INIT">
            KEM in INIT
          </Toggle>
          <Slider label="MTU" value={mtu} min={1280} max={1500} step={20} onChange={setMtu} />
        </>
      }
    >
      {cvs.map((cv, i) => (
        <Wire key={i} cv={cv} label={i === 0 ? 'IPsec tunnel' : undefined} tone={tl.t >= 3 ? 'good' : undefined} />
      ))}
      {orchCvs.map((cv, i) => (
        <Wire key={i} cv={cv} dashed active={tl.t >= 3 && tl.t < 4} />
      ))}
      <Device kind="cloud" {...pos.orch} label="Orchestrator" tint="lemon" onPointerDown={start('orch')} onKeyDown={key('orch')} focusable />
      <Device kind="sdwan" {...pos.hub} label="Hub gateway" tint="lilac" onPointerDown={start('hub')} onKeyDown={key('hub')} focusable />
      {branches.map((b, i) => (
        <Device key={b} kind="sdwan" {...pos[b]} label={`Branch ${i + 1}`} tint="sky" onPointerDown={start(b)} onKeyDown={key(b)} focusable />
      ))}
      {[0, 1, 2, 4].map((i) => {
        const sp = spec(i);
        if (!sp) return null;
        return cvs.map((cv, k) => <Packet key={`${i}-${k}`} cv={i % 2 ? { a: cv.b, b: cv.a, c: cv.c } : cv} p={p(i)} spec={k === 0 ? sp : { ...sp, inspect: undefined }} mtu={mtu - 28} />);
      })}
      {tl.t >= 3 &&
        tl.t < 4 &&
        orchCvs.map((cv, k) => <Packet key={k} cv={cv} p={p(3)} spec={{ label: 'policy: rekey 1h', bytes: 400, tint: 'lemon' }} />)}
      <Tag x={470} y={470} tone={initFrag ? 'bad' : 'good'}>
        {`IKE_SA_INIT ${initBytes} B ${initFrag ? '> MTU, fragments' : 'fits'} · ADDKE ML-KEM-${level} ${kem.pk} B`}
      </Tag>
    </SceneShell>
  );
}

/* ================= 5G router with HSM and QRNG ================= */

export function HsmScene({ s, paused, label }: V2Props) {
  const [tamper, setTamper] = useState<boolean>(!!s.tamper);
  const [probe, setProbe] = useState<boolean>(!!s.probe);
  const [alg, setAlg] = useState<string>(s.alg ?? 'mldsa65');
  const sig = SIG_BY_ID.get(alg)!;
  const beats: Beat[] = [
    { label: 'QRNG feeds entropy to the HSM' },
    { label: 'Keys are made inside the HSM' },
    { label: 'Signed firmware image arrives' },
    { label: 'HSM verifies the signature' },
    { label: tamper ? 'Bad signature: image rejected' : 'Good signature: image installed' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const p = (i: number) => beatP(tl, i);
  const q = { x: 200, y: 300 };
  const h = { x: 420, y: 300 };
  const cpu = { x: 640, y: 300 };
  const vendor = { x: 820, y: 90 };
  const cvQ = curve(q, h, 0);
  const cvV = curve(vendor, cpu, 0.15);
  const cvC = curve(cpu, h, 0);
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="Signature"
            value={alg}
            onChange={setAlg}
            options={[
              { v: 'mldsa65', label: 'ML-DSA-65' },
              { v: 'slh128s', label: 'SLH-DSA-128s' },
              { v: 'falcon512', label: 'Falcon-512' },
            ]}
          />
          <Toggle on={tamper} onClick={() => setTamper((v) => !v)}>
            Tamper image
          </Toggle>
          <Toggle on={probe} onClick={() => setProbe((v) => !v)}>
            Try to export key
          </Toggle>
        </>
      }
    >
      <rect x={110} y={190} width={620} height={220} rx={18} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="10 6" />
      <text x={125} y={212} fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
        5G router enclosure
      </text>
      <Wire cv={cvQ} label="entropy" />
      <Wire cv={cvC} label="verify requests" />
      <Wire cv={cvV} dashed label="OTA update" />
      <Device kind="qrng" {...q} label="QRNG" sub="raw entropy" tint="lemon" />
      <Device kind="hsm" {...h} label="HSM" sub="keys stay inside" tint="lilac" alert={probe} />
      <Device kind="router5g" {...cpu} label="Main CPU" tint="sky" />
      <Device kind="server" {...vendor} label="Vendor signer" tint="mint" />
      <Packet cv={cvQ} p={p(0)} spec={{ label: 'entropy', bytes: 64, tint: 'lemon', inspect: { title: 'Entropy input', fields: [{ k: 'source', v: 'QRNG samples' }, { k: 'conditioned', v: 'hash-based conditioner' }, { k: 'seeds', v: 'DRBG inside HSM', bytes: 64 }], note: 'The DRBG design and health tests matter as much as the physical source.' } }} />
      {tl.t >= 1 && (
        <g transform="translate(420 160)">
          <Tag x={0} y={0}>{`sk never leaves · pk ${sig.pk.toLocaleString()} B out`}</Tag>
        </g>
      )}
      <Packet
        cv={cvV}
        p={p(2)}
        spec={{
          label: tamper ? 'fw-2.1 (modified)' : 'fw-2.1',
          bytes: 8_000_000 + sig.sig,
          tone: tamper ? 'bad' : undefined,
          tint: 'mint',
          inspect: {
            title: 'Firmware bundle',
            tone: tamper ? 'bad' : undefined,
            fields: [
              { k: 'image', v: tamper ? 'bytes changed in transit' : 'as built', bytes: 8_000_000 },
              { k: 'signature', v: sig.name, bytes: sig.sig },
            ],
          },
        }}
      />
      <Packet cv={cvC} p={p(3)} spec={{ label: 'H(image) + sig', bytes: 64 + sig.sig, tint: 'sky' }} />
      {tl.t >= 4 && <Tag x={640} y={440} tone={tamper ? 'bad' : 'good'}>{tamper ? 'verify = false: keep old firmware' : 'verify = true: install and reboot'}</Tag>}
      {probe && <Tag x={420} y={440} tone="bad">export denied: key is non-extractable</Tag>}
    </SceneShell>
  );
}

/* ================= IoT fleet OTA ================= */

export function IotFleetScene({ s, paused, label }: V2Props) {
  const [alg, setAlg] = useState<string>(s.alg ?? 'mldsa44');
  const [ram, setRam] = useState<number>(s.ram ?? 16);
  const [kbps, setKbps] = useState<number>(s.kbps ?? 5);
  const sig = SIG_BY_ID.get(alg)!;
  const beats: Beat[] = [{ label: 'Sign the update once' }, { label: 'Broadcast to the fleet' }, { label: 'Each device verifies' }];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const signer = { x: 110, y: 250 };
  // devices have different buffers: a fixed fraction of the chosen RAM budget
  const fleet = useMemo(
    () => [
      { kind: 'sensor' as const, x: 520, y: 80, name: 'meter', ramK: ram * 0.5 },
      { kind: 'sensor' as const, x: 640, y: 160, name: 'valve', ramK: ram },
      { kind: 'car' as const, x: 760, y: 250, name: 'car ECU', ramK: ram * 8 },
      { kind: 'sensor' as const, x: 640, y: 350, name: 'tracker', ramK: ram * 0.25 },
      { kind: 'satellite' as const, x: 520, y: 420, name: 'smallsat', ramK: ram * 2 },
    ],
    [ram],
  );
  const need = (sig.sig + sig.pk) / 1024;
  const secs = (sig.sig * 8) / (kbps * 1000);
  const p = (i: number) => beatP(tl, i);
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <label className="flex items-center gap-1 rounded-md border-2 border-line bg-card px-2 py-0.5 font-bold">
            Signature
            <select value={alg} onChange={(e) => setAlg(e.target.value)} className="bg-transparent font-bold">
              {SIGS.filter((x) => x.id !== 'rsa2048').map((x) => (
                <option key={x.id} value={x.id} className="bg-card">
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <Slider label="RAM" value={ram} min={2} max={64} onChange={setRam} fmt={(v) => `${v} KB`} />
          <Slider label="Link" value={kbps} min={0.3} max={250} step={0.1} onChange={setKbps} fmt={(v) => `${v} kb/s`} />
        </>
      }
    >
      <Device kind="server" {...signer} label="OTA signer" sub={sig.name} tint="mint" />
      {fleet.map((d) => {
        const cv = curve(signer, d, 0.08);
        const ok = d.ramK >= need;
        const verified = tl.t >= 3;
        return (
          <g key={d.name}>
            <Wire cv={cv} dashed tone={verified ? (ok ? 'good' : 'bad') : undefined} />
            <Packet cv={cv} p={p(1)} spec={{ label: 'sig', bytes: sig.sig, tint: 'lemon' }} />
            <Device kind={d.kind} x={d.x} y={d.y} label={d.name} sub={`${Math.round(d.ramK * 10) / 10} KB free`} tint={verified ? (ok ? 'mint' : 'rose') : 'card'} alert={verified && !ok} />
          </g>
        );
      })}
      <g transform="translate(40 430)">
        <text fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {sig.name}: sig {sig.sig.toLocaleString()} B + pk {sig.pk.toLocaleString()} B
        </text>
        <text y={20} fontSize={12} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
          {`airtime for the signature alone ≈ ${secs < 1 ? secs.toFixed(2) : secs.toFixed(1)} s at ${kbps} kb/s`}
        </text>
        {tl.t >= 3 && (
          <text y={40} fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
            {`${fleet.filter((d) => d.ramK >= need).length}/${fleet.length} devices can hold sig + key in RAM`}
          </text>
        )}
      </g>
      {tl.t > 0 && tl.t < 1 && <Tag x={signer.x} y={signer.y - 70} tone="warn">signing…</Tag>}
      {(() => {
        const pt = along(curve(signer, fleet[2], 0.08), 0.5);
        return tl.t >= 1 && tl.t < 2 ? <Tag x={pt.x} y={pt.y - 30}>{`${sig.sig.toLocaleString()} B each`}</Tag> : null;
      })()}
    </SceneShell>
  );
}

/* ================= Certificate chain ================= */

export function PkiChainScene({ s, paused, label }: V2Props) {
  const [alg, setAlg] = useState<string>(s.alg ?? 'ecdsa');
  const [mtc, setMtc] = useState<boolean>(!!s.mtc);
  const sig = SIG_BY_ID.get(alg)!;
  const auth = authBytes(sig);
  const beats: Beat[] = [
    { label: 'Root signs the intermediate' },
    { label: 'Intermediate signs the leaf' },
    { label: 'Server sends the chain' },
    { label: 'Browser verifies every signature' },
    { label: mtc ? 'Merkle Tree Certificate path' : 'Bytes on the wire' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const p = (i: number) => beatP(tl, i);
  const root = { x: 140, y: 110 };
  const inter = { x: 140, y: 260 };
  const leaf = { x: 140, y: 410 };
  const srv = { x: 470, y: 330 };
  const browser = { x: 800, y: 330 };
  const cvR = curve(root, inter, 0.2);
  const cvI = curve(inter, leaf, 0.2);
  const cvS = curve(srv, browser, 0.1);
  // MTC: the leaf carries an inclusion proof (a few hashes) instead of a chain of signatures
  const mtcBytes = 400 + sig.pk + 32 * 20 + 16;
  const max = 30000;
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <label className="flex items-center gap-1 rounded-md border-2 border-line bg-card px-2 py-0.5 font-bold">
            Algorithm
            <select value={alg} onChange={(e) => setAlg(e.target.value)} className="bg-transparent font-bold">
              {['ecdsa', 'rsa2048', 'mldsa44', 'mldsa65', 'falcon512', 'slh128s'].map((id) => (
                <option key={id} value={id} className="bg-card">
                  {SIG_BY_ID.get(id)!.name}
                </option>
              ))}
            </select>
          </label>
          <Toggle on={mtc} onClick={() => setMtc((v) => !v)} title="Merkle Tree Certificates, an IETF draft">
            Merkle Tree Cert
          </Toggle>
        </>
      }
    >
      <Wire cv={cvR} label="signs" />
      <Wire cv={cvI} label="signs" />
      <Wire cv={cvS} />
      <Device kind="hsm" {...root} label="Root CA" sub="offline" tint="lemon" />
      <Device kind="server" {...inter} label="Intermediate" tint="lilac" />
      <Device kind="person" {...leaf} label="Leaf cert" sub="bank.example" tint="sky" />
      <Device kind="cdn" {...srv} label="TLS server" tint="mint" />
      <Device kind="laptop" {...browser} label="Browser" tint="sky" />
      <Packet cv={cvR} p={p(0)} spec={{ label: 'sig', bytes: sig.sig, tint: 'lemon' }} />
      <Packet cv={cvI} p={p(1)} spec={{ label: 'sig', bytes: sig.sig, tint: 'lilac' }} />
      <Packet
        cv={cvS}
        p={p(2)}
        mtu={1460}
        spec={
          mtc
            ? { label: 'MTC + proof', bytes: mtcBytes, tint: 'mint', inspect: { title: 'Merkle Tree Certificate (draft)', fields: [{ k: 'cert fields', v: 'names, key', bytes: 400 + sig.pk }, { k: 'inclusion proof', v: '~20 SHA-256 hashes', bytes: 640 }, { k: 'tree index', v: 'batch reference', bytes: 16 }], note: 'Model only. Needs a client that already trusts the recent tree heads; otherwise it falls back to a normal chain.' } }
            : {
                label: 'chain + CV',
                bytes: auth.total,
                tint: 'lilac',
                inspect: {
                  title: `Chain with ${sig.name}`,
                  fields: [
                    { k: 'leaf', v: 'key + sig', bytes: auth.leafCert },
                    { k: 'intermediate', v: 'key + sig', bytes: auth.interCert },
                    { k: 'SCTs', v: '2 log sigs', bytes: auth.scts },
                    { k: 'CertificateVerify', v: 'handshake sig', bytes: auth.certVerify },
                  ],
                },
              }
        }
      />
      {tl.t >= 4 && (
        <g transform="translate(330 70)">
          <text fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
            server auth bytes per handshake
          </text>
          {[
            ['ECDSA', authBytes(SIG_BY_ID.get('ecdsa')!).total],
            [sig.name, auth.total],
            ...(mtc ? [['MTC (model)', mtcBytes] as const] : []),
          ].map(([n, v], i) => (
            <g key={String(n) + i} transform={`translate(0 ${14 + i * 22})`}>
              <text y={11} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                {n}
              </text>
              <Bar x={130} y={0} w={300} value={Number(v)} max={max} tint={i === 2 ? 'mint' : i === 1 ? 'lilac' : 'sky'} label={`${Number(v).toLocaleString()} B`} />
            </g>
          ))}
        </g>
      )}
      {tl.t >= 3 && tl.t < 4 && <Tag x={800} y={250} tone="good">{`verify × ${mtc ? 1 : 4}`}</Tag>}
    </SceneShell>
  );
}

/* ================= Messaging ratchets ================= */

export function MessagingRatchetScene({ s, paused, label }: V2Props) {
  const [app, setApp] = useState<'signal' | 'pq3'>(s.app ?? 'signal');
  const [compromise, setCompromise] = useState<boolean>(!!s.compromise);
  const signal = app === 'signal';
  const beats: Beat[] = signal
    ? [
        { label: 'Bob uploads prekeys (X25519 + KEM)' },
        { label: 'Alice runs PQXDH from the bundle' },
        { label: 'First message' },
        { label: 'Double Ratchet steps (X25519)' },
        { label: 'SPQR sends ML-KEM-768 in chunks' },
        { label: 'Both ratchets mixed in a KDF' },
      ]
    : [
        { label: 'Device registers P-256 + Kyber-1024 keys' },
        { label: 'Sender sets up a session' },
        { label: 'First message' },
        { label: 'ECDH ratchet steps' },
        { label: 'PQ rekey with Kyber-768' },
        { label: 'Rekey at least every 7 days' },
      ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const p = (i: number) => beatP(tl, i);
  const alice = { x: 110, y: 300 };
  const bob = { x: 790, y: 300 };
  const srv = { x: 450, y: 110 };
  const cvBS = curve(bob, srv, 0.1);
  const cvSA = curve(srv, alice, 0.1);
  const cvAB = curve(alice, bob, 0.1);
  const cvBA = curve(bob, alice, 0.1);
  const healed = tl.t >= 5;
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="App"
            value={app}
            onChange={setApp}
            options={[
              { v: 'signal', label: 'Signal' },
              { v: 'pq3', label: 'iMessage PQ3' },
            ]}
          />
          <Toggle on={compromise} onClick={() => setCompromise((v) => !v)} title="Leak Alice's current state after message 1">
            Leak state
          </Toggle>
        </>
      }
    >
      <Wire cv={cvBS} dashed />
      <Wire cv={cvSA} dashed />
      <Wire cv={cvAB} />
      <Device kind="phone" {...alice} label="Alice" tint="mint" alert={compromise && tl.t >= 2 && !healed} />
      <Device kind="phone" {...bob} label="Bob" tint="sky" />
      <Device kind="cloud" {...srv} label="Server" sub="stores prekeys only" tint="lemon" />
      <Packet cv={cvBS} p={p(0)} spec={signal ? { label: 'prekey bundle', bytes: 32 * 3 + 1568, tint: 'lemon', inspect: { title: 'Prekey bundle', fields: [{ k: 'identity + signed prekey', v: 'X25519', bytes: 64 }, { k: 'one-time prekey', v: 'X25519', bytes: 32 }, { k: 'signed PQ prekey', v: 'KEM public key (Kyber-1024 size)', bytes: 1568 }], note: 'Sizes for the KEM key are illustrative; Signal first described PQXDH with CRYSTALS-Kyber in 2023.' } } : { label: 'keys', bytes: 65 + 1568, tint: 'lemon', inspect: { title: 'Registered keys', fields: [{ k: 'P-256', v: 'ECDH public', bytes: 65 }, { k: 'Kyber-1024', v: 'KEM public', bytes: 1568 }] } }} />
      <Packet cv={cvSA} p={p(1)} spec={{ label: 'bundle', bytes: 1700, tint: 'lemon' }} />
      <Packet cv={cvAB} p={p(2)} spec={{ label: 'msg 1 + KEM ct', bytes: 1568 + 120, tint: 'mint' }} />
      {tl.t >= 3 && tl.t < 4 && [0, 1].map((k) => <Packet key={k} cv={k ? cvBA : cvAB} p={(p(3) * 2 - k) % 1} spec={{ label: 'msg + X25519', bytes: 32 + 80, tint: 'card' }} />)}
      {tl.t >= 4 &&
        tl.t < 5 &&
        [0, 1, 2].map((k) => (
          <Packet key={k} cv={k % 2 ? cvBA : cvAB} p={Math.min(0.99, Math.max(0, p(4) * 1.5 - k * 0.25))} spec={signal ? { label: `ek chunk ${k + 1}`, bytes: 1184 / 4, tint: 'lilac', inspect: { title: 'SPQR chunk', fields: [{ k: 'ML-KEM-768 ek', v: 'split across messages', bytes: 1184 }, { k: 'ML-KEM-768 ct', v: 'also chunked', bytes: 1088 }], note: 'Signal’s ML-KEM Braid sends keys in pieces so no single message gets large.' } } : { label: 'Kyber-768 rekey', bytes: 1184, tint: 'lilac' }} />
        ))}
      {healed && <Tag x={450} y={420} tone="good">{signal ? 'message key = KDF(Double Ratchet key, SPQR key)' : 'PQ rekey every ~50 messages, at least weekly'}</Tag>}
      {compromise && tl.t >= 2 && <Tag x={alice.x + 30} y={alice.y + 90} tone={healed ? 'good' : 'bad'}>{healed ? 'healed after fresh KEM step' : 'state leaked: next keys readable'}</Tag>}
    </SceneShell>
  );
}
