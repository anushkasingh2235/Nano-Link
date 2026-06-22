import { useState, useEffect, useCallback } from "react";
import { OverviewStats, AnalyticsRecord, Link } from "../types/index.js";
import { AnalyticsService } from "../services/analytics.service.js";
import { useToast } from "../contexts/ToastContext.js";

export function useAnalytics(selectedLinkId = "all") {
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [detailedRecords, setDetailedRecords] = useState<AnalyticsRecord[]>([]);
  const [clicksCount, setClicksCount] = useState(0);
  const [timeline, setTimeline] = useState<{ date: string; clicks: number }[]>([]);
  const [devicesStats, setDevicesStats] = useState<{
    browsers: { name: string; value: number }[];
    os: { name: string; value: number }[];
    devices: { name: string; value: number }[];
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (selectedLinkId === "all") {
        // Fetch overview
        const ov = await AnalyticsService.getOverview();
        setOverview(ov);
        setTimeline(ov.timeline);
        setDevicesStats({
          browsers: ov.browsers,
          os: ov.os,
          devices: ov.devices,
        });
        
        const details = await AnalyticsService.getLinkAnalytics("all");
        setDetailedRecords(details.records);
        setClicksCount(details.clicksCount);
      } else {
        // Fetch specific link details
        const details = await AnalyticsService.getLinkAnalytics(selectedLinkId);
        setDetailedRecords(details.records);
        setClicksCount(details.clicksCount);
        
        const tm = await AnalyticsService.getDailyTimeline(selectedLinkId);
        setTimeline(tm);

        const dv = await AnalyticsService.getDevicesStats(selectedLinkId);
        setDevicesStats(dv);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to load analytics data.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  }, [selectedLinkId, showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    overview,
    detailedRecords,
    clicksCount,
    timeline,
    devicesStats,
    isLoading,
    error,
    refresh: fetchStats,
  };
}
export default useAnalytics;
