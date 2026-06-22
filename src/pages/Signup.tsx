import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.js";
import { useToast } from "../contexts/ToastContext.js";
import { Mail, Lock, Eye, EyeOff, UserPlus, Link2, User } from "lucide-react";

export function Signup() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast("All fields are strictly required.", "warning");
      return;
    }

    if (password.length < 6) {
      showToast("Password must be at least 6 characters.", "warning");
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      // Success toast is managed in AuthContext registration
      navigate("/dashboard");
    } catch (err) {
      // Error is caught and processed in Context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm rounded-3xl bg-white/70 dark:bg-[#0f0f1d]/75 border border-slate-200/55 dark:border-white/10 shadow-2xl p-8 backdrop-blur-xl animate-fade-in font-sans">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center">
        <Link to="/" className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-xl shadow-indigo-505/20 mb-4 hover:scale-105 transition-transform">
          <Link2 className="w-6 h-6" />
        </Link>
        <h2 className="font-display font-bold text-2xl tracking-tight text-slate-950 dark:text-white">
          Create platform account
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Sign up to access custom short alias mapping constraints.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
            Full Human Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              id="signup-name"
              type="text"
              placeholder="Elon Musk"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-205 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-955 or dark:text-white placeholder-slate-400 dark:placeholder-slate-505 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
            Primary Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="signup-email"
              type="email"
              placeholder="elon@spacex.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-205 dark:border-white/10 bg-slate-50 dark:bg-slate-955/40 text-slate-955 dark:text-white placeholder-slate-400 dark:placeholder-slate-505 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
            Choose Account Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-205 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-955 dark:text-white placeholder-slate-400 dark:placeholder-slate-550 hover:border-slate-305 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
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

        {/* Action Button */}
        <button
          id="signup-submit"
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-505 shadow-lg shadow-indigo-600/20 disabled:bg-indigo-500/50 disabled:cursor-not-allowed transition-all pt-2.5 mt-2"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Create Free Account</span>
            </>
          )}
        </button>
      </form>

      {/* Footer login link toggle */}
      <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-indigo-505 dark:text-indigo-405 hover:underline pl-0.5">
          Sign In
        </Link>
      </div>
    </div>
  );
}
export default Signup;
