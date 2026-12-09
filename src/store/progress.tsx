import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ALL_LESSONS, MODULES } from '../content/curriculum';
import { BADGE_BY_ID, XP } from '../content/badges';
import { LAB_BY_BADGE, LAB_BY_ID } from '../content/labs';
import { authConfigured, pullProgress, pushProgress, signIn, signOutUser, watchUser, type SimpleUser } from '../auth/firebase';

export interface EarnedBadge {
  at: string; // ISO date
  code: string; // short credential id
  /** sign-in provider that was active when the badge was issued */
  via?: 'github' | 'google' | 'local';
  /** for lab badges: how many tasks the lab had, and when the last one passed */
  tasks?: number;
  done?: string;
}

export interface LabProgress {
  /** task id -> date it passed */
  tasks: Record<string, string>;
  /** task ids whose hint was opened */
  hints: string[];
  /** date every task had passed */
  done?: string;
}

export interface ProgressState {
  v: 1;
  xp: number;
  steps: Record<string, number[]>;
  lessons: Record<string, { at: string; score: number }>;
  /** solved single-puzzle challenges from before labs existed */
  challenges: Record<string, { at: string }>;
  labs: Record<string, LabProgress>;
  badges: Record<string, EarnedBadge>;
  /** badges whose criteria are met but which wait for sign-in to be issued */
  pending: string[];
  streak: { last: string; count: number };
  name: string;
  last?: { lesson: string; step: number };
}

const EMPTY: ProgressState = { v: 1, xp: 0, steps: {}, lessons: {}, challenges: {}, labs: {}, badges: {}, pending: [], streak: { last: '', count: 0 }, name: '' };
const KEY = 'pqc-arcade-progress';

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return EMPTY;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function credentialCode(badgeId: string) {
  const rnd = crypto.getRandomValues(new Uint8Array(5));
  const base = Array.from(rnd, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 8).toUpperCase();
  return `PQCA-${badgeId.slice(0, 3).toUpperCase()}-${base}`;
}

function mergeLabs(a: Record<string, LabProgress> = {}, b: Record<string, LabProgress> = {}) {
  const out: Record<string, LabProgress> = { ...b };
  for (const [id, la] of Object.entries(a)) {
    const lb = out[id];
    out[id] = lb ? { tasks: { ...lb.tasks, ...la.tasks }, hints: Array.from(new Set([...la.hints, ...lb.hints])), done: la.done ?? lb.done } : la;
  }
  return out;
}

export function merge(a: ProgressState, b: ProgressState): ProgressState {
  const steps: Record<string, number[]> = { ...a.steps };
  for (const [k, v] of Object.entries(b.steps)) steps[k] = Array.from(new Set([...(steps[k] ?? []), ...v])).sort((x, y) => x - y);
  return {
    v: 1,
    xp: Math.max(a.xp, b.xp),
    steps,
    lessons: { ...b.lessons, ...a.lessons },
    challenges: { ...b.challenges, ...a.challenges },
    labs: mergeLabs(a.labs, b.labs),
    badges: { ...b.badges, ...a.badges },
    pending: Array.from(new Set([...(a.pending ?? []), ...(b.pending ?? [])])).filter((id) => !a.badges[id] && !b.badges[id]),
    streak: a.streak.last >= b.streak.last ? a.streak : b.streak,
    name: a.name || b.name,
    last: a.last ?? b.last,
  };
}

export type Toast = { id: number; kind: 'xp' | 'badge' | 'level'; text: string; badgeId?: string };

