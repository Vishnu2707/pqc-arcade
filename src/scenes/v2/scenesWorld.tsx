import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  SceneShell,
  Segmented,
  Toggle,
  beatP,
  useTimeline,
  type Beat,
} from "./engine";
import {
  Device,
  Packet,
  Tag,
  Wire,
  along,
  curve,
  type Curve,
  type DeviceKind,
  type PacketSpec,
  type Tint,
} from "./net";
import type { V2Props } from "./scenesNet";

/* ================= Cryptography in everyday systems ================= */

type SectorId = "bank" | "health" | "grid" | "phone" | "car" | "gov";
type Attack = "read" | "tamper" | "forge";
type Prop = "C" | "I" | "A";

interface Node {
  kind: DeviceKind;
  label: string;
}

interface Sector {
  id: SectorId;
  short: string;
  name: string;
  tint: Tint;
  a: Node;
  m: Node;
  b: Node;
  msg: string;
  attack: Attack;
  /** what the attacker swaps in for tamper and forge attacks */
  evil?: string;
  props: Prop[];
  tool: string;
  win: string;
  lose: string;
}

const SECTORS: Sector[] = [
  {
    id: "bank",
    short: "Bank",
    name: "Card payment",
    tint: "mint",
    a: { kind: "phone", label: "Card tap" },
    m: { kind: "isp", label: "Payment network" },
    b: { kind: "server", label: "Your bank" },
    msg: "pay £20 to Café",
    attack: "tamper",
    evil: "pay £2,000 to Eve",
    props: ["I", "A"],
    tool: "chip cryptogram + TLS",
    win: "Code does not match: payment rejected",
    lose: "Bank pays £2,000 to Eve",
  },
  {
    id: "health",
    short: "Health",
    name: "Patient records",
    tint: "sky",
    a: { kind: "laptop", label: "Clinic" },
    m: { kind: "cloud", label: "Hospital cloud" },
    b: { kind: "server", label: "Records" },
    msg: "MRI report, patient 4471",
    attack: "read",
    props: ["C"],
    tool: "TLS + encrypted storage",
    win: "Eve copies only noise",
    lose: "Eve reads the MRI report",
  },
  {
    id: "grid",
    short: "Grid",
    name: "Power grid control",
    tint: "lemon",
    a: { kind: "server", label: "Grid control" },
    m: { kind: "tower", label: "Radio link" },
    b: { kind: "sensor", label: "Substation" },
    msg: "close breaker 7",
    attack: "forge",
    evil: "open breaker 7",
    props: ["A", "I"],
    tool: "authenticated commands",
    win: "Forged command fails the check: ignored",
    lose: "Fake command accepted: lights go out",
  },
  {
    id: "phone",
    short: "Phone",
    name: "Mobile call",
    tint: "lilac",
    a: { kind: "phone", label: "Your call" },
    m: { kind: "tower", label: "Cell tower" },
    b: { kind: "isp", label: "Mobile core" },
    msg: 'voice: "running late"',
    attack: "read",
    props: ["C", "A"],
    tool: "SIM keys + radio encryption",
    win: "Eve hears only noise",
    lose: "Eve listens to the call",
  },
  {
    id: "car",
    short: "Car",
    name: "Over-the-air update",
    tint: "peach",
    a: { kind: "server", label: "Carmaker" },
    m: { kind: "cdn", label: "Update CDN" },
    b: { kind: "car", label: "Your car" },
    msg: "firmware v12",
    attack: "forge",
    evil: "firmware v12 (malware)",
    props: ["A", "I"],
    tool: "code signing",
    win: "Signature invalid: car refuses to install",
    lose: "Car installs the malware",
  },
  {
    id: "gov",
    short: "Gov",
    name: "Tax portal login",
    tint: "rose",
    a: { kind: "laptop", label: "Citizen" },
    m: { kind: "wifi", label: "Café Wi-Fi" },
    b: { kind: "server", label: "Tax portal" },
    msg: "login + tax ID",
    attack: "read",
    props: ["C", "A"],
    tool: "TLS certificate + encryption",
    win: "Eve sees only noise",
    lose: "Eve steals the login",
  },
];
const BY_ID = new Map(SECTORS.map((x) => [x.id, x]));

