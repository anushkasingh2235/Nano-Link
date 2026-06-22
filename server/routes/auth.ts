import { Router, Request, Response } from "express";
import { usersRepo, refreshTokensRepo } from "../db.js";
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from "../auth-utils.js";

const router = Router();

// Helper to parse cookies from Header
function getCookie(req: Request, name: string): string | undefined {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(new RegExp("(^| )" + name + "=([^;]+)"));
  if (match) return decodeURIComponent(match[2]);
  return undefined;
}

// 1. REGISTER
router.post("/register", (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name are required." });
    }

    // Input Validation
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    // Check if user exists
    const existing = usersRepo.findUnique({ email });
    if (existing) {
      return res.status(400).json({ error: "A user with this email already exists." });
    }

    const hashedPassword = hashPassword(password);
    const user = usersRepo.create({
      email,
      password: hashedPassword,
      name,
    });

    const accessToken = generateAccessToken({ id: user.id, email: user.email, name: user.name });
    const refreshToken = generateRefreshToken({ id: user.id });

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    refreshTokensRepo.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
    });

    // Set cookie
    res.setHeader(
      "Set-Cookie",
      `refresh_token=${refreshToken}; HttpOnly; Path=/; Max-Age=604800; SameSite=lax`
    );

    return res.status(201).json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ error: "Internal server error during registration." });
  }
});

// 2. LOGIN
router.post("/login", (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = usersRepo.findUnique({ email });
    if (!user || !comparePassword(password, user.password)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email, name: user.name });
    const refreshToken = generateRefreshToken({ id: user.id });

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    refreshTokensRepo.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
    });

    // Set cookie
    res.setHeader(
      "Set-Cookie",
      `refresh_token=${refreshToken}; HttpOnly; Path=/; Max-Age=604800; SameSite=lax`
    );

    return res.json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ error: "Internal server error during login." });
  }
});

// 3. REFRESH TOKEN ROTATION
router.post("/refresh", (req: Request, res: Response) => {
  try {
    const rfToken = getCookie(req, "refresh_token");
    if (!rfToken) {
      return res.status(401).json({ error: "Refresh token not found." });
    }

    // Verify token exists in database
    const dbToken = refreshTokensRepo.findUnique(rfToken);
    if (!dbToken) {
      return res.status(401).json({ error: "Unknown, revoked, or invalid refresh token." });
    }

    // Check expiration
    if (new Date(dbToken.expiresAt) < new Date()) {
      refreshTokensRepo.deleteByToken(rfToken);
      return res.status(401).json({ error: "Expired refresh token." });
    }

    const payload = verifyRefreshToken(rfToken);
    if (!payload || payload.id !== dbToken.userId) {
      refreshTokensRepo.deleteByToken(rfToken);
      return res.status(401).json({ error: "Invalid refresh token." });
    }

    const user = usersRepo.findUnique({ id: dbToken.userId });
    if (!user) {
      refreshTokensRepo.deleteByToken(rfToken);
      return res.status(401).json({ error: "Associated user not found." });
    }

    // Generate brand new access and refresh token (refresh token rotation!)
    const accessToken = generateAccessToken({ id: user.id, email: user.email, name: user.name });
    const newRefreshToken = generateRefreshToken({ id: user.id });

    // Rotate database token
    refreshTokensRepo.deleteByToken(rfToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    refreshTokensRepo.create({
      token: newRefreshToken,
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
    });

    // Set new cookie
    res.setHeader(
      "Set-Cookie",
      `refresh_token=${newRefreshToken}; HttpOnly; Path=/; Max-Age=604800; SameSite=lax`
    );

    return res.json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);
    return res.status(500).json({ error: "Internal server error during token refresh." });
  }
});

// 4. LOGOUT
router.post("/logout", (req: Request, res: Response) => {
  try {
    const rfToken = getCookie(req, "refresh_token");
    if (rfToken) {
      refreshTokensRepo.deleteByToken(rfToken);
    }
    // Clear cookie
    res.setHeader(
      "Set-Cookie",
      "refresh_token=; HttpOnly; Path=/; Max-Age=0; SameSite=lax"
    );
    return res.json({ message: "Successfully logged out." });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ error: "Internal server error during logout." });
  }
});

export default router;
