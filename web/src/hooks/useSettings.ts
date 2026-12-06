import { useAuth } from "../context/useAuth";
import { useAppData } from "../context/useAppData";
import { setNotifyEnabled, setNotifySendWhenEmpty, setWeeklyEnabled } from "../data/settingsRepo";

export function useSettings() {
  const { settings } = useAppData();
  const { user } = useAuth();
  const uid = user?.uid;

  function requireUid(): string {
    if (!uid) throw new Error("not signed in");
    return uid;
  }

  return {
    settings,
    setNotifyEnabled: (enabled: boolean) => setNotifyEnabled(requireUid(), enabled),
    setNotifySendWhenEmpty: (enabled: boolean) => setNotifySendWhenEmpty(requireUid(), enabled),
    setWeeklyEnabled: (enabled: boolean) => setWeeklyEnabled(requireUid(), enabled),
  };
}
