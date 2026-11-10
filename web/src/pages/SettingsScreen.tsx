import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../hooks/useSettings";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center justify-between py-2 text-sm text-gray-700">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** PRD 설정 화면: 알림 토글만 — 카카오톡 연결은 다음 단계에서 구현. */
export function SettingsScreen() {
  const { settings, setNotifyEnabled, setNotifySendWhenEmpty, setWeeklyEnabled } = useSettings();
  const { user, signOutUser } = useAuth();

  return (
    <div className="mx-auto max-w-md p-6">
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" className="text-sm text-gray-400 hover:text-gray-600">
          ← 메인으로
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">설정</h1>
      </div>

      <section className="mb-5 rounded border border-gray-200 p-3">
        <h2 className="mb-1 text-sm font-medium text-gray-900">카카오톡 연결</h2>
        <p className="mb-2 text-xs text-gray-400">다음 단계에서 제공될 예정이에요.</p>
        <button type="button" disabled className="w-full rounded border border-gray-200 py-1.5 text-sm text-gray-400">
          카카오톡 연결 (준비 중)
        </button>
      </section>

      <section className="mb-5 divide-y divide-gray-100 rounded border border-gray-200 px-3">
        <Toggle checked={settings.notify.enabled} onChange={(v) => void setNotifyEnabled(v)} label="아침 알림" />
        <Toggle checked={settings.notify.sendWhenEmpty} onChange={(v) => void setNotifySendWhenEmpty(v)} label="일정 없는 날도 발송" />
        <Toggle checked={settings.weekly.enabled} onChange={(v) => void setWeeklyEnabled(v)} label="주간 미리보기" />
      </section>

      <section className="mb-5">
        <button type="button" disabled className="w-full rounded border border-gray-200 py-1.5 text-sm text-gray-400">
          지금 테스트 발송 (준비 중)
        </button>
      </section>

      <section className="border-t border-gray-100 pt-4">
        <p className="mb-2 text-sm text-gray-500">{user?.displayName ?? user?.email}</p>
        <button type="button" onClick={() => void signOutUser()} className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
          로그아웃
        </button>
      </section>
    </div>
  );
}
