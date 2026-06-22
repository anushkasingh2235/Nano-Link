import { Router, Response } from "express";
import { linksRepo, linksRepo as linkRepo, usersRepo } from "../db.js";
import { authenticateToken, CustomRequest } from "../auth-utils.js";

const router = Router();

// Helper to generate unique short code
function generateShortCode(length = 8): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 1. GET ALL USER LINKS (WITH PAGINATION AND FILTER)
router.get("/", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { search, active, page = "1", limit = "10" } = req.query as {
      search?: string;
      active?: string;
      page?: string;
      limit?: string;
    };

    let links = linksRepo.findMany({ userId });

    // Search filter (handles both originalUrl, shortCode, and alias)
    if (search) {
      const q = search.toLowerCase();
      links = links.filter(
        l =>
          l.originalUrl.toLowerCase().includes(q) ||
          l.shortCode.toLowerCase().includes(q) ||
          (l.alias && l.alias.toLowerCase().includes(q))
      );
    }

    // Active status filter
    if (active === "true") {
      links = links.filter(l => l.isActive);
    } else if (active === "false") {
      links = links.filter(l => !l.isActive);
    }

    // Sort by createdAt descending
    links.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Pagination
    const p = parseInt(page, 10) || 1;
    const l = parseInt(limit, 10) || 10;
    const startIdx = (p - 1) * l;
    const paginatedLinks = links.slice(startIdx, startIdx + l);

    return res.json({
      links: paginatedLinks,
      totalCount: links.length,
      page: p,
      totalPages: Math.ceil(links.length / l),
    });
  } catch (error) {
    console.error("Fetch Links Error:", error);
    return res.status(500).json({ error: "Failed to fetch links." });
  }
});

// 2. CREATE SHORT LINK
router.post("/", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { originalUrl, alias, expiresAt, isActive } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: "Original URL is required." });
    }

    // Validate originalUrl format
    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: "Invalid original URL format. Ensure it includes HTTP/HTTPS prefix." });
    }

    // Validate custom alias if provided
    let finalCode = "";
    if (alias) {
      const cleanedAlias = alias.trim();
      if (!/^[a-zA-Z0-9-_]+$/.test(cleanedAlias)) {
        return res.status(400).json({ error: "Alias must be alphanumeric with dashes or underscores." });
      }

      // Check for alias collision in ALL links
      const existing = linksRepo.findUnique({ alias: cleanedAlias }) || linksRepo.findUnique({ shortCode: cleanedAlias });
      if (existing) {
        return res.status(400).json({ error: "This custom alias is already taken." });
      }
      finalCode = cleanedAlias;
    } else {
      // Generate unique short code with collision safety loop
      let code = generateShortCode();
      let attempts = 0;
      while (linksRepo.findUnique({ shortCode: code }) || linksRepo.findUnique({ alias: code })) {
        code = generateShortCode();
        attempts++;
        if (attempts > 10) {
          return res.status(500).json({ error: "Could not generate a unique short code." });
        }
      }
      finalCode = code;
    }

    const newLink = linksRepo.create({
      shortCode: finalCode,
      originalUrl,
      alias: alias ? alias.trim() : undefined,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      isActive: isActive !== undefined ? isActive : true,
      userId,
    });

    return res.status(201).json(newLink);
  } catch (error) {
    console.error("Create Link Error:", error);
    return res.status(500).json({ error: "Failed to create short link." });
  }
});

// 3. GET SINGLE LINK
router.get("/:id", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const link = linksRepo.findUnique({ id: req.params.id });

    if (!link) {
      return res.status(404).json({ error: "Link not found." });
    }

    if (link.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized access to this link." });
    }

    return res.json(link);
  } catch (error) {
    console.error("Get Link Error:", error);
    return res.status(500).json({ error: "Failed to retrieve link." });
  }
});

// 4. UPDATE LINK
router.put("/:id", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const link = linksRepo.findUnique({ id: req.params.id });

    if (!link) {
      return res.status(404).json({ error: "Link not found." });
    }

    if (link.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized change attempt." });
    }

    const { originalUrl, alias, expiresAt, isActive } = req.body;

    const updates: any = {};

    if (originalUrl !== undefined) {
      try {
        new URL(originalUrl);
        updates.originalUrl = originalUrl;
      } catch {
        return res.status(400).json({ error: "Invalid URL format." });
      }
    }

    if (alias !== undefined) {
      const cleanedAlias = alias ? alias.trim() : "";
      if (cleanedAlias !== link.alias) {
        if (cleanedAlias) {
          if (!/^[a-zA-Z0-9-_]+$/.test(cleanedAlias)) {
            return res.status(400).json({ error: "Alias must be alphanumeric with dashes or underscores." });
          }
          const existing = linksRepo.findUnique({ alias: cleanedAlias }) || linksRepo.findUnique({ shortCode: cleanedAlias });
          if (existing && existing.id !== link.id) {
            return res.status(400).json({ error: "This Custom Alias is already taken." });
          }
          updates.alias = cleanedAlias;
          // In this system, if they update custom alias, we rotate shortCode to match it exactly to handle redirects properly
          updates.shortCode = cleanedAlias;
        } else {
          // If alias is cleared, return to random shortCode
          updates.alias = undefined;
          let code = generateShortCode();
          while (linksRepo.findUnique({ shortCode: code }) || linksRepo.findUnique({ alias: code })) {
            code = generateShortCode();
          }
          updates.shortCode = code;
        }
      }
    }

    if (expiresAt !== undefined) {
      updates.expiresAt = expiresAt ? new Date(expiresAt).toISOString() : null;
    }

    if (isActive !== undefined) {
      updates.isActive = isActive;
    }

    const updated = linksRepo.update(link.id, updates);
    return res.json(updated);
  } catch (error) {
    console.error("Update Link Error:", error);
    return res.status(500).json({ error: "Failed to update link." });
  }
});

