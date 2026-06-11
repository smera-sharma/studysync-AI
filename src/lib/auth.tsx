import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Preferences, User } from "./types";

type StoredUser = User & { passwordHash: string };

const USERS_KEY = "studysync.users";
const SESSION_KEY = "studysync.session";
const PREFS_KEY = "studysync.prefs";

function hash(s: string) {
  // Tiny non-secure hash for demo purposes only.
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return String(h);
}

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
}
function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

type AuthCtx = {
  user: User | null;
  ready: boolean;
  prefs: Preferences;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "email">>) => void;
  updatePassword: (current: string, next: string) => Promise<void>;
  updatePrefs: (patch: Partial<Preferences>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);

const defaultPrefs: Preferences = { dailyHours: 4, sessionLength: 60, preferredTime: "morning" };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<Preferences>(defaultPrefs);

  useEffect(() => {
    try {
      const sess = localStorage.getItem(SESSION_KEY);
      if (sess) setUser(JSON.parse(sess));
      const p = localStorage.getItem(PREFS_KEY);
      if (p) setPrefs({ ...defaultPrefs, ...JSON.parse(p) });
    } catch {}
    setReady(true);
  }, []);

  const persistUser = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    else localStorage.removeItem(SESSION_KEY);
  };

  const login = useCallback(async (email: string, password: string) => {
    const users = readUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found || found.passwordHash !== hash(password)) throw new Error("Invalid email or password");
    const { passwordHash: _ph, ...pub } = found;
    persistUser(pub);
    return pub;
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new Error("Email already registered");
    const u: StoredUser = { id: crypto.randomUUID(), name, email, createdAt: new Date().toISOString(), passwordHash: hash(password) };
    writeUsers([...users, u]);
    const { passwordHash: _ph, ...pub } = u;
    persistUser(pub);
    return pub;
  }, []);

  const logout = useCallback(() => persistUser(null), []);

  const updateProfile = useCallback((patch: Partial<Pick<User, "name" | "email">>) => {
    if (!user) return;
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx < 0) return;
    users[idx] = { ...users[idx], ...patch };
    writeUsers(users);
    const next = { ...user, ...patch };
    persistUser(next);
  }, [user]);

  const updatePassword = useCallback(async (current: string, next: string) => {
    if (!user) throw new Error("Not signed in");
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx < 0) throw new Error("User not found");
    if (users[idx].passwordHash !== hash(current)) throw new Error("Current password incorrect");
    users[idx] = { ...users[idx], passwordHash: hash(next) };
    writeUsers(users);
  }, [user]);

  const updatePrefs = useCallback((patch: Partial<Preferences>) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <Ctx.Provider value={{ user, ready, prefs, login, signup, logout, updateProfile, updatePassword, updatePrefs }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
}
