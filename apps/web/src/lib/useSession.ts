"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { AppUser } from "./types";

export interface SessionState {
  /** Still resolving auth state — render a spinner. */
  loading: boolean;
  session: Session | null;
  /** Allowlist row; null when signed in but NOT an invited internal user. */
  appUser: AppUser | null;
}

/**
 * Client-side session for the static-export internal app. Auth gating happens
 * here for UX only — real enforcement is Postgres RLS (is_internal()).
 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({
    loading: true,
    session: null,
    appUser: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function resolve(session: Session | null) {
      if (!session) {
        if (!cancelled) setState({ loading: false, session: null, appUser: null });
        return;
      }
      const email = session.user.email?.toLowerCase() ?? "";
      const { data } = await supabase
        .from("app_users")
        .select("*")
        .eq("email", email)
        .maybeSingle();
      if (!cancelled) {
        setState({ loading: false, session, appUser: (data as AppUser) ?? null });
      }
    }

    void supabase.auth.getSession().then(({ data }) => resolve(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void resolve(session);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
