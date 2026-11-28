import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
const AccountContext = createContext<{
  user: User | null;
  ready: boolean;
  dark: boolean;
  toggleTheme: () => void;
}>({ user: null, ready: false, dark: false, toggleTheme: () => {} });
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(false);
  const router = useRouter();
  const client = useQueryClient();
  useEffect(() => {
    const theme = localStorage.getItem("internmatch-theme") === "dark";
    setDark(theme);
    document.documentElement.classList.toggle("dark", theme);
    supabase.auth
      .getUser()
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      router.invalidate();
      if (event === "SIGNED_OUT") client.removeQueries({ queryKey: ["profile"] });
      else client.invalidateQueries({ queryKey: ["profile"] });
    });
    return () => data.subscription.unsubscribe();
  }, [router, client]);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("internmatch-theme", next ? "dark" : "light");
  }
  return (
    <AccountContext.Provider value={{ user, ready, dark, toggleTheme }}>
      {children}
    </AccountContext.Provider>
  );
}
export const useAccount = () => useContext(AccountContext);
