import { useCallback, useState } from "react";

export interface Session {
  empCode: string;
  name: string;
  department: string;
  role: "employee" | "admin";
  loggedIn: boolean;
}

const SESSION_KEY = "attend_ease_session";

export function getStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(() =>
    getStoredSession(),
  );

  const login = useCallback((s: Session) => {
    saveSession(s);
    setSession(s);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  return { session, login, logout };
}
