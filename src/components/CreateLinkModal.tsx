import React, { useState } from "react";
import { X, Link2, Calendar, ShieldAlert, Plus, HelpCircle } from "lucide-react";
import { useToast } from "../contexts/ToastContext.js";

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: { originalUrl: string; alias?: string; expiresAt?: string }) => Promise<any>;
}

export function CreateLinkModal({ isOpen, onClose, onCreate }: CreateLinkModalProps) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!originalUrl) {
      showToast("Destination URL is required.", "warning");
      return;
    }

    try {
      new URL(originalUrl); // URL syntax checker
    } catch {
      showToast("Invalid URL. Ensure you prefix with http:// or https:// (e.g. https://google.com)", "error");
      return;
    }

    if (alias) {
      const aliasCleaned = alias.trim();
      if (!/^[a-zA-Z0-9-_]+$/.test(aliasCleaned)) {
        showToast("Alias can only contain letters, numbers, dashes and underscores.", "warning");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        originalUrl: originalUrl.trim(),
        alias: alias.trim() || undefined,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      });
      
      // Clear form
      setOriginalUrl("");
      setAlias("");
      setExpiresAt("");
      onClose();
    } catch (err) {
      // Error is caught and toaster notification fired inside onCreate
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
              <Plus className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white font-display">
              Shorten New URL Link
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/15 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Destination URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
              Long link Destination URL *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Link2 className="w-5 h-5" />
              </div>
              <input
                id="originalUrl"
                type="text"
                placeholder="https://example.com/deep/path/to/product?ref=nanolink"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-955/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm input-aesthetic"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Custom Alias */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
                Custom Alias (Optional)
              </label>
              <div className="relative">
                <input
                  id="alias"
                  type="text"
                  placeholder="marketing-2026"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-955/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-505 hover:border-slate-305 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm input-aesthetic"
                />
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block leading-normal">
                Alphanumeric characters, dashes, and underscores only.
              </span>
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1.5">
                Expiration (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  id="expiresAt"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white placeholder-slate-400 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm input-aesthetic"
                />
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block leading-normal">
                Link will automatically expire after this day.
              </span>
            </div>
          </div>

          <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-500/10 rounded-xl flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-indigo-700 dark:text-indigo-300 leading-normal font-sans">
              Dynamic tracking assets will automatically monitor browser type, OS client platforms, referral domains, and approximate geography for every single user redirect click.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-400 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-950 btn-aesthetic-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-505 disabled:bg-indigo-500/50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/15 btn-aesthetic text-center"
            >
              {isSubmitting ? "Generating..." : "Assemble Short Link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default CreateLinkModal;
