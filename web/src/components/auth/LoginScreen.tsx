import { useAuth } from "../../context/AuthContext";

export function LoginScreen() {
  const { signInWithGoogle } = useAuth();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-white">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900">스케줄 관리</h1>
        <p className="mt-2 text-sm text-gray-500">일정, 할 일, 루틴을 한곳에서 관리하세요.</p>
      </div>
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
