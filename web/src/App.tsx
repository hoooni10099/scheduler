import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthGate } from "./components/auth/AuthGate";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { AuthProvider } from "./context/AuthContext";
import { CategoryFilterProvider } from "./context/CategoryFilterContext";
import { DataProvider } from "./context/DataContext";
import { TodayProvider } from "./context/TodayContext";
import { MainScreen } from "./pages/MainScreen";
import { WeeklyPreviewScreen } from "./pages/WeeklyPreviewScreen";
import { RoutineManagerScreen } from "./pages/RoutineManagerScreen";
import { GoalsScreen } from "./pages/GoalsScreen";
import { SettingsScreen } from "./pages/SettingsScreen";
import { TrashScreen } from "./pages/TrashScreen";

function App() {
  return (
    <ErrorBoundary>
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
                    <Route path="/goals" element={<GoalsScreen />} />
                    <Route path="/settings" element={<SettingsScreen />} />
                    <Route path="/trash" element={<TrashScreen />} />
                  </Routes>
                </BrowserRouter>
              </DataProvider>
            </CategoryFilterProvider>
          </AuthGate>
        </AuthProvider>
      </TodayProvider>
    </ErrorBoundary>
  );
}

export default App;
