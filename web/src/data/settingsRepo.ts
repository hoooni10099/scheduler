import { doc, getDoc, onSnapshot, setDoc, updateDoc, type Unsubscribe } from "firebase/firestore";
import type { SettingsDoc } from "@schedule-app/shared";
import { db } from "../firebase";

export const DEFAULT_SETTINGS: SettingsDoc = {
  timezone: "Asia/Seoul",
  notify: { enabled: true, time: "07:00", sendWhenEmpty: true },
  weekly: { enabled: true },
  kakao: { connected: false, lastResult: "" },
};

function settingsDocRef(uid: string) {
  return doc(db, "users", uid);
}

/** Creates the users/{uid} settings document with defaults, only if it doesn't exist yet. */
export async function ensureSettingsDoc(uid: string): Promise<void> {
  const snapshot = await getDoc(settingsDocRef(uid));
  if (!snapshot.exists()) {
    await setDoc(settingsDocRef(uid), DEFAULT_SETTINGS);
  }
}

export function subscribeSettings(uid: string, onChange: (settings: SettingsDoc) => void): Unsubscribe {
  return onSnapshot(settingsDocRef(uid), (snapshot) => {
    onChange(snapshot.exists() ? (snapshot.data() as SettingsDoc) : DEFAULT_SETTINGS);
  });
}

export async function setNotifyEnabled(uid: string, enabled: boolean): Promise<void> {
  await updateDoc(settingsDocRef(uid), { "notify.enabled": enabled });
}

export async function setNotifySendWhenEmpty(uid: string, sendWhenEmpty: boolean): Promise<void> {
  await updateDoc(settingsDocRef(uid), { "notify.sendWhenEmpty": sendWhenEmpty });
}

export async function setWeeklyEnabled(uid: string, enabled: boolean): Promise<void> {
  await updateDoc(settingsDocRef(uid), { "weekly.enabled": enabled });
}
