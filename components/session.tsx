"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Attempt, ExamType, Plan, Profile, Task } from "@/lib/types";
import { loadBank, type Bank } from "@/lib/bank";
import { backend, hasBackend } from "@/lib/backend";
import { makeStore, readLocal, writeLocal, type Store } from "@/lib/store";

type User = { id: string; email: string };
type Ctx = {
  status: "loading" | "out" | "in" | "error"; user: User | null; store: Store | null;
  profile: Profile | null; history: Attempt[]; plans: Partial<Record<ExamType, Plan>>; favorites: number[]; tasks: Task[]; pending: number;
  refresh(): Promise<void>; enterLocal(email: string): void; signOut(): Promise<void>;
  saveProfile(p: Profile): Promise<void>; finish(a: Attempt): Promise<void>; retry(): Promise<void>;
  savePlan(t: ExamType, p: Plan): Promise<void>; setDone(t: ExamType, date: string, on: boolean): Promise<void>;
  setFavorite(id: number, on: boolean): Promise<void>;
  addTasks(t: Task[]): Promise<void>; deleteTask(id: string): Promise<void>;
  /** Con un examen en curso se oculta la navegación. */
  focus: boolean; setFocus(on: boolean): void; offline: boolean; syncedAt: number;
};
const C = createContext<Ctx | null>(null);
export const useSession = () => { const c = useContext(C); if (!c) throw new Error("Falta SessionProvider"); return c; };