const PROP_NAME: Record<Prop, string> = {
  C: "Confidentiality",
  I: "Integrity",
  A: "Authenticity",
};

/** free-running clock in seconds for background traffic; frozen under reduced motion or when paused */
function useAmbient(paused?: boolean) {
  const reduced = useReducedMotion();
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (reduced || paused) return;
    let raf = 0;
    const t0 = performance.now() - sec * 1000;
    const tick = (now: number) => {
      setSec((now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, paused]);
  return sec;
}

/** small dots riding a wire, so the network always looks alive */
function Stream({
  cv,
  sec,
  n = 4,
  speed = 0.35,
  tone,
}: {
  cv: Curve;
  sec: number;
  n?: number;
  speed?: number;
  tone: "good" | "bad" | "idle";
}) {
  const fill =
    tone === "good"
      ? "var(--mint-ink)"
      : tone === "bad"
        ? "var(--rose-ink)"
        : "var(--ink-soft)";
  return (
    <g aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const pt = along(cv, (sec * speed + i / n) % 1);
        return (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={3.2}
            fill={fill}
            opacity={0.75}
          />
        );
      })}
    </g>
  );
}

/** padlock drawn above a wire midpoint: closed when encrypted, open when not */
function Lock({ cv, closed }: { cv: Curve; closed: boolean }) {
  const m = along(cv, 0.5);
  return (
    <g transform={`translate(${m.x} ${m.y - 30})`} aria-hidden>
      <path
        d={
          closed
            ? "M-6 -2 V-7 A6 6 0 0 1 6 -7 V-2"
            : "M-6 -2 V-7 A6 6 0 0 1 6 -9"
        }
        fill="none"
        stroke={closed ? "var(--mint-ink)" : "var(--rose-ink)"}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <rect
        x={-9}
        y={-2}
        width={18}
        height={13}
        rx={3}
        fill={closed ? "var(--mint)" : "var(--rose)"}
        stroke="var(--ink)"
        strokeWidth={2}
      />
    </g>
  );
}

/** stable fake ciphertext so the same message always looks the same */
function noise(s: string, n = 14) {
  let h = 2166136261;
  let out = "";
  for (let i = 0; out.length < n; i++) {
    h = Math.imul(h ^ s.charCodeAt(i % s.length) ^ i, 16777619) >>> 0;
    out += (h & 0xff).toString(16).padStart(2, "0");
  }
  return out.slice(0, n) + "…";
}

function spec(
  msg: string,
  crypto: boolean,
  tint: Tint,
  evil = false,
): PacketSpec {
  const bytes = msg.length + (crypto ? 5 + 16 : 0);
  return crypto
    ? {
        label: noise(msg, 10),
        bytes,
        tint,
        tone: evil ? "bad" : undefined,
        inspect: {
          title: "Encrypted record",
          tone: "good",
          fields: [
            { k: "header", v: "type, version, length", bytes: 5 },
            { k: "ciphertext", v: noise(msg), bytes: msg.length },
            { k: "auth tag", v: "detects any change", bytes: 16 },
          ],
          note: "Anyone on the path sees these bytes. Without the key they reveal nothing, and changing one bit breaks the tag.",
        },
      }
    : {
        label: msg,
        bytes,
        tone: "bad",
        inspect: {
          title: "Plain message",
          tone: "bad",
          fields: [{ k: "payload", v: msg, bytes: msg.length }],
          note: "No encryption and no tag. Anyone on the path can read it or rewrite it.",
        },
      };
}

