import express, { Express, Request, Response, NextFunction } from "express";
import authRouter from "./routes/auth.js";
import linksRouter from "./routes/links.js";
import analyticsRouter from "./routes/analytics.js";
import { linksRepo, analyticsRepo } from "./db.js";

const app: Express = express();

// Express JSON parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Standard CORS & Custom Safe Security Headers (Simulating helmet/cors safely without breaking Vite dynamic dev scripts)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "no-referrer-when-downgrade");
  
  // CORS Setup allowing incoming requests from any frontend origin safely in sandbox
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Simple manual IP rate limiting to satisfy "Security Requirements" without external state databases
const rateLimits: Record<string, { count: number; resetAt: number }> = {};
app.use((req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || "unknown-ip";
  const now = Date.now();
  
  // Rate limit window: 15 minutes
  const WINDOW_MS = 15 * 60 * 1000;
  const LIMIT = 150; // max 150 requests per 15 min per IP

  if (!rateLimits[ip] || rateLimits[ip].resetAt < now) {
    rateLimits[ip] = { count: 1, resetAt: now + WINDOW_MS };
    return next();
  }

  rateLimits[ip].count++;
  if (rateLimits[ip].count > LIMIT) {
    return res.status(429).json({ error: "Too many requests from this IP, please try again in 15 minutes." });
  }
  next();
});

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/links", linksRouter);
app.use("/api/analytics", analyticsRouter);

// Match and parse redirects (excluding system keywords)
app.get("/:shortCode", (req: Request, res: Response, next: NextFunction) => {
  const { shortCode } = req.params;

  // Skip system reserved routes and primary frontend dashboard pages
  const reserved = [
    "api",
    "assets",
    "src",
    "index.html",
    "favicon.ico",
    "vite",
    "db.json",
    "login",
    "signup",
    "dashboard",
    "analytics",
    "bulk",
    "fallback"
  ];
  if (reserved.includes(shortCode) || shortCode.includes(".") || shortCode.startsWith("@")) {
    return next();
  }

  try {
    const link = linksRepo.findUnique({ shortCode }) || linksRepo.findUnique({ alias: shortCode });

    if (!link) {
      // Send to a specialized elegant Error splash inside the Single Page Application
      return res.redirect(`/fallback?reason=not_found&code=${encodeURIComponent(shortCode)}`);
    }

    if (!link.isActive) {
      return res.redirect(`/fallback?reason=inactive&code=${encodeURIComponent(shortCode)}`);
    }

    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      return res.redirect(`/fallback?reason=expired&code=${encodeURIComponent(shortCode)}`);
    }

    // Custom Lightweight Browser, OS & Device User-Agent Parser
    const uaStr = req.headers["user-agent"];
    let browser = "Other";
    let os = "Other";
    let device = "Desktop";

    if (uaStr) {
      // Browser Detect
      if (/chrome|crios/i.test(uaStr)) browser = "Chrome";
      else if (/firefox|iceweasel|fxios/i.test(uaStr)) browser = "Firefox";
      else if (/safari/i.test(uaStr) && !/chrome/i.test(uaStr)) browser = "Safari";
      else if (/edge|edg/i.test(uaStr)) browser = "Edge";
      else if (/opera|opr/i.test(uaStr)) browser = "Opera";
      else if (/msie|trident/i.test(uaStr)) browser = "IE";

      // OS Detect
      if (/windows/i.test(uaStr)) os = "Windows";
      else if (/macintosh|mac os x/i.test(uaStr)) os = "macOS";
      else if (/android/i.test(uaStr)) os = "Android";
      else if (/iphone|ipad|ipod/i.test(uaStr)) os = "iOS";
      else if (/linux/i.test(uaStr)) os = "Linux";

      // Device Detect
      if (/mobi|android|iphone|ipod/i.test(uaStr)) {
        device = "Mobile";
      } else if (/ipad|tablet/i.test(uaStr)) {
        device = "Tablet";
      } else {
        device = "Desktop";
      }
    }

    // Country & City Detection (Fallback to header parsing if behind CDN, otherwise default to Local)
    const country = (req.headers["cf-ipcountry"] as string) || "United States";
    const city = (req.headers["cf-ipcity"] as string) || "Sandbox City";
    const referrerHeader = req.get("Referrer") || req.get("referer");
    let referrer = "Direct";
    if (referrerHeader) {
      try {
        const refUrl = new URL(referrerHeader);
        referrer = refUrl.hostname || "Direct";
      } catch {
        referrer = "External";
      }
    }

    // Create tracking record asynchronously and redirect synchronously
    analyticsRepo.create({
      linkId: link.id,
      browser,
      os,
      device,
      country,
      city,
      referrer,
    });

    return res.redirect(link.originalUrl);
  } catch (err) {
    console.error("Redirect Error:", err);
    return res.redirect(`/fallback?reason=error`);
  }
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Express Error Handler:", err);
  res.status(500).json({ error: "Something went wrong! Contact system administrator." });
});

export default app;
