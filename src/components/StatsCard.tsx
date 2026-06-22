import React from "react";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    type: "positive" | "negative";
  };
}

export function StatsCard({ id, title, value, subtitle, icon: Icon, trend }: StatsCardProps) {
  return (
    <div
      id={id}
      className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/10 shadow-sm dark:shadow-md hover:border-indigo-500/25 dark:hover:border-indigo-500/30 transition-all duration-300"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 font-sans tracking-tight">
          {title}
        </p>
        <div className="p-2 ml-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
          <Icon className="w-5 h-5 flex-shrink-0" />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
          {value}
        </h3>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 font-mono">
            {subtitle}
          </p>
        )}

        {trend && (
          <div className="flex items-center gap-1.5 mt-2">
            <span
              className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                trend.type === "positive"
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400"
              }`}
            >
              {trend.value}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-sans">
              since yesterday
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
export default StatsCard;
