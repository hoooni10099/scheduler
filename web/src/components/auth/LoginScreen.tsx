import { useAuth } from "../../context/useAuth";

export function LoginScreen() {
  const { signInWithGoogle, staleSessionSignedOut } = useAuth();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-white">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900">스케줄 관리</h1>
        <p className="mt-2 text-sm text-gray-500">일정, 할 일, 루틴을 한곳에서 관리하세요.</p>
      </div>
      {staleSessionSignedOut && (
        <p className="max-w-xs rounded-md bg-amber-50 px-3 py-2 text-center text-xs text-amber-700">
          이전 로그인 정보가 만료돼 로그아웃됐어요 (에뮬레이터를 재시작하면 생길 수 있어요). 다시 로그인해 주세요.
        </p>
      )}
      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className="flex items-center gap-2 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
      >
        Google로 로그인
      </button>
    </div>
  );
}