interface Ctx {
  state: ProgressState;
  user: SimpleUser | null;
  authReady: boolean;
  authConfigured: boolean;
  toasts: Toast[];
  badgeModal: string | null;
  closeBadge: () => void;
  openBadge: (id: string) => void;
  visitStep: (lessonId: string, step: number) => void;
  completeLesson: (lessonId: string, score: number) => void;
  passTask: (labId: string, taskId: string) => void;
  takeHint: (labId: string, taskId: string) => void;
  setName: (name: string) => void;
  reset: () => void;
  signIn: (p: 'github' | 'google') => Promise<void>;
  signOut: () => Promise<void>;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load);
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [authReady, setAuthReady] = useState(!authConfigured);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [badgeModal, setBadgeModal] = useState<string | null>(null);
  const toastId = useRef(0);
  const syncTimer = useRef<number | undefined>(undefined);
  const userRef = useRef<SimpleUser | null>(null);
  userRef.current = user;

  const toast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++toastId.current;
    setToasts((ts) => [...ts, { ...t, id }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 2600);
  }, []);

  // persist locally
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // auth + initial pull
  useEffect(() => {
    if (!authConfigured) return;
    let unsub: (() => void) | undefined;
    watchUser(async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        try {
          const remote = (await pullProgress(u.uid)) as ProgressState | null;
          if (remote) setState((s) => merge(s, { ...EMPTY, ...remote }));
        } catch (e) {
          console.warn('progress pull failed', e);
        }
      }
    }).then((fn) => (unsub = fn));
    return () => unsub?.();
  }, []);

  // debounced push
  useEffect(() => {
    if (!user) return;
    window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(() => {
      pushProgress(user.uid, state).catch((e) => console.warn('progress push failed', e));
    }, 1500);
  }, [state, user]);

  const addXp = useCallback(
    (s: ProgressState, n: number, label?: string): ProgressState => {
      if (label) toast({ kind: 'xp', text: label });
      const t = today();
      let streak = s.streak;
      if (streak.last !== t) {
        const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        streak = { last: t, count: streak.last === y ? streak.count + 1 : 1 };
      }
      return { ...s, xp: s.xp + n, streak };
    },
    [toast],
  );

  const award = useCallback(
    (s: ProgressState, badgeId: string): ProgressState => {
      if (s.badges[badgeId] || !BADGE_BY_ID.has(badgeId)) return s;
      const u = userRef.current;
      if (authConfigured && !u) {
        // badges are only issued to signed-in learners; keep it waiting
        if (s.pending.includes(badgeId)) return s;
        toast({ kind: 'badge', text: 'Badge ready: sign in to claim' });
        return { ...s, pending: [...s.pending, badgeId] };
      }
      window.setTimeout(() => setBadgeModal(badgeId), 400);
      const lab = LAB_BY_BADGE.get(badgeId);
      const labDone = lab ? s.labs[lab.id]?.done : undefined;
      return {
        ...s,
        name: s.name || u?.name || '',
        pending: s.pending.filter((id) => id !== badgeId),
        badges: {
          ...s.badges,
          [badgeId]: {
            at: today(),
            code: credentialCode(badgeId),
            via: u ? (u.provider === 'unknown' ? 'local' : u.provider) : 'local',
            ...(lab ? { tasks: lab.tasks.length, done: labDone ?? today() } : {}),
          },
        },
      };
    },
    [toast],
  );

  // once signed in, issue any badges that were waiting
  useEffect(() => {
    if (!user) return;
    setState((s) => (s.pending.length ? s.pending.reduce((acc, id) => award(acc, id), s) : s));
  }, [user, award]);

  const visitStep = useCallback(
    (lessonId: string, step: number) => {
      setState((s) => {
        const seen = s.steps[lessonId] ?? [];
        const next = { ...s, last: { lesson: lessonId, step } };
        if (seen.includes(step)) return next;
        return addXp({ ...next, steps: { ...s.steps, [lessonId]: [...seen, step] } }, XP.step);
      });
    },
    [addXp],
  );

  const completeLesson = useCallback(
    (lessonId: string, score: number) => {
      setState((s) => {
        const prev = s.lessons[lessonId];
        const bonus = prev ? Math.max(0, score - prev.score) * XP.quiz : XP.lesson + score * XP.quiz;
        let n: ProgressState = { ...s, lessons: { ...s.lessons, [lessonId]: { at: today(), score: Math.max(score, prev?.score ?? 0) } } };
        if (bonus > 0) n = addXp(n, bonus, `+${bonus} XP`);
        for (const m of MODULES) {
          if (m.lessons.every((l) => n.lessons[l.id])) n = award(n, `mod-${m.id}`);
        }
        if (ALL_LESSONS.every((r) => n.lessons[r.lesson.id])) n = award(n, 'graduate');
        return n;
      });
    },
    [addXp, award],
  );

  // a lab badge is issued only once every task in the lab has passed
  const passTask = useCallback(
    (labId: string, taskId: string) => {
      const lab = LAB_BY_ID.get(labId);
      if (!lab || !lab.tasks.some((t) => t.id === taskId)) return;
      setState((s) => {
        const cur = s.labs[labId] ?? { tasks: {}, hints: [] };
        const tasks = cur.tasks[taskId] ? cur.tasks : { ...cur.tasks, [taskId]: today() };
        const all = lab.tasks.every((t) => tasks[t.id]);
        let n: ProgressState = { ...s, labs: { ...s.labs, [labId]: { ...cur, tasks, done: cur.done ?? (all ? today() : undefined) } } };
        if (all && !cur.done) n = addXp(n, XP.challenge, `+${XP.challenge} XP`);
        return all ? award(n, lab.badgeId) : n;
      });
    },
    [addXp, award],
  );

  const takeHint = useCallback((labId: string, taskId: string) => {
    setState((s) => {
      const cur = s.labs[labId] ?? { tasks: {}, hints: [] };
      if (cur.hints.includes(taskId)) return s;
      return { ...s, labs: { ...s.labs, [labId]: { ...cur, hints: [...cur.hints, taskId] } } };
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      state,
      user,
      authReady,
      authConfigured,
      toasts,
      badgeModal,
      closeBadge: () => setBadgeModal(null),
      openBadge: (id) => setBadgeModal(id),
      visitStep,
      completeLesson,
      passTask,
      takeHint,
      setName: (name) => setState((s) => ({ ...s, name })),
      reset: () => setState(EMPTY),
      signIn: async (p) => {
        await signIn(p);
      },
      signOut: async () => {
        await signOutUser();
      },
    }),
    [state, user, authReady, toasts, badgeModal, visitStep, completeLesson, passTask, takeHint],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress outside provider');
  return ctx;
}
