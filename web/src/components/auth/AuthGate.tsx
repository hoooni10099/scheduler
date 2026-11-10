import type { ReactNode } from "react";
import { useAuth } from "../../context/AuthContext";
import { LoginScreen } from "./LoginScreen";

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex h-full items-center justify-center text-gray-400">불러오는 중…</div>;
  }
  if (!user) {
    return <LoginScreen />;
  }
  return <>{children}</>;
}
