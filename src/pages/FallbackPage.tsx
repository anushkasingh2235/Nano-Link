import React from "react";
import { useSearchParams, Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Link2, Hourglass, ShieldAlert } from "lucide-react";

export function FallbackPage() {
  const [params] = useSearchParams();
  const reason = params.get("reason") || "not_found";
  const code = params.get("code") || "unknown";

  let title = "URL Link Not Found";
  let desc = `The shortened link "/${code}" does not exist on our servers. Double check for key typos and try again.`;
  let Icon = AlertCircle;
  let iconTheme = "text-rose-500 bg-rose-50 dark:bg-rose-950/30";

  if (reason === "expired") {
    title = "This Short Link has Expired";
    desc = `The campaign link "/${code}" was set to terminate after a specified expiration date by its owner, and is no longer active.`;
    Icon = Hourglass;
    iconTheme = "text-amber-500 bg-amber-50 dark:bg-amber-955/30";
  } else if (reason === "inactive") {
    title = "Link Setup Is Currently Suspended";
    desc = `The shortener slug "/${code}" has been temporarily deactivated or suspended by its owner.`;
    Icon = ShieldAlert;
    iconTheme = "text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30";
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-slate-50 dark:bg-[#0f0f1a] px-4 font-sans text-center transition-colors">
      <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl animate-fade-in space-y-6">
        {/* Top visual */}
        <div className={`p-4 mx-auto w-fit rounded-2xl ${iconTheme}`}>
          <Icon className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold font-display text-slate-950 dark:text-white tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-mono">
            {desc}
          </p>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row gap-3">
          <Link
            to="/"
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-white/15 text-slate-655 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/20 hover:bg-slate-100 transition-all font-sans"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go to Homepage</span>
          </Link>
          <Link
            to="/login"
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-505 shadow-md shadow-indigo-600/10 transition-all font-sans"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Shorten my own URLs</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
export default FallbackPage;
