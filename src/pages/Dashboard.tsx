import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLinks } from "../hooks/useLinks.js";
import { useAnalytics } from "../hooks/useAnalytics.js";
import { StatsCard } from "../components/StatsCard.js";
import { CreateLinkModal } from "../components/CreateLinkModal.js";
import { QRModal } from "../components/QRModal.js";
import { useToast } from "../contexts/ToastContext.js";
import {
  Link2,
  Trash2,
  Copy,
  QrCode,
  BarChart3,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Activity,
  AlertCircle,
  TrendingUp,
  CheckCircle,
  HelpCircle,
  XCircle,
  X
} from "lucide-react";

export function Dashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    links,
    totalCount,
    page,
    totalPages,
    search,
    setSearch,
    active,
    setActive,
    isLoading: linksLoading,
    createLink,
    updateLink,
    deleteLink,
    setPage,
    refresh: refreshLinks,
  } = useLinks();

  const {
    overview,
    isLoading: statsLoading,
    refresh: refreshStats,
  } = useAnalytics();

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedQRLinkId, setSelectedQRLinkId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);

  const handleCopy = async (id: string, code: string) => {
    const rootUrl = process.env.APP_URL || window.location.origin;
    const shortUrl = `${rootUrl}/${code}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      showToast("Shortened URL copied to clipboard!", "success");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast("Failed to copy URL to clipboard.", "error");
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateLink(id, { isActive: !currentStatus });
    } catch {
      // toast is already fired in useLinks
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLink(id);
      refreshStats();
    } catch (err) {
      // handled in hook
    } finally {
      setDeletingLinkId(null);
    }
  };

  const rootUrl = process.env.APP_URL || window.location.origin;

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Header Segment */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
            Link Center Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build branded short slugs, analyze click triggers, and export QR assets.
          </p>
        </div>

        {/* Primary Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              refreshLinks();
              refreshStats();
              showToast("Refreshing pipeline metrics...", "info");
            }}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white icon-btn-aesthetic"
            title="Refresh database entries"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button
            id="create-link-btn"
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-650 hover:bg-indigo-600 rounded-xl shadow-md shadow-indigo-650/15 group btn-aesthetic"
          >
            <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Shorten New Link</span>
          </button>
        </div>
      </div>

      {/* 2. Stats Section Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          id="stat-total-links"
          title="Total Link Assets"
          value={statsLoading ? "..." : overview?.totalLinks ?? 0}
          subtitle="Managed active redirects"
          icon={Link2}
        />
        <StatsCard
          id="stat-total-clicks"
          title="Total Redirect Hits"
          value={statsLoading ? "..." : overview?.totalClicks ?? 0}
          subtitle="Aggregated traffic clicks"
          icon={Activity}
          trend={{ value: "+12.4%", type: "positive" }}
        />
        <StatsCard
          id="stat-active-links"
          title="Active Slugs"
          value={statsLoading ? "..." : overview?.activeLinks ?? 0}
          subtitle="Active destination paths"
          icon={CheckCircle}
        />
        <StatsCard
          id="stat-avg-hits"
          title="Avg Daily Frequency"
          value={statsLoading ? "..." : (overview?.avgDailyHits ?? 0) + " /d"}
          subtitle="Estimated activity frequency"
          icon={TrendingUp}
        />
      </div>

      {/* 3. Filtering Section Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/55 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        {/* Search Input Box */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="search-links"
            type="text"
            placeholder="Search links, aliases, destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-150 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white placeholder-slate-400 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all sm:text-sm input-aesthetic"
          />
        </div>

        {/* Status filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 font-mono tracking-wider uppercase">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter</span>
          </div>

          <div className="relative flex items-center">
            <select
              id="filter-active"
              value={active}
              onChange={(e) => setActive(e.target.value)}
              className="pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/40 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium transition-colors cursor-pointer input-aesthetic appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
            <div className="absolute right-2.5 pointer-events-none text-indigo-505 dark:text-indigo-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>

          {/* Quick Clear filters */}
          {(search || active) && (
            <button
              onClick={() => {
                setSearch("");
                setActive("");
              }}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-200 dark:hover:border-rose-500/20 rounded-xl btn-aesthetic-secondary"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Link listings container */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-white/10 bg-white dark:bg-slate-905/30 overflow-hidden shadow-sm">
        {linksLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-indigo-550/30 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-400">Loading redirection matrices...</p>
          </div>
        ) : links.length === 0 ? (
          <div className="py-20 text-center max-w-sm mx-auto">
            <div className="p-3 w-fit mx-auto rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-600 mb-4 border border-slate-200/50 dark:border-white/5">
              <Link2 className="w-8 h-8 truncate" />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              No link assets found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              {search || active
                ? "There are no shortened links matching your active search credentials."
                : "Your link console is currently empty. Shorten a link to build your first tracker!"}
            </p>
            {!search && !active && (
              <button
                onClick={() => setCreateOpen(true)}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-650 hover:bg-indigo-600 border border-indigo-755/20 shadow-md rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Link</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-950/40 border-b border-slate-200/50 dark:border-white/10">
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase">
                    Asset Domain Shortcode
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase">
                    Original Destination URL
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-550 dark:text-slate-400 font-mono tracking-wider uppercase text-center">
                    Clicks
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase text-center">
                    Status
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase">
                    Expiration
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-550 dark:text-slate-400 font-mono tracking-wider uppercase text-right">
                    Control Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
                {links.map((link) => {
                  const hasExpired = link.expiresAt && new Date(link.expiresAt) < new Date();
                  const isLinkActive = link.isActive && !hasExpired;

                  return (
                    <tr
                      key={link.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors duration-150 group"
                    >
                      {/* Shortcode URL */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                            /{link.shortCode}
                          </span>
                          <a
                            href={`${rootUrl}/${link.shortCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all opacity-0 group-hover:opacity-100"
                            title="Test shortener redirect"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Original URL (Truncated) */}
                      <td className="p-4 max-w-[280px]">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-250 truncate font-mono">
                          {link.originalUrl}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-tight block">
                          created {new Date(link.createdAt).toLocaleDateString()}
                        </p>
                      </td>

                      {/* Clicks counter */}
                      <td className="p-4 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-lg text-xs font-bold font-mono bg-slate-10- dark:bg-white/5 text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-white/5">
                          {link.clicks}
                        </span>
                      </td>

                      {/* Activation Status Toggle */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(link.id, link.isActive)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border btn-aesthetic-secondary ${
                            isLinkActive
                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-300/30 hover:bg-emerald-100"
                              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border-rose-300/30 hover:bg-rose-100"
                          }`}
                          title={isLinkActive ? "Deactivate link redirector" : "Activate link redirector"}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isLinkActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                          <span>{isLinkActive ? "Active" : hasExpired ? "Expired" : "Suspended"}</span>
                        </button>
                      </td>

                      {/* Expiration date */}
                      <td className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 font-mono">
                        {link.expiresAt ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{new Date(link.expiresAt).toLocaleDateString()}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-550 italic uppercase tracking-wider font-sans">
                            Permanent
                          </span>
                        )}
                      </td>

                      {/* Action buttons row */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Copy Link Button */}
                          <button
                            onClick={() => handleCopy(link.id, link.shortCode)}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-450 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:text-indigo-650 dark:hover:text-indigo-400 icon-btn-aesthetic"
                            title="Copy short path"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          {/* QR Asset Modal Button */}
                          <button
                            onClick={() => setSelectedQRLinkId(link.id)}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-450 hover:bg-indigo-95/30 dark:hover:bg-indigo-950/35 hover:text-indigo-650 dark:hover:text-indigo-400 icon-btn-aesthetic"
                            title="Generate QR code"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>

                          {/* Analytics Routing button */}
                          <button
                            onClick={() => navigate(`/analytics?linkId=${link.id}`)}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-450 hover:bg-indigo-95/30 dark:hover:bg-indigo-950/35 hover:text-indigo-650 dark:hover:text-indigo-400 icon-btn-aesthetic"
                            title="Inspect redirects analytics"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </button>

                          {/* Delete Link asset */}
                          <button
                            onClick={() => setDeletingLinkId(link.id)}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-450 hover:bg-rose-50 dark:hover:bg-rose-955/30 hover:text-rose-650 dark:hover:text-rose-455 icon-btn-aesthetic"
                            title="Wipe link asset"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Pagination Footer controls */}
        {!linksLoading && links.length > 0 && totalPages > 1 && (
          <div className="p-4 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200/50 dark:border-white/10 flex items-center justify-between font-sans">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Total {totalCount} assets listed
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="p-2 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-slate-500 icon-btn-aesthetic"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl font-mono">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="p-2 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-slate-550 icon-btn-aesthetic"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 6. Form/QR popup triggers */}
      <CreateLinkModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={createLink}
      />

      <QRModal
        linkId={selectedQRLinkId ?? ""}
        isOpen={!!selectedQRLinkId}
        onClose={() => setSelectedQRLinkId(null)}
      />

      {/* 7. Delete confirmation popup (Safe & secure inside layout iframe) */}
      {deletingLinkId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 dark:text-white font-display">
                  Wipe Link Asset?
                </h3>
              </div>
              <button
                onClick={() => setDeletingLinkId(null)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/15 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
                Are you absolutely sure you want to permanently delete this shortened link prefix? All historical redirect tracking, geo-analytics, and corresponding QR-codes will be wiped out instantly.
              </p>
              <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl text-xs text-rose-600 dark:text-rose-400 font-mono">
                Warning: This action is irreversible.
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-6 border-t border-slate-100 dark:border-white/5 bg-slate-50/70 dark:bg-slate-900/20">
              <button
                type="button"
                onClick={() => setDeletingLinkId(null)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 transition-all text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingLinkId)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/15 btn-aesthetic text-center"
              >
                Yes, Wipe Asset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Dashboard;
