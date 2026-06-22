import { Link } from "react-router-dom";
import { ParticleCanvas } from "../components/ParticleCanvas.js";
import { Navbar } from "../components/Navbar.js";
import { Footer } from "../components/Footer.js";
import { useAuth } from "../contexts/AuthContext.js";
import {
  Link2,
  BarChart3,
  QrCode,
  ShieldCheck,
  ChevronRight,
  Zap,
  Layers,
  ArrowRight
} from "lucide-react";

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col relative bg-slate-50 dark:bg-[#0f0f1a] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-hidden">
      {/* Background canvas elements */}
      <ParticleCanvas />

      {/* Global Navbar */}
      <Navbar />

      {/* Main hero segment */}
      <section className="relative z-10 flex-grow flex items-center py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Tag badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-500/20 text-indigo-650 dark:text-indigo-400 font-sans tracking-wide uppercase mx-auto animate-pulse">
            <Zap className="w-3.5 h-3.5" />
            <span>Next-Generation URL Management Platform</span>
          </div>

          <h1 className="mt-6 font-display font-bold text-4xl sm:text-6xl tracking-tight leading-tight sm:leading-none text-slate-900 dark:text-white">
            Connections made simple,{" "}
            <span className="bg-gradient-to-r from-indigo-550 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
              links made powerful
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Transform heavy, bloated, raw URLs into rich, beautiful, trackable short links. Embed custom aliases, inspect enterprise-grade device metrics, and auto-deploy QR assets with one tap.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 font-semibold text-white bg-indigo-600 hover:bg-indigo-505 border border-indigo-500 shadow-xl shadow-indigo-600/25 dark:shadow-indigo-550/20 rounded-2xl btn-aesthetic"
              >
                <span>Enter Admin Console</span>
                <ChevronRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link
                  id="landing-cta"
                  to="/signup"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 font-semibold text-white bg-indigo-600 hover:bg-indigo-505 border border-indigo-500 shadow-xl shadow-indigo-600/25 dark:shadow-indigo-550/20 rounded-2xl btn-aesthetic"
                >
                  <span>Get Started For Free</span>
                  <ArrowRight className="w-5 h-5 animate-pulse" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto flex items-center justify-center px-8 py-4 font-semibold text-slate-700 dark:text-slate-200 bg-white/40 dark:bg-white/5 hover:bg-slate-100/60 dark:hover:bg-white/10 border border-slate-250 dark:border-white/10 rounded-2xl backdrop-blur-md btn-aesthetic-secondary"
                >
                  <span>Explore Demo</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Hero Bento Features list */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 p-6 rounded-3xl bg-white/50 dark:bg-slate-900/30 backdrop-blur-md card-aesthetic">
          <div className="p-3 w-fit rounded-2xl bg-indigo-500/10 text-indigo-500 mb-5">
            <Link2 className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Custom Link Alias
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Ditch generic hashes. Stand out with branded slug aliases that build reader authority and increase CTR up to 39%.
          </p>
        </div>

        <div className="md:col-span-1 p-6 rounded-3xl bg-white/50 dark:bg-slate-900/30 backdrop-blur-md card-aesthetic">
          <div className="p-3 w-fit rounded-2xl bg-indigo-500/10 text-indigo-500 mb-5">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Dynamic Audited Metrics
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Record browser version, operating system setups, client device formats, referral hostnames, and geo-data in real-time.
          </p>
        </div>

        <div className="md:col-span-1 p-6 rounded-3xl bg-white/50 dark:bg-slate-900/30 backdrop-blur-md card-aesthetic">
          <div className="p-3 w-fit rounded-2xl bg-indigo-500/10 text-indigo-500 mb-5">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Auto QR Vector Exports
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Deploy beautiful vector QR codes with integrated high-contrast scales, perfect for physical products and menus.
          </p>
        </div>

        <div className="md:col-span-1 p-6 rounded-3xl bg-white/50 dark:bg-slate-900/30 backdrop-blur-md card-aesthetic">
          <div className="p-3 w-fit rounded-2xl bg-indigo-500/10 text-indigo-500 mb-5">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Secure Expirations
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Automate temporary campaign endpoints with built-in date-based active checkers and seamless fallbacks.
          </p>
        </div>
      </section>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
export default LandingPage;
