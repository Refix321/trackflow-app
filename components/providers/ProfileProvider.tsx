"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isLocale, type Locale } from "@/i18n";
import type { Profile } from "@/lib/types";

interface ProfileContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isPro: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  children,
  onProfileLanguage,
}: {
  children: React.ReactNode;
  onProfileLanguage: (locale: Locale) => void;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(
    async (userId: string) => {
      const query = () =>
        supabase
          .from("users")
          .select(
            "id,email,name,preferred_language,subscription_status,billing_customer_id,created_at"
          )
          .eq("id", userId)
          .maybeSingle();

      let data = (await query()).data;

      // The profile row is created by a database trigger on sign-up, which can
      // land a moment after the auth session does.
      if (!data) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        data = (await query()).data;
      }

      if (!data) return;

      setProfile(data as Profile);

      // The stored profile language only wins the very first time the user
      // signs in; afterwards the explicit in-app choice is authoritative.
      const stored = window.localStorage.getItem("trackflow.locale");
      if (!stored && isLocale(data.preferred_language)) {
        onProfileLanguage(data.preferred_language);
      }
    },
    [onProfileLanguage]
  );

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const current = data.session;
      setSession(current);
      if (current?.user) {
        await loadProfile(current.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, current) => {
      setSession(current);
      if (event === "SIGNED_OUT" || !current?.user) {
        setProfile(null);
        setLoading(false);
        return;
      }
      if (
        event === "SIGNED_IN" ||
        event === "USER_UPDATED" ||
        event === "INITIAL_SESSION"
      ) {
        await loadProfile(current.user.id);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    await loadProfile(session.user.id);
  }, [loadProfile, session]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      session,
      profile,
      loading,
      isPro: profile?.subscription_status === "active",
      refreshProfile,
      signOut,
    }),
    [session, profile, loading, refreshProfile, signOut]
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within ProfileProvider");
  }
  return context;
}
