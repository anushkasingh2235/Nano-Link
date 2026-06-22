import * as fs from "fs";
import * as path from "path";

// Define Interfaces matching the user's Prisma models
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

export interface Link {
  id: string;
  shortCode: string;
  originalUrl: string;
  alias?: string;
  expiresAt?: string; // ISO String
  isActive: boolean;
  clicks: number;
  userId: string;
  createdAt: string;
}

export interface Analytics {
  id: string;
  linkId: string;
  browser?: string;
  os?: string;
  device?: string;
  country?: string;
  city?: string;
  referrer?: string;
  clickedAt: string; // ISO String
}

export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  expiresAt: string; // ISO String
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  links: Link[];
  analytics: Analytics[];
  refreshTokens: RefreshToken[];
}

const DB_FILE = path.join(process.cwd(), "db.json");

// In-Memory cache of the database
let dbCache: DatabaseSchema = {
  users: [],
  links: [],
  analytics: [],
  refreshTokens: [],
};

// Seed helper or initialization
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      dbCache = JSON.parse(data);
    } else {
      saveDatabase();
    }
  } catch (error) {
    console.error("Failed to load local DB, starting fresh:", error);
    dbCache = {
      users: [],
      links: [],
      analytics: [],
      refreshTokens: [],
    };
  }
}

// Atomic file write to avoid file trunk corruption on hot reload
function saveDatabase() {
  try {
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(dbCache, null, 2), "utf-8");
    fs.renameSync(tempFile, DB_FILE);
  } catch (error) {
    console.error("Critical: Failed to persist database write:", error);
  }
}

// Initialize on import
loadDatabase();

// ID Helper
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Repository Layer
export const usersRepo = {
  findMany: (): User[] => {
    return [...dbCache.users];
  },
  findUnique: (where: { id?: string; email?: string }): User | null => {
    const found = dbCache.users.find(u => {
      if (where.id && u.id === where.id) return true;
      if (where.email && u.email.toLowerCase() === where.email.toLowerCase()) return true;
      return false;
    });
    return found ? { ...found } : null;
  },
  create: (data: Omit<User, "id" | "createdAt">): User => {
    const newUser: User = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    dbCache.users.push(newUser);
    saveDatabase();
    return { ...newUser };
  }
};

export const linksRepo = {
  findMany: (where?: { userId?: string }): Link[] => {
    let result = [...dbCache.links];
    if (where?.userId) {
      result = result.filter(l => l.userId === where.userId);
    }
    return result;
  },
  findUnique: (where: { id?: string; shortCode?: string; alias?: string }): Link | null => {
    const found = dbCache.links.find(l => {
      if (where.id && l.id === where.id) return true;
      if (where.shortCode && l.shortCode === where.shortCode) return true;
      if (where.alias && l.alias === where.alias) return true;
      return false;
    });
    return found ? { ...found } : null;
  },
  create: (data: Omit<Link, "id" | "clicks" | "createdAt" | "isActive"> & { isActive?: boolean }): Link => {
    const newLink: Link = {
      ...data,
      id: generateId(),
      isActive: data.isActive !== undefined ? data.isActive : true,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };
    dbCache.links.push(newLink);
    saveDatabase();
    return { ...newLink };
  },
  update: (id: string, data: Partial<Omit<Link, "id" | "userId" | "createdAt">>): Link | null => {
    const index = dbCache.links.findIndex(l => l.id === id);
    if (index === -1) return null;
    dbCache.links[index] = {
      ...dbCache.links[index],
      ...data,
    };
    saveDatabase();
    return { ...dbCache.links[index] };
  },
  delete: (id: string): boolean => {
    const initialLen = dbCache.links.length;
    dbCache.links = dbCache.links.filter(l => l.id !== id);
    // Cascade delete analytics
    dbCache.analytics = dbCache.analytics.filter(a => a.linkId !== id);
    if (dbCache.links.length !== initialLen) {
      saveDatabase();
      return true;
    }
    return false;
  }
};

export const analyticsRepo = {
  findMany: (where?: { linkId?: string }): Analytics[] => {
    let result = [...dbCache.analytics];
    if (where?.linkId) {
      result = result.filter(a => a.linkId === where.linkId);
    }
    return result;
  },
  create: (data: Omit<Analytics, "id" | "clickedAt">): Analytics => {
    const newAnalytics: Analytics = {
      ...data,
      id: generateId(),
      clickedAt: new Date().toISOString(),
    };
    dbCache.analytics.push(newAnalytics);
    // Synchronously increment link clicks too
    const linkIndex = dbCache.links.findIndex(l => l.id === data.linkId);
    if (linkIndex !== -1) {
      dbCache.links[linkIndex].clicks += 1;
    }
    saveDatabase();
    return { ...newAnalytics };
  },
  getMonthlyTimeline: (linkId?: string): { date: string; clicks: number }[] => {
    let items = dbCache.analytics;
    if (linkId) {
      items = items.filter(a => a.linkId === linkId);
    }
    
    // Group clicks by YYYY-MM-DD
    const groups: Record<string, number> = {};
    items.forEach(a => {
      const dateStr = a.clickedAt.split("T")[0];
      groups[dateStr] = (groups[dateStr] || 0) + 1;
    });

    return Object.entries(groups)
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },
  getDevicesBreakdown: (linkId?: string) => {
    let items = dbCache.analytics;
    if (linkId) {
      items = items.filter(a => a.linkId === linkId);
    }

    const browsers: Record<string, number> = {};
    const osList: Record<string, number> = {};
    const devices: Record<string, number> = {};

    items.forEach(a => {
      const b = a.browser || "Unknown";
      const o = a.os || "Unknown";
      const d = a.device || "Desktop";

      browsers[b] = (browsers[b] || 0) + 1;
      osList[o] = (osList[o] || 0) + 1;
      devices[d] = (devices[d] || 0) + 1;
    });

    return {
      browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })),
      os: Object.entries(osList).map(([name, value]) => ({ name, value })),
      devices: Object.entries(devices).map(([name, value]) => ({ name, value })),
    };
  }
};

export const refreshTokensRepo = {
  create: (data: { token: string; userId: string; expiresAt: string }): RefreshToken => {
    const newRT: RefreshToken = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    dbCache.refreshTokens.push(newRT);
    saveDatabase();
    return { ...newRT };
  },
  findUnique: (token: string): RefreshToken | null => {
    const found = dbCache.refreshTokens.find(t => t.token === token);
    return found ? { ...found } : null;
  },
  deleteByToken: (token: string): boolean => {
    const initialLen = dbCache.refreshTokens.length;
    dbCache.refreshTokens = dbCache.refreshTokens.filter(t => t.token !== token);
    if (dbCache.refreshTokens.length !== initialLen) {
      saveDatabase();
      return true;
    }
    return false;
  },
  deleteByUser: (userId: string): void => {
    dbCache.refreshTokens = dbCache.refreshTokens.filter(t => t.userId !== userId);
    saveDatabase();
  }
};
