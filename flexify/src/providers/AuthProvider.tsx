import React, { createContext, useContext, useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { Session, User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import supabaseClient from "@/supabase/supabase";
import { requestAccountDeletion } from "@/services/accountDeletion";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  /** Throws, leaving the user signed in, if the account could not be deleted. */
  deleteAccount: () => Promise<"deleted" | "session-ended">;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const discardWorkout = useActiveWorkoutStore((s) => s.discardWorkout);

  useEffect(() => {
    let mounted = true;

    supabaseClient.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          setSession(data.session ?? null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setIsLoading(false);
      }
    });

    const appStateSub =
      Platform.OS !== "web"
        ? AppState.addEventListener("change", (state) => {
            if (state === "active") {
              supabaseClient.auth.startAutoRefresh();
            } else {
              supabaseClient.auth.stopAutoRefresh();
            }
          })
        : null;

    return () => {
      mounted = false;
      subscription.unsubscribe();
      appStateSub?.remove();
    };
  }, []);

  const signOut = async () => {
    await supabaseClient.auth.signOut();
    discardWorkout();
    queryClient.clear();
  };

  const deleteAccount = async () => {
    const result = await requestAccountDeletion();
    // "local" clears this device's session even if the connection drops now.
    await supabaseClient.auth.signOut({ scope: "local" });
    discardWorkout();
    queryClient.clear();
    return result;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        signOut,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
