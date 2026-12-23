import { GoogleAuthProvider, onAuthStateChanged, signInWithRedirect, signOut, type User } from "firebase/auth";
import { useEffect, useState, type ReactNode } from "react";
import { auth } from "../firebase";
import { ensureSettingsDoc } from "../data/settingsRepo";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [staleSessionSignedOut, setStaleSessionSignedOut] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        try {
          // A cached session survives across Firestore/Auth emulator restarts
          // (its own IndexedDB persistence), but the emulator itself forgets
          // the account — forcing a refresh here surfaces that invalid-
          // refresh-token case immediately, instead of the app silently
          // running in Firestore's offline mode forever (looks like "my
          // data disappeared" with no error anywhere in the UI).
          await nextUser.getIdToken(true);
        } catch {
          await signOut(auth);
          setUser(null);
          setLoading(false);
          setStaleSessionSignedOut(true);
          return;
        }
        void ensureSettingsDoc(nextUser.uid);
      }
      setUser(nextUser);
      setLoading(false);
    });
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    staleSessionSignedOut,
    signInWithGoogle: async () => {
      setStaleSessionSignedOut(false);
      // A popup relies on sessionStorage round-tripping between the opener
      // and the popup window, which mobile browsers (and iOS home-screen
      // PWAs especially) often don't support, so this uses a full redirect.
      await signInWithRedirect(auth, new GoogleAuthProvider());
    },
    signOutUser: async () => {
      await signOut(auth);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
