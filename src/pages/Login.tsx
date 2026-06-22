import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.js";
import { useToast } from "../contexts/ToastContext.js";
import { Mail, Lock, Eye, EyeOff, LogIn, Link2 } from "lucide-react";

export function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if session had previously expired
  const isExpired = params.get("expired") === "true";
  React.useEffect(() => {
    if (isExpired) {
      showToast("Your session has expired. Please log in again.", "warning");
    }
  }, [isExpired, showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast("Please fill in all credentials.", "warning");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      // login method triggers success toast automatically
      navigate("/dashboard");
    } catch (err: any) {
      // Error toaster is managed within Context automatically
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm rounded-3xl bg-white/70 dark:bg-[#0f0f1d]/75 border border-slate-200/55 dark:border-white/10 shadow-2xl p-8 backdrop-blur-xl animate-fade-in">
      {/* Brand Icon */}
      <div className="flex flex-col items-center text-center">
        <Link to="/" className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-xl shadow-indigo-500/20 mb-4 hover:scale-105 transition-transform">
          <Link2 className="w-6 h-6" />
        </Link>
        <h2 className="font-display font-bold text-2xl tracking-tight text-slate-950 dark:text-white">
          Welcome back
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Enter your credentials to control your shortened asset pipelines.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
            Registered Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="login-email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-205 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-505 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-sans"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase">
              Secure Account Password
            </label>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-205 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-505 hover:border-slate-305 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-sans"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          id="login-submit"
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-505 shadow-lg shadow-indigo-600/20 disabled:bg-indigo-500/50 disabled:cursor-not-allowed transition-all"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>Sign in to Account</span>
            </>
          )}
        </button>
      </form>

      {/* Footer link toggle */}
      <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        New to Nano Link?{" "}
        <Link to="/signup" className="font-semibold text-indigo-505 dark:text-indigo-405 hover:underline pl-0.5">
          Create free account
        </Link>
      </div>
    </div>
  );
}
export default Login;
