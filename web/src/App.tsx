import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthGate } from "./components/auth/AuthGate";
import { AuthProvider } from "./context/AuthContext";
import { CategoryFilterProvider } from "./context/CategoryFilterContext";
import { DataProvider } from "./context/DataContext";
import { TodayProvider } from "./context/TodayContext";
import { MainScreen } from "./pages/MainScreen";
import { WeeklyPreviewScreen } from "./pages/WeeklyPreviewScreen";
import { RoutineManagerScreen } from "./pages/RoutineManagerScreen";
import { SettingsScreen } from "./pages/SettingsScreen";

function App() {
  return (
    <TodayProvider>
      <AuthProvider>
        <AuthGate>
          <CategoryFilterProvider>
            <DataProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<MainScreen />} />
                  <Route path="/weekly" element={<WeeklyPreviewScreen />} />
                  <Route path="/routines" element={<RoutineManagerScreen />} />
                  <Route path="/settings" element={<SettingsScreen />} />
                </Routes>
              </BrowserRouter>
            </DataProvider>
          </CategoryFilterProvider>
        </AuthGate>
      </AuthProvider>
    </TodayProvider>
  );
}

export default App;
