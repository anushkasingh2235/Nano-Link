export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Link {
  id: string;
  shortCode: string;
  originalUrl: string;
  alias?: string;
  expiresAt?: string;
  isActive: boolean;
  clicks: number;
  userId: string;
  createdAt: string;
}

export interface AnalyticsRecord {
  id: string;
  linkId: string;
  browser?: string;
  os?: string;
  device?: string;
  country?: string;
  city?: string;
  referrer?: string;
  clickedAt: string;
}

export interface OverviewStats {
  totalLinks: number;
  totalClicks: number;
  activeLinks: number;
  avgDailyHits: number;
  timeline: { date: string; clicks: number }[];
  browsers: { name: string; value: number }[];
  os: { name: string; value: number }[];
  devices: { name: string; value: number }[];
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
