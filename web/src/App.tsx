import { AuthGate } from "./components/auth/AuthGate";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CategoryFilterProvider } from "./context/CategoryFilterContext";
import { DataProvider } from "./context/DataContext";

function SignedInPlaceholder() {
  const { user, signOutUser } = useAuth();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-gray-700">
      <p>{user?.displayName ?? user?.email}님, 안녕하세요.</p>
      <button
        type="button"
        onClick={() => void signOutUser()}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
      >
        로그아웃
      </button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <CategoryFilterProvider>
          <DataProvider>
            <SignedInPlaceholder />
          </DataProvider>
        </CategoryFilterProvider>
      </AuthGate>
    </AuthProvider>
  );
}

export default App;
