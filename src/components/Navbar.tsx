import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.js";
import { useTheme } from "../contexts/ThemeContext.js";
import { Link2, Sun, Moon, LogOut, BarChart3, UploadCloud, LayoutDashboard, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeClass = (path: string) => {
    return location.pathname === path
      ? "text-indigo-500 dark:text-indigo-400 font-semibold"
      : "text-slate-600 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors";
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-white/10 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link id="nav-logo" to="/" className="flex items-center gap-2 group">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Link2 className="w-5 h-5 truncate" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-indigo-300 bg-clip-text text-transparent">
                Nano Link
              </span>
            </Link>
          </div>

          {/* Navigation Links (Desktop) */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-6">
              <Link id="nav-dash" to="/dashboard" className={`flex items-center gap-1.5 text-sm ${activeClass("/dashboard")}`}>
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link id="nav-analytics" to="/analytics" className={`flex items-center gap-1.5 text-sm ${activeClass("/analytics")}`}>
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </Link>
              <Link id="nav-bulk" to="/bulk" className={`flex items-center gap-1.5 text-sm ${activeClass("/bulk")}`}>
                <UploadCloud className="w-4 h-4" />
                <span>Bulk Upload</span>
              </Link>
            </div>
          )}

          {/* Settings / Auth Control Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              id="theme-toggle"
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Logged in as</p>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{user?.name}</p>
                </div>
                <button
                  id="nav-logout"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 dark:hover:bg-rose-950/40 border border-rose-200/50 dark:border-rose-500/20 rounded-xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  id="nav-login"
                  to="/login"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Login
                </Link>
                <Link
                  id="nav-signup"
                  to="/signup"
                  className="text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 border border-indigo-700 shadow-md shadow-indigo-600/10 px-4 py-2 rounded-xl transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
            >
              {theme === "dark" ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Links Overlay */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/50 dark:border-white/10 bg-white/95 dark:bg-slate-950/95 backdrop-blur-lg px-4 py-4 space-y-3">
          {isAuthenticated ? (
            <>
              <div className="pb-3 border-b border-slate-200 dark:border-white/10">
                <p className="text-xs text-slate-400 dark:text-slate-500">Logged in as</p>
                <p className="text-base font-medium text-slate-800 dark:text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 py-2 text-sm ${activeClass("/dashboard")}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/analytics"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 py-2 text-sm ${activeClass("/analytics")}`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </Link>
              <Link
                to="/bulk"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 py-2 text-sm ${activeClass("/bulk")}`}
              >
                <UploadCloud className="w-4 h-4" />
                <span>Bulk Upload</span>
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2 w-full text-left py-2 text-sm text-rose-600 dark:text-rose-400 hover:text-rose-500 font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white py-2 text-center border border-transparent hover:border-slate-200 dark:hover:border-white/10 rounded-xl"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-center text-white bg-indigo-600 hover:bg-indigo-505 py-2.5 rounded-xl block shadow-lg shadow-indigo-600/10"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
export default Navbar;
