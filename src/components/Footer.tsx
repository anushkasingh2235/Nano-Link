import { Link2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/50 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 py-8 transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo and Credits */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500">
            <Link2 className="w-4 h-4" />
          </div>
          <span className="font-display font-semibold text-sm tracking-tight text-slate-700 dark:text-slate-300">
            Nano Link
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            © {new Date().getFullYear()} Nano Link Inc.
          </span>
        </div>

        {/* Humility footer links (No fake statuses, just neat useful tags) */}
        <div className="flex items-center gap-6 text-xs text-slate-400 dark:text-slate-500 font-mono">
          <span>Enterprise Shortener</span>
          <span>•</span>
          <span>Dynamic QR Codes</span>
          <span>•</span>
          <span>Audited Metrics</span>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
