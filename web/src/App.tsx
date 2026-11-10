import { AuthGate } from "./components/auth/AuthGate";
import { AuthProvider } from "./context/AuthContext";
import { CategoryFilterProvider } from "./context/CategoryFilterContext";
import { DataProvider } from "./context/DataContext";
import { MainScreen } from "./pages/MainScreen";

function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <CategoryFilterProvider>
          <DataProvider>
            <MainScreen />
          </DataProvider>
        </CategoryFilterProvider>
      </AuthGate>
    </AuthProvider>
  );
}

export default App;
