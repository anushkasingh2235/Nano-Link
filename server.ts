import path from "path";
import { createServer as createViteServer } from "vite";
import app from "./server/app.js";

const PORT = Number(process.env.PORT) || 3000;

async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve production static assets compiled under dist/
    app.use(express.static(distPath));
    
    // Serve client SPA main index.html for all secondary route pages
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Nano Link Server is running on http://localhost:${PORT}`);
  });
}

// Make Express variable visible to ES Build bundling
import express from "express";

bootstrap().catch((err) => {
  console.error("Failed to start Nano Link Server:", err);
  process.exit(1);
});
