import { Router, Response } from "express";
import { linksRepo, analyticsRepo, linksRepo as linkRepo } from "../db.js";
import { authenticateToken, CustomRequest } from "../auth-utils.js";

const router = Router();

// 1. GET ANALYTICS OVERVIEW FOR LOGGED IN USER
router.get("/overview", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const userLinks = linksRepo.findMany({ userId });

    const totalLinks = userLinks.length;
    let totalClicks = 0;
    let activeLinks = 0;

    userLinks.forEach(l => {
      totalClicks += l.clicks;
      if (l.isActive) {
        // Expiry check
        if (l.expiresAt && new Date(l.expiresAt) < new Date()) {
          // expired, inactive in practice
        } else {
          activeLinks++;
        }
      }
    });

    // Average daily hits estimate (just divide total clicks by days since first link or default to standard count)
    // Let's also fetch daily clicking timeline aggregated across ALL of this user's links
    const groups: Record<string, number> = {};
    const browsers: Record<string, number> = {};
    const osList: Record<string, number> = {};
    const devices: Record<string, number> = {};

    userLinks.forEach(link => {
      const clicks = analyticsRepo.findMany({ linkId: link.id });
      clicks.forEach(c => {
        const dateStr = c.clickedAt.split("T")[0];
        groups[dateStr] = (groups[dateStr] || 0) + 1;

        const b = c.browser || "Unknown";
        const o = c.os || "Unknown";
        const d = c.device || "Desktop";

        browsers[b] = (browsers[b] || 0) + 1;
        osList[o] = (osList[o] || 0) + 1;
        devices[d] = (devices[d] || 0) + 1;
      });
    });

    const dailyTimeline = Object.entries(groups)
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Calculate Average hits: totalClicks divided by number of unique active click days (minimum 1)
    const activeTimelineDays = dailyTimeline.length || 1;
    const avgDailyHits = Math.round((totalClicks / activeTimelineDays) * 10) / 10;

    return res.json({
      totalLinks,
      totalClicks,
      activeLinks,
      avgDailyHits,
      timeline: dailyTimeline.slice(-14), // Last 14 days
      browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5),
      os: Object.entries(osList).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5),
      devices: Object.entries(devices).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5),
    });
  } catch (error) {
    console.error("Overview Fetch Error:", error);
    return res.status(500).json({ error: "Failed to download overview analytics." });
  }
});

// 2. GET DETAILED ANALYTICS FOR SPECIFIC LINK (OR "ALL" COMPLEMENT)
router.get("/:linkId", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { linkId } = req.params;

    if (linkId === "all") {
      // Return accumulated detailed stats for all user links combined
      const userLinks = linksRepo.findMany({ userId });
      const allClicks: any[] = [];
      userLinks.forEach(l => {
        allClicks.push(...analyticsRepo.findMany({ linkId: l.id }));
      });
      return res.json({ clicksCount: allClicks.length, records: allClicks.slice(-100) });
    }

    // Single link protection
    const link = linksRepo.findUnique({ id: linkId });
    if (!link) {
      return res.status(404).json({ error: "Link not found." });
    }

    if (link.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized access to these statistics." });
    }

    const clicks = analyticsRepo.findMany({ linkId });
    return res.json({
      link,
      clicksCount: clicks.length,
      records: clicks.slice(-100), // last 100 rows
    });
  } catch (error) {
    console.error("Link Analytics Fetch Error:", error);
    return res.status(500).json({ error: "Failed to retrieve link analytics." });
  }
});

// 3. GET TIMELINE BY LINK ID
router.get("/:linkId/daily", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { linkId } = req.params;

    if (linkId === "all") {
      // Aggregated user timeline
      const userLinks = linksRepo.findMany({ userId });
      const groups: Record<string, number> = {};
      userLinks.forEach(l => {
        analyticsRepo.findMany({ linkId: l.id }).forEach(a => {
          const dateStr = a.clickedAt.split("T")[0];
          groups[dateStr] = (groups[dateStr] || 0) + 1;
        });
      });
      const timeline = Object.entries(groups)
        .map(([date, clicks]) => ({ date, clicks }))
        .sort((a, b) => a.date.localeCompare(b.date));
      return res.json(timeline);
    }

    const link = linksRepo.findUnique({ id: linkId });
    if (!link || link.userId !== userId) {
      return res.status(404).json({ error: "Link not found or access denied." });
    }

    const timeline = analyticsRepo.getMonthlyTimeline(linkId);
    return res.json(timeline);
  } catch (error) {
    console.error("Timeline Fetch Error:", error);
    return res.status(500).json({ error: "Failed to load timeline records." });
  }
});

// 4. GET SYSTEM BREAKDOWN BY LINK ID
router.get("/:linkId/devices", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { linkId } = req.params;

    if (linkId === "all") {
      const userLinks = linksRepo.findMany({ userId });
      const browsers: Record<string, number> = {};
      const osList: Record<string, number> = {};
      const devices: Record<string, number> = {};

      userLinks.forEach(l => {
        analyticsRepo.findMany({ linkId: l.id }).forEach(c => {
          const b = c.browser || "Unknown";
          const o = c.os || "Unknown";
          const d = c.device || "Desktop";

          browsers[b] = (browsers[b] || 0) + 1;
          osList[o] = (osList[o] || 0) + 1;
          devices[d] = (devices[d] || 0) + 1;
        });
      });

      return res.json({
        browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value),
        os: Object.entries(osList).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value),
        devices: Object.entries(devices).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value),
      });
    }

    const link = linksRepo.findUnique({ id: linkId });
    if (!link || link.userId !== userId) {
      return res.status(404).json({ error: "Link not found or access denied." });
    }

    const breakdown = analyticsRepo.getDevicesBreakdown(linkId);
    return res.json(breakdown);
  } catch (error) {
    console.error("Breakdown Fetch Error:", error);
    return res.status(500).json({ error: "Failed to load device breakdowns." });
  }
});

export default router;