const LOCAL = "adm.sesion", LAST = "adm.ultimo", queueKey = (id: string) => `adm.${id}.porEnviar`, copyKey = (id: string) => `adm.${id}.copia`;
type Copy = { user: User; profile: Profile; history: Attempt[]; plans: Ctx["plans"]; favorites: number[]; tasks?: Task[]; at: number };
/** Amplify Basic da 100 horas de base al mes. Con una copia reciente en el equipo, abrir la web no la despierta. */
const FRESH = 6 * 36e5;

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Ctx["status"]>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<Attempt[]>([]);
  const [plans, setPlans] = useState<Ctx["plans"]>({});
  const [favorites, setFavorites] = useState<number[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pending, setPending] = useState(0), [focus, setFocus] = useState(false), [offline, setOffline] = useState(false), [syncedAt, setSyncedAt] = useState(0);
  const store = useMemo(() => (user ? makeStore(user.id) : null), [user]);

  /** Reenvía los simulacros que no se pudieron guardar por falta de conexión. */
  const flush = useCallback(async (id: string, s: Store) => {
    for (const a of readLocal<Attempt[]>(queueKey(id), [])) {
      try { await s.addAttempt(a, await loadBank(a.type)); } catch { break; }
      writeLocal(queueKey(id), readLocal<Attempt[]>(queueKey(id), []).filter((x) => x.id !== a.id));
    }
    setPending(readLocal<Attempt[]>(queueKey(id), []).length);
  }, []);

  const refresh = useCallback(async (hasCopy = false) => {
    try {
      let u: User | null = null;
      if (hasBackend) {
        const { data, error } = await backend().auth.getSession();
        if (error && error.status === 0) throw error;
        if (data?.session) u = { id: data.session.user.id, email: data.session.user.email ?? "" };
      } else u = readLocal<User | null>(LOCAL, null);
      if (!u) { const old = readLocal<string | null>(LAST, null); if (old) { writeLocal(copyKey(old), null); writeLocal(LAST, null); } setUser(null); setProfile(null); setHistory([]); setPlans({}); setFavorites([]); setTasks([]); setPending(0); setStatus("out"); return; }
      const s = makeStore(u.id), p = await s.profile();
      if (p) await flush(u.id, s);
      const [h, pl, f, tk] = await Promise.all([s.attempts(), s.plans(), s.favorites(), s.tasks()]);
      const queued = readLocal<Attempt[]>(queueKey(u.id), []).filter((x) => !h.some((y) => y.id === x.id));
      setUser((o) => (o?.id === u.id ? o : u)); setProfile(p); setHistory([...h, ...queued]); setPlans(pl); setFavorites(f); setTasks(tk); setStatus("in"); setOffline(false); setSyncedAt(Date.now());
    } catch { if (hasCopy) setOffline(true); else setStatus("error"); }
  }, [flush]);

  useEffect(() => {
    const id = readLocal<string | null>(LAST, null), c = id ? readLocal<Copy | null>(copyKey(id), null) : null;
    if (c) {
      const queued = readLocal<Attempt[]>(queueKey(c.user.id), []);
      setUser(c.user); setProfile(c.profile); setHistory(c.history); setPlans(c.plans); setFavorites(c.favorites); setTasks(c.tasks ?? []); setPending(queued.length); setSyncedAt(c.at); setStatus("in");
      if (Date.now() - c.at < FRESH && !queued.length) return;
    }
    void refresh(Boolean(c));
  }, [refresh]);

  // Mantiene al día la copia del equipo.
  useEffect(() => {
    if (status !== "in" || !user || !profile || !syncedAt) return;
    writeLocal(LAST, user.id); writeLocal(copyKey(user.id), { user, profile, history: history.slice(-200), plans, favorites, tasks, at: syncedAt } satisfies Copy);
  }, [status, user, profile, history, plans, favorites, tasks, syncedAt]);

  const value: Ctx = {
    status, user, store, profile, history, plans, favorites, tasks, pending, focus, setFocus, offline, syncedAt, refresh: () => refresh(true),
    enterLocal(email) { writeLocal(LOCAL, { id: email.trim().toLowerCase(), email }); void refresh(); },
    async signOut() {
      if (hasBackend) { const { error } = await backend().auth.signOut(); if (error) throw error; } else writeLocal(LOCAL, null);
      if (user) { writeLocal(copyKey(user.id), null); writeLocal(`adm.${user.id}.enCurso`, null); writeLocal(`adm.${user.id}.diario`, null); writeLocal(`adm.${user.id}.tutor`, null); if (hasBackend) writeLocal(`adm.${user.id}.lectura`, null); } writeLocal(LAST, null); await refresh();
    },
    async saveProfile(p) { await store!.saveProfile(p); setProfile(p); },
    async finish(a) {
      setHistory((h) => [...h, a]);
      try { await store!.addAttempt(a, await loadBank(a.type)); if (readLocal<Attempt[]>(queueKey(user!.id), []).length) await flush(user!.id, store!); setOffline(false); }
      catch { const q = [...readLocal<Attempt[]>(queueKey(user!.id), []), a]; writeLocal(queueKey(user!.id), q); setPending(q.length); }
    },
    async retry() { await flush(user!.id, store!); },
    async savePlan(t, p) { setPlans((x) => ({ ...x, [t]: p })); await store!.savePlan(t, p); },
    async setDone(t, date, on) {
      setPlans((x) => { const p = x[t]; return p ? { ...x, [t]: { ...p, done: on ? [...new Set([...p.done, date])] : p.done.filter((d) => d !== date) } } : x; });
      await store!.setDone(t, date, on);
    },
    async addTasks(t) { await store!.addTasks(t); setTasks((x) => [...x, ...t]); },
    async deleteTask(id) { await store!.deleteTask(id); setTasks((x) => x.filter((y) => y.id !== id)); },
    async setFavorite(id, on) { setFavorites((f) => (on ? [...f.filter((x) => x !== id), id] : f.filter((x) => x !== id))); await store!.setFavorite(id, on); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

/** Banco de preguntas del examen elegido. */
export function useBank(type: ExamType) {
  const [state, set] = useState<{ type: ExamType; bank: Bank | null; error: boolean }>({ type, bank: null, error: false });
  const [n, again] = useState(0);
  useEffect(() => {
    let live = true;
    loadBank(type).then((bank) => live && set({ type, bank, error: false }), () => live && set({ type, bank: null, error: true }));
    return () => { live = false; };
  }, [type, n]);
  return { bank: state.type === type ? state.bank : null, error: state.error, retry: () => { set({ type, bank: null, error: false }); again((x) => x + 1); } };
}
