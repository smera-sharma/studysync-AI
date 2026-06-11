import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Subject, Task, StudyPlan } from "./types";
import { useAuth } from "./auth";
import { makeSeed } from "./seed";

type DataCtx = {
  subjects: Subject[];
  tasks: Task[];
  plan: StudyPlan | null;
  addSubject: (s: Omit<Subject, "id" | "userId" | "color">) => void;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addTask: (t: Omit<Task, "id" | "createdAt" | "completed">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  setPlan: (p: StudyPlan | null) => void;
  resetSeed: () => void;
};

const Ctx = createContext<DataCtx | null>(null);

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function keyFor(userId: string, kind: string) { return `studysync.${kind}.${userId}`; }

function load<T>(k: string, fallback: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(k: string, v: unknown) { localStorage.setItem(k, JSON.stringify(v)); }

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [plan, setPlanState] = useState<StudyPlan | null>(null);

  useEffect(() => {
    if (!user) { setSubjects([]); setTasks([]); setPlanState(null); return; }
    const subKey = keyFor(user.id, "subjects");
    const taskKey = keyFor(user.id, "tasks");
    const planKey = keyFor(user.id, "plan");
    let s = load<Subject[]>(subKey, []);
    let t = load<Task[]>(taskKey, []);
    if (s.length === 0 && t.length === 0) {
      const seed = makeSeed(user.id);
      s = seed.subjects; t = seed.tasks;
      save(subKey, s); save(taskKey, t);
    }
    setSubjects(s); setTasks(t);
    setPlanState(load<StudyPlan | null>(planKey, null));
  }, [user]);

  useEffect(() => { if (user) save(keyFor(user.id, "subjects"), subjects); }, [user, subjects]);
  useEffect(() => { if (user) save(keyFor(user.id, "tasks"), tasks); }, [user, tasks]);
  useEffect(() => { if (user) save(keyFor(user.id, "plan"), plan); }, [user, plan]);

  const addSubject = useCallback((s: Omit<Subject, "id" | "userId" | "color">) => {
    if (!user) return;
    setSubjects((prev) => [...prev, { ...s, id: crypto.randomUUID(), userId: user.id, color: PALETTE[prev.length % PALETTE.length] }]);
  }, [user]);

  const updateSubject = useCallback((id: string, patch: Partial<Subject>) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setTasks((prev) => prev.filter((t) => t.subjectId !== id));
  }, []);

  const addTask = useCallback((t: Omit<Task, "id" | "createdAt" | "completed">) => {
    setTasks((prev) => [...prev, { ...t, id: crypto.randomUUID(), completed: false, createdAt: new Date().toISOString() }]);
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => setTasks((prev) => prev.filter((t) => t.id !== id)), []);
  const toggleTask = useCallback((id: string) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))), []);
  const setPlan = useCallback((p: StudyPlan | null) => setPlanState(p), []);

  const resetSeed = useCallback(() => {
    if (!user) return;
    const seed = makeSeed(user.id);
    setSubjects(seed.subjects); setTasks(seed.tasks); setPlanState(null);
  }, [user]);

  const value = useMemo<DataCtx>(() => ({
    subjects, tasks, plan,
    addSubject, updateSubject, deleteSubject,
    addTask, updateTask, deleteTask, toggleTask,
    setPlan, resetSeed,
  }), [subjects, tasks, plan, addSubject, updateSubject, deleteSubject, addTask, updateTask, deleteTask, toggleTask, setPlan, resetSeed]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useData outside provider");
  return c;
}
