import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
};

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath } = options ?? {};
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadUser = useCallback(async () => {
    setLoading(true);
    const { data, error: authError } = await supabase.auth.getUser();
    if (authError || !data.user) {
      setUser(null);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id,email,full_name,avatar_url")
      .eq("id", data.user.id)
      .maybeSingle<Profile>();

    const metadata = data.user.user_metadata ?? {};
    setUser({
      id: data.user.id,
      email: data.user.email ?? profile?.email ?? "",
      name: profile?.full_name ?? metadata.full_name ?? metadata.name ?? data.user.email?.split("@")[0] ?? "Criador",
      avatarUrl: profile?.avatar_url ?? metadata.avatar_url,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUser();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void loadUser();
    });
    return () => listener.subscription.unsubscribe();
  }, [loadUser]);

  const logout = useCallback(async () => {
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError(logoutError);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!redirectOnUnauthenticated || loading || user || typeof window === "undefined") return;
    if (redirectPath && window.location.pathname === redirectPath) return;
    if (redirectPath) window.location.href = redirectPath;
  }, [loading, redirectOnUnauthenticated, redirectPath, user]);

  useEffect(() => {
    if (user) localStorage.setItem("prontiva-user", JSON.stringify(user));
    else localStorage.removeItem("prontiva-user");
  }, [user]);

  return {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    refresh: loadUser,
    logout,
  };
}
