"use client";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase-client";

const FirebaseAuthContext = createContext(null);

export function FirebaseAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!isFirebaseConfigured()) return undefined;

    return onAuthStateChanged(
      getFirebaseAuth(),
      (nextUser) => {
        setUser(nextUser);
        setAuthError("");
        setLoading(false);
      },
      (error) => {
        setAuthError(error.message);
        setLoading(false);
      },
    );
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      configured: isFirebaseConfigured(),
      signOut: async () => {
        await signOut(getFirebaseAuth());
      },
    }),
    [user, loading, authError],
  );

  return <FirebaseAuthContext.Provider value={value}>{children}</FirebaseAuthContext.Provider>;
}

export function useFirebaseAuth() {
  const context = useContext(FirebaseAuthContext);
  if (!context) {
    throw new Error("useFirebaseAuth must be used within FirebaseAuthProvider.");
  }
  return context;
}
