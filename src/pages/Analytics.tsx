import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAnalytics } from "../hooks/useAnalytics.js";
import { useLinks } from "../hooks/useLinks.js";
import { StatsCard } from "../components/StatsCard.js";
import { useToast } from "../contexts/ToastContext.js";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from "recharts";
import {
  BarChart3,
  Calendar,
  Layers,
  Laptop,
  Compass,
  ArrowLeft,
  RefreshCw,
  TrendingUp,
  Inbox,
  Filter,
  ChevronDown
} from "lucide-react";

const COLORS = ["#6366f1", "#a855f7", "#3b82f6", "#10b981", "#f59e0b", "#ec4899"];

export function Analytics() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Selected linkId defaults to "all" (Global Console view)
  const selectedLinkId = params.get("linkId") || "all";

  // Fetch full statistics
  const {
    timeline,
    devicesStats,
    detailedRecords,
    clicksCount,
    isLoading,
    refresh,
  } = useAnalytics(selectedLinkId);

  // Fetch list of links for selector dropdown
  const { links, isLoading: linksLoading } = useLinks();

  const handleLinkChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "all") {
      params.delete("linkId");
    } else {
      params.set("linkId", val);
    }
    setParams(params);
  };

  const getTopItemName = (list?: { name: string; value: number }[]) => {
    if (!list || list.length === 0) return "None";
    const sorted = [...list].sort((a, b) => b.value - a.value);
    return sorted[0].name;
  };

  const totalDevicesGroupCount = devicesStats?.devices.length || 0;

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Header Segment */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-1 px-2.5 text-xs font-semibold rounded-lg border border-slate-250 dark:border-white/10 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 btn-aesthetic-secondary"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Back</span>
            </button>
            <span className="text-xs text-slate-400 dark:text-slate-505 font-mono">/ statistics reports</span>
          </div>

          <h1 className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
            Audited Redirect Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time graphical breakdowns of referral sources, browser software, and device platforms.
          </p>
        </div>

        {/* Dropdown controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => {
              refresh();
              showToast("Refreshing charts...", "info");
            }}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors flex-shrink-0 icon-btn-aesthetic"
            title="Refresh database records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <div className="relative w-full md:w-72 flex items-center">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 z-10">
              <Filter className="w-4 h-4" />
            </div>
            <select
              id="analytics-link-selector"
              value={selectedLinkId}
              onChange={handleLinkChange}
              className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:ring-2 focus:ring-indigo-550 font-semibold cursor-pointer shadow-sm transition-all input-aesthetic appearance-none"
            >
              <option value="all">📊 All Redirect Assets (Combined)</option>
              {links.map((link) => (
                <option key={link.id} value={link.id}>
                  /{link.shortCode} → {link.originalUrl.substring(0, 30)}...
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 pointer-events-none text-indigo-505 dark:text-indigo-400 z-10">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-400 font-mono">Synthesizing chart aggregates...</p>
        </div>
      ) : (
        <>
          {/* 2. Highlights Board */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <StatsCard
              id="overview-clicks"
              title="Target Redirect Hits"
              value={clicksCount}
              subtitle="Accumulated tracked clicks"
              icon={TrendingUp}
            />
            <StatsCard
              id="overview-browser"
              title="Primary Browser Client"
              value={getTopItemName(devicesStats?.browsers)}
              subtitle="Most popular rendering engine"
              icon={Compass}
            />
            <StatsCard
              id="overview-devices"
              title="Active User platforms"
              value={getTopItemName(devicesStats?.devices)}
              subtitle="Dominant client device size"
              icon={Laptop}
            />
          </div>

          {timeline.length === 0 ? (
            /* Empty state placeholder */
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-250 dark:border-white/10 shadow-sm max-w-md mx-auto">
              <Inbox className="w-8 h-8 text-slate-400 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-base text-slate-800 dark:text-white">
                No telemetry recorded yet
              </h3>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                This short link hasn't received any clicks yet. Share the shortened link address to start recording device analytics!
              </p>
            </div>
          ) : (
            <>
              {/* 3. Primary click timeline area chart */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/10 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white tracking-tight">
                    Daily Click Activity Timeline
                  </h3>
                  <div className="flex items-center gap-1 text-slate-400 text-xs font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Last 14 days</span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        dy={8}
                        fontFamily="monospace"
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                        family="monospace"
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#0f172a",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                          fontSize: "12px",
                          color: "#fff",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="clicks"
                        stroke="#6366f1"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorClicks)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 4. Sub charts grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Browser breakdown Pie Chart */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/10 shadow-sm flex flex-col justify-between">
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white tracking-tight mb-4">
                    Browser User-Agents
                  </h3>
                  
                  <div className="h-64 w-full relative flex items-center justify-center">
                    {devicesStats?.browsers && devicesStats.browsers.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={devicesStats.browsers}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={4}
                          >
                            {devicesStats.browsers.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              background: "#0f172a",
                              border: "none",
                              borderRadius: "8px",
                              fontSize: "11px",
                              color: "#fff",
                            }}
                          />
                          <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            iconSize={8}
                            wrapperStyle={{ fontSize: "11px", fontFamily: "monospace" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-sm text-slate-400">Loading metrics...</p>
                    )}
                  </div>
                </div>

                {/* Operating Systems Bar Charts */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/10 shadow-sm flex flex-col justify-between">
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white tracking-tight mb-4">
                    Operating Systems (OS)
                  </h3>

                  <div className="h-64 w-full">
                    {devicesStats?.os && devicesStats.os.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={devicesStats.os} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                          <XAxis
                            dataKey="name"
                            stroke="#64748b"
                            fontSize={10}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            fontSize={10}
                            axisLine={false}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip
                            contentStyle={{
                              background: "#0f172a",
                              border: "none",
                              borderRadius: "8px",
                              fontSize: "11px",
                              color: "#fff",
                            }}
                          />
                          <Bar dataKey="value" fill="#a855f7" radius={[10, 10, 0, 0]} barSize={32} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-sm text-slate-400">Loading metrics...</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 5. Device Form Factors list */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/55 dark:border-white/10 shadow-sm">
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-white tracking-tight mb-4 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-indigo-400" />
                  <span>Device Form Factor Classifications</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {["Desktop", "Mobile", "Tablet"].map((deviceClass) => {
                    const match = devicesStats?.devices.find(d => d.name.toLowerCase() === deviceClass.toLowerCase());
                    const value = match ? match.value : 0;
                    const pct = clicksCount > 0 ? Math.round((value / clicksCount) * 100) : 0;

                    return (
                      <div
                        key={deviceClass}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-white/5"
                      >
                        <p className="text-xs text-slate-450 dark:text-slate-500 font-mono tracking-wider uppercase font-semibold">
                          {deviceClass} Class
                        </p>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-2xl font-bold text-slate-900 dark:text-white">{value}</span>
                          <span className="text-xs text-slate-400 dark:text-indigo-400 font-mono">({pct}%)</span>
                        </div>
                        {/* Custom visual progress block bar */}
                        <div className="mt-3 w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 dark:bg-indigo-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
export default Analytics;
