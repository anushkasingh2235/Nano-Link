import { api } from "../lib/axios.js";
import { OverviewStats, AnalyticsRecord } from "../types/index.js";

export const AnalyticsService = {
  async getOverview(): Promise<OverviewStats> {
    const { data } = await api.get("/analytics/overview");
    return data;
  },

  async getLinkAnalytics(linkId: string): Promise<{
    clicksCount: number;
    records: AnalyticsRecord[];
  }> {
    const { data } = await api.get(`/analytics/${linkId}`);
    return data;
  },

  async getDailyTimeline(linkId: string): Promise<{ date: string; clicks: number }[]> {
    const { data } = await api.get(`/analytics/${linkId}/daily`);
    return data;
  },

  async getDevicesStats(linkId: string): Promise<{
    browsers: { name: string; value: number }[];
    os: { name: string; value: number }[];
    devices: { name: string; value: number }[];
  }> {
    const { data } = await api.get(`/analytics/${linkId}/devices`);
    return data;
  },
};
export default AnalyticsService;