// 5. DELETE LINK
router.delete("/:id", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const link = linksRepo.findUnique({ id: req.params.id });

    if (!link) {
      return res.status(404).json({ error: "Link not found." });
    }

    if (link.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized to delete this link." });
    }

    linksRepo.delete(link.id);
    return res.json({ success: true, message: "Link deleted successfully." });
  } catch (error) {
    console.error("Delete Link Error:", error);
    return res.status(500).json({ error: "Failed to delete link." });
  }
});

// 6. GET QR CODE FOR LINK (RETURNING REUSABLE HIGH-PERFORMANCE REDIRECT AND QR PARSER URL)
router.get("/:id/qr", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const link = linksRepo.findUnique({ id: req.params.id });

    if (!link) {
      return res.status(404).json({ error: "Link not found." });
    }

    if (link.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized access." });
    }

    let rootUrl = process.env.APP_URL;
    if (!rootUrl) {
      const host = req.get("host") || "localhost:3000";
      const protocol = (req.headers["x-forwarded-proto"] as string) || (host.includes("localhost") ? "http" : "https");
      rootUrl = `${protocol}://${host}`;
    }
    const redirectUrl = `${rootUrl}/${link.shortCode}`;

    // Return the URL and qrserver dynamic image URL
    return res.json({
      url: redirectUrl,
      qrUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(redirectUrl)}`,
    });
  } catch (error) {
    console.error("QR Fetch Error:", error);
    return res.status(500).json({ error: "Failed to load QR metadata." });
  }
});

// 7. BULK CSV UPLOAD (JSON RAW STRING FOR UNIVERSAL STREAM PROTOCOLS)
router.post("/bulk", authenticateToken, (req: CustomRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { csvContent } = req.body;

    if (!csvContent) {
      return res.status(400).json({ error: "csvContent is required." });
    }

    // Parse CSV line by line
    const lines = csvContent.split(/\r?\n/);
    if (lines.length < 2) {
      return res.status(400).json({ error: "CSV file must contain a header and at least one row." });
    }

    // Header parse: supports url, originalUrl, alias, expiresAt
    const headers = lines[0].split(",").map((h: string) => h.trim().toLowerCase());
    const urlIdx = headers.indexOf("originalurl") !== -1 ? headers.indexOf("originalurl") : headers.indexOf("url");
    const aliasIdx = headers.indexOf("alias");
    const expiryIdx = headers.indexOf("expiresat") !== -1 ? headers.indexOf("expiresat") : headers.indexOf("expiry");

    if (urlIdx === -1) {
      return res.status(400).json({ error: "CSV Header must have an 'originalUrl' or 'url' column." });
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];
    const createdLinks: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = line.split(",").map((col: string) => col.replace(/^["']|["']$/g, "").trim());
      const originalUrl = cols[urlIdx];

      if (!originalUrl) {
        errorCount++;
        errors.push(`Row ${i + 1}: Missing URL.`);
        continue;
      }

      // Format URL Check
      try {
        new URL(originalUrl);
      } catch {
        errorCount++;
        errors.push(`Row ${i + 1}: Invalid URL format "${originalUrl}". Ensure it starts with http/https.`);
        continue;
      }

      const aliasStr = aliasIdx !== -1 && cols[aliasIdx] ? cols[aliasIdx] : "";
      const expiryStr = expiryIdx !== -1 && cols[expiryIdx] ? cols[expiryIdx] : "";

      // Code or Alias collision handling
      let finalCode = "";
      if (aliasStr) {
        if (!/^[a-zA-Z0-9-_]+$/.test(aliasStr)) {
          errorCount++;
          errors.push(`Row ${i + 1}: Invalid alias name. Only alphanumeric, dash, and underscore are allowed.`);
          continue;
        }

        const collision = linksRepo.findUnique({ alias: aliasStr }) || linksRepo.findUnique({ shortCode: aliasStr });
        if (collision) {
          errorCount++;
          errors.push(`Row ${i + 1}: Custom alias "${aliasStr}" is already taken.`);
          continue;
        }
        finalCode = aliasStr;
      } else {
        let code = generateShortCode();
        while (linksRepo.findUnique({ shortCode: code }) || linksRepo.findUnique({ alias: code })) {
          code = generateShortCode();
        }
        finalCode = code;
      }

      const l = linksRepo.create({
        shortCode: finalCode,
        originalUrl,
        alias: aliasStr || undefined,
        expiresAt: expiryStr ? new Date(expiryStr).toISOString() : undefined,
        userId,
      });

      createdLinks.push(l);
      successCount++;
    }

    return res.json({
      success: true,
      successCount,
      errorCount,
      errors,
      links: createdLinks,
    });
  } catch (error) {
    console.error("Bulk Upload Error:", error);
    return res.status(500).json({ error: "Failed to process bulk CSV upload." });
  }
});

export default router;
