import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthCtx {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>({ user: null, session: null, loading: true, signOut: async () => {} });

const SESSION_BACKUP_KEY = "zimhustle-auth-session";

const persistBackupSession = (session: Session | null) => {
  if (typeof window === "undefined") return;
  if (session?.access_token && session?.refresh_token) {
    window.localStorage.setItem(SESSION_BACKUP_KEY, JSON.stringify(session));
    return;
  }
  window.localStorage.removeItem(SESSION_BACKUP_KEY);
};

const readBackupSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const candidate = parsed?.currentSession ?? parsed?.session ?? parsed;
    if (candidate?.access_token && candidate?.refresh_token) return candidate as Session;
  } catch {
    window.localStorage.removeItem(SESSION_BACKUP_KEY);
  }
  return null;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const bootstrappedRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    const applySession = (nextSession: Session | null) => {
      if (!mounted) return;
      bootstrappedRef.current = true;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      persistBackupSession(nextSession);
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!bootstrappedRef.current && event === "INITIAL_SESSION") return;
      applySession(nextSession);
    });

    (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        let nextSession = data.session ?? null;

        if (!nextSession) {
          const backupSession = readBackupSession();
          if (backupSession?.access_token && backupSession?.refresh_token) {
            const { data: restored, error: restoreError } = await supabase.auth.setSession({
              access_token: backupSession.access_token,
              refresh_token: backupSession.refresh_token,
            });
            if (!restoreError) nextSession = restored.session ?? backupSession;
          }
        }

        if (error) {
          applySession(readBackupSession());
          return;
        }

        applySession(nextSession);
      } catch {
        applySession(readBackupSession());
      }
    })();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    persistBackupSession(null);
  };

  return <Ctx.Provider value={{ user, session, loading, signOut }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