function PropChips({ on }: { on: Prop[] }) {
  return (
    <g transform="translate(450 470)">
      {(["C", "I", "A"] as Prop[]).map((p, i) => {
        const lit = on.includes(p);
        const x = (i - 1) * 190;
        return (
          <g key={p} transform={`translate(${x} 0)`}>
            <rect
              x={-82}
              y={-14}
              width={170}
              height={30}
              rx={8}
              fill="var(--shadow)"
            />
            <rect
              x={-85}
              y={-17}
              width={170}
              height={30}
              rx={8}
              fill={lit ? "var(--mint)" : "var(--card)"}
              stroke={lit ? "var(--ink)" : "var(--line)"}
              strokeWidth={2}
            />
            <text
              y={3}
              textAnchor="middle"
              fontSize={12.5}
              fontWeight={700}
              fill={lit ? "var(--ink)" : "var(--ink-soft)"}
              fontFamily="var(--font-mono)"
            >
              {PROP_NAME[p]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/* ---------- overview: every sector on one shared network ---------- */

const RING: Record<SectorId, { x: number; y: number }> = {
  bank: { x: 140, y: 110 },
  health: { x: 450, y: 70 },
  grid: { x: 760, y: 110 },
  phone: { x: 140, y: 350 },
  car: { x: 450, y: 400 },
  gov: { x: 760, y: 350 },
};
const HUB = { x: 450, y: 235 };

function Overview({
  t,
  sec,
  crypto,
  attacker,
  pick,
}: {
  t: number;
  sec: number;
  crypto: boolean;
  attacker: boolean;
  pick: (id: SectorId) => void;
}) {
  const exposed = attacker && !crypto;
  return (
    <g>
      {SECTORS.map((x, i) => {
        const cv = curve(RING[x.id], HUB, i % 2 ? 0.12 : -0.12);
        return (
          <g key={x.id}>
            <Wire
              cv={cv}
              tone={exposed ? "bad" : crypto ? "good" : undefined}
            />
            <Stream
              cv={cv}
              sec={sec + i * 0.4}
              n={3}
              tone={exposed ? "bad" : crypto ? "good" : "idle"}
            />
            {(() => {
              const q = 0.18 + ((t * 0.3 + i * 0.17) % 1) * 0.6;
              const sp = spec(x.msg, crypto, x.tint);
              return (
                <Packet
                  cv={cv}
                  p={q}
                  spec={{
                    ...sp,
                    label: crypto
                      ? noise(x.msg, 6)
                      : x.msg.split(" ").slice(0, 2).join(" "),
                  }}
                />
              );
            })()}
          </g>
        );
      })}
      <Device kind="cloud" {...HUB} label="shared internet" tint="card" />
      {SECTORS.map((x) => (
        <Device
          key={x.id}
          kind={x.b.kind === "server" ? x.a.kind : x.b.kind}
          {...RING[x.id]}
          label={x.name}
          tint={x.tint}
          focusable
          ariaLabel={`Open ${x.name}`}
          onPointerDown={() => pick(x.id)}
          onKeyDown={(e) =>
            (e.key === "Enter" || e.key === " ") &&
            (e.preventDefault(), pick(x.id))
          }
        />
      ))}
      {attacker && (
        <Device
          kind="tap"
          x={600}
          y={235}
          label="Eve"
          sub="on the path"
          tint="rose"
          alert
        />
      )}
      {
        <Tag x={450} y={488} tone={exposed ? "bad" : crypto ? "good" : "warn"}>
          {exposed
            ? "Eve reads and rewrites every sector"
            : crypto
              ? "Same wires, but Eve sees only noise"
              : "Nobody is watching, this time"}
        </Tag>
      }
    </g>
  );
}

/* ---------- one sector, end to end ---------- */

function SectorView({
  x,
  tl,
  sec,
  crypto,
  attacker,
}: {
  x: Sector;
  tl: { t: number };
  sec: number;
  crypto: boolean;
  attacker: boolean;
}) {
  const A = { x: 120, y: 200 };
  const M = { x: 450, y: 200 };
  const B = { x: 780, y: 200 };
  const E = { x: 450, y: 345 };
  const cv1 = curve(A, M, -0.12);
  const cv2 = curve(M, B, -0.12);
  const cvE = curve(M, E, 0.25);
  const cvBack = curve(E, M, 0.25);
  const p = (i: number) => beatP(tl, i);
  const swapped = attacker && x.attack !== "read";
  // without crypto a swap goes through; with crypto it is caught at the far end
  const delivered = swapped ? x.evil! : x.msg;
  const outcome = !attacker ? null : crypto ? x.win : x.lose;
  const tone = crypto ? "good" : attacker ? "bad" : "idle";
  return (
    <g>
      <g transform="translate(450 250) scale(1.18) translate(-450 -250)">
        <Wire
          cv={cv1}
          tone={crypto ? "good" : undefined}
          label={crypto ? "encrypted" : "plain"}
        />
        <Wire
          cv={cv2}
          tone={crypto ? "good" : undefined}
          label={crypto ? "encrypted" : "plain"}
        />
        {attacker && <Wire cv={cvE} dashed tone="bad" />}
        <Stream cv={cv1} sec={sec} tone={tone} />
        <Stream cv={cv2} sec={sec + 0.5} tone={tone} />
        <Lock cv={cv1} closed={crypto} />
        <Lock cv={cv2} closed={crypto} />
        <Device kind={x.a.kind} {...A} label={x.a.label} tint={x.tint} />
        <Device kind={x.m.kind} {...M} label={x.m.label} sub="not yours" />
        <Device
          kind={x.b.kind}
          {...B}
          label={x.b.label}
          tint={x.tint}
          alert={!!outcome && !crypto && tl.t >= 3}
        />
        {attacker && (
          <Device
            kind="tap"
            {...E}
            label="Eve"
            sub={x.attack === "read" ? "copies traffic" : "rewrites traffic"}
            tint="rose"
            alert
          />
        )}

        <Packet cv={cv1} p={p(0)} spec={spec(x.msg, crypto, x.tint)} />
        {attacker && tl.t >= 1 && tl.t < 2 && (
          <Packet
            cv={cvE}
            p={Math.min(0.98, p(1) * 2)}
            spec={spec(x.msg, crypto, x.tint)}
            copy
          />
        )}
        {swapped && tl.t >= 1.5 && tl.t < 2 && (
          <Packet
            cv={cvBack}
            p={Math.min(0.98, (p(1) - 0.5) * 2)}
            spec={spec(x.evil!, crypto, x.tint, true)}
          />
        )}
        <Packet
          cv={cv2}
          p={p(2)}
          spec={spec(delivered, crypto, x.tint, swapped)}
        />
      </g>
      {attacker && tl.t >= 1.5 && tl.t < 4 && (
        <Tag x={450} y={448} tone={crypto ? "good" : "bad"} size={11}>
          {`Eve sees: ${crypto ? noise(x.msg) : x.msg}`}
        </Tag>
      )}
      {tl.t >= 3 && (
        <Tag x={450} y={60} tone={outcome ? (crypto ? "good" : "bad") : "good"}>
          {outcome ?? `Delivered: ${x.msg}`}
        </Tag>
      )}
      {tl.t >= 4 && (
        <g>
          <Tag x={450} y={92} size={11}>
            {`protected by ${x.tool}`}
          </Tag>
          <PropChips on={crypto ? x.props : []} />
        </g>
      )}
    </g>
  );
}

export function EverydayScene({ s, paused, label }: V2Props) {
  const [sector, setSector] = useState<SectorId | "all">(s.sector ?? "all");
  const [crypto, setCrypto] = useState<boolean>(s.crypto ?? true);
  const [attacker, setAttacker] = useState<boolean>(s.attacker ?? true);
  const x = sector === "all" ? null : BY_ID.get(sector)!;
  const beats: Beat[] = x
    ? [
        { label: `${x.a.label} sends: ${x.msg}` },
        {
          label: attacker
            ? x.attack === "read"
              ? "Eve copies the packet"
              : "Eve swaps the packet"
            : "The path is quiet",
        },
        { label: `Arrives at ${x.b.label}` },
        { label: "Result" },
        { label: "What protected it" },
      ]
    : [
        { label: "Six sectors share one network" },
        {
          label: crypto ? "Encryption on every link" : "No encryption anywhere",
        },
        { label: "Click a sector to zoom in" },
      ];
  const tl = useTimeline(beats.length, {
    start: s.beat ?? 0,
    paused,
    loop: !x,
  });
  const sec = useAmbient(paused);
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="Sector"
            value={sector}
            onChange={(v) => {
              setSector(v);
              tl.seek(0);
            }}
            options={[
              { v: "all" as const, label: "All" },
              ...SECTORS.map((z) => ({ v: z.id, label: z.short })),
            ]}
          />
          <Toggle
            on={crypto}
            onClick={() => setCrypto((v) => !v)}
            title="Turn cryptography on or off"
          >
            Crypto {crypto ? "on" : "off"}
          </Toggle>
          <Toggle on={attacker} onClick={() => setAttacker((v) => !v)}>
            Attacker
          </Toggle>
        </>
      }
    >
      {x ? (
        <SectorView
          x={x}
          tl={tl}
          sec={sec}
          crypto={crypto}
          attacker={attacker}
        />
      ) : (
        <Overview
          t={tl.t}
          sec={sec}
          crypto={crypto}
          attacker={attacker}
          pick={(id) => {
            setSector(id);
            tl.seek(0);
            tl.play();
          }}
        />
      )}
    </SceneShell>
  );
}

/* ================= Keys and locks: shared key vs public padlock ================= */

function KeyIcon({ x, y, tint = 'lemon', label }: { x: number; y: number; tint?: Tint; label?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.7)`}>
      <circle cx={-10} cy={0} r={8} fill={`var(--${tint})`} stroke="var(--ink)" strokeWidth={2.2} />
      <circle cx={-10} cy={0} r={2.6} fill="var(--card)" stroke="var(--ink)" strokeWidth={1.6} />
      <path d="M-2 0 H16 M10 0 V6 M15 0 V5" fill="none" stroke="var(--ink)" strokeWidth={2.4} strokeLinecap="round" />
      {label && (
        <text y={24} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
    </g>
  );
}

function Padlock({ x, y, open, tint = 'sky', label }: { x: number; y: number; open?: boolean; tint?: Tint; label?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.7)`}>
      <path d={open ? 'M-7 -2 V-10 A7 7 0 0 1 7 -10 V-14' : 'M-7 -2 V-10 A7 7 0 0 1 7 -10 V-2'} fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" />
      <rect x={-11} y={-3} width={22} height={17} rx={3} fill={`var(--${tint})`} stroke="var(--ink)" strokeWidth={2.2} />
      <circle cy={4.5} r={2} fill="var(--ink)" />
      {label && (
        <text y={30} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
    </g>
  );
}

function Chest({ x, y, locked, lock }: { x: number; y: number; locked: boolean; lock: 'key' | 'padlock' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.6)`}>
      <rect x={-20} y={-12} width={44} height={30} rx={4} fill="var(--shadow)" />
      <rect x={-23} y={-15} width={44} height={30} rx={4} fill="var(--peach)" stroke="var(--ink)" strokeWidth={2.2} />
      <path d="M-23 -5 H21" stroke="var(--ink)" strokeWidth={2} />
      {locked ? lock === 'padlock' ? <g transform="scale(0.6)"><Padlock x={-1} y={0} tint="sky" /></g> : <rect x={-6} y={-6} width={10} height={12} rx={2} fill="var(--lemon)" stroke="var(--ink)" strokeWidth={2} /> : null}
      <text y={34} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
        {locked ? 'locked box' : 'open box'}
      </text>
    </g>
  );
}

export function KeysScene({ s, paused, label }: V2Props) {
  const [mode, setMode] = useState<'shared' | 'public'>(s.mode ?? 'shared');
  const [attacker, setAttacker] = useState<boolean>(s.attacker ?? true);
  const [courier, setCourier] = useState<boolean>(s.courier ?? false);
  const shared = mode === 'shared';
  const beats: Beat[] = shared
    ? [
        { label: courier ? 'The key goes by a trusted courier' : 'Alice sends Bob a copy of the key' },
        { label: 'Alice locks the box with the key' },
        { label: 'The box crosses the network' },
        { label: 'Bob opens it with the same key' },
      ]
    : [
        { label: 'Bob sends out an open padlock' },
        { label: 'Alice snaps the padlock shut on the box' },
        { label: 'The box crosses the network' },
        { label: 'Only Bob’s private key opens it' },
      ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const sec = useAmbient(paused);
  const p = (i: number) => beatP(tl, i);
  const A = { x: 170, y: 230 };
  const B = { x: 730, y: 230 };
  const E = { x: 450, y: 390 };
  const fwd = curve(A, B, -0.1);
  const back = curve(B, A, 0.1);
  const tapIn = curve(along(fwd, 0.5), E, 0.15);
  // Eve opens the box only if she copied a shared key that crossed the network
  const eveHasKey = shared && attacker && !courier;
  const t = tl.t;
  const boxLocked = t >= 2;
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="Kind of key"
            value={mode}
            onChange={(v) => {
              setMode(v);
              tl.seek(0);
            }}
            options={[
              { v: 'shared', label: 'Shared key' },
              { v: 'public', label: 'Public key' },
            ]}
          />
          <Toggle on={attacker} onClick={() => setAttacker((v) => !v)}>
            Eve copies traffic
          </Toggle>
          {shared && (
            <Toggle on={courier} onClick={() => setCourier((v) => !v)} title="Deliver the key outside the network">
              Courier
            </Toggle>
          )}
        </>
      }
    >
      <Wire cv={fwd} />
      <Stream cv={fwd} sec={sec} n={3} tone="idle" />
      {attacker && <Wire cv={tapIn} dashed tone="bad" />}
      <Device kind="person" {...A} label="Alice" tint="mint" />
      <Device kind="person" {...B} label="Bob" tint="sky" />
      {attacker && <Device kind="tap" {...E} label="Eve" sub="copies everything" tint="rose" alert />}

      {/* what each person holds */}
      {shared ? (
        <>
          <KeyIcon x={A.x} y={A.y - 100} label="key" />
          {(t >= 1 || courier) && <KeyIcon x={B.x} y={B.y - 100} label="same key" />}
          {eveHasKey && t >= 1 && <KeyIcon x={E.x + 110} y={E.y - 10} tint="rose" label="Eve’s copy" />}
        </>
      ) : (
        <>
          <KeyIcon x={B.x} y={B.y - 100} tint="sky" label="private key" />
          {t >= 1 && <Padlock x={A.x} y={A.y - 105} open={t < 2} label="Bob’s padlock" />}
          {attacker && t >= 1 && <Padlock x={E.x + 110} y={E.y - 15} open tint="rose" label="Eve’s copy" />}
        </>
      )}

      {/* beat 0: the key or padlock travels */}
      {shared && !courier && <Packet cv={fwd} p={p(0)} spec={{ label: 'key copy', bytes: 32, tint: 'lemon', tone: attacker ? 'bad' : undefined }} />}
      {shared && courier && t < 1 && <Tag x={450} y={60}>courier delivers the key by hand</Tag>}
      {!shared && <Packet cv={back} p={p(0)} spec={{ label: 'open padlock', bytes: 32, tint: 'sky' }} />}

      {/* beat 1 to 3: the box */}
      {t >= 1 && t < 2 && <Chest x={A.x + 20} y={A.y + 120} locked={t >= 1.5} lock={shared ? 'key' : 'padlock'} />}
      {t >= 2 && <Packet cv={fwd} p={p(2)} spec={{ label: 'locked box', bytes: 64, tint: 'peach' }} />}
      {t >= 3 && <Chest x={B.x - 20} y={B.y + 120} locked={false} lock={shared ? 'key' : 'padlock'} />}

      {boxLocked && attacker && (
        <Tag x={450} y={492} tone={eveHasKey ? 'bad' : 'good'}>
          {eveHasKey ? 'Eve copied the key, so she opens the box too' : shared ? 'Eve never saw the key: box stays shut' : 'Eve has a padlock, not the key: box stays shut'}
        </Tag>
      )}
      {t >= 3 && (
        <Tag x={450} y={60} tone="good">
          {shared ? 'One secret key, held by both sides' : 'Anyone can lock, only Bob can unlock'}
        </Tag>
      )}
    </SceneShell>
  );
}
