import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./contexts/ToastContext.js";
import { ThemeProvider } from "./contexts/ThemeContext.js";
import { AuthProvider } from "./contexts/AuthContext.js";

// Layout frames
import { AuthLayout } from "./layouts/AuthLayout.js";
import { DashboardLayout } from "./layouts/DashboardLayout.js";

// Page modules
import { LandingPage } from "./pages/LandingPage.js";
import { Login } from "./pages/Login.js";
import { Signup } from "./pages/Signup.js";
import { Dashboard } from "./pages/Dashboard.js";
import { Analytics } from "./pages/Analytics.js";
import { BulkUpload } from "./pages/BulkUpload.js";
import { FallbackPage } from "./pages/FallbackPage.js";

export default function App() {
  return (
    <ToastProvider>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Views */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/fallback" element={<FallbackPage />} />

              {/* Guest Only Login / Register Views */}
              <Route
                path="/login"
                element={
                  <AuthLayout>
                    <Login />
                  </AuthLayout>
                }
              />
              <Route
                path="/signup"
                element={
                  <AuthLayout>
                    <Signup />
                  </AuthLayout>
                }
              />

              {/* Secure Dashboard Workspace Views */}
              <Route
                path="/dashboard"
                element={
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                }
              />
              <Route
                path="/analytics"
                element={
                  <DashboardLayout>
                    <Analytics />
                  </DashboardLayout>
                }
              />
              <Route
                path="/bulk"
                element={
                  <DashboardLayout>
                    <BulkUpload />
                  </DashboardLayout>
                }
              />

              {/* Fallback routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}
