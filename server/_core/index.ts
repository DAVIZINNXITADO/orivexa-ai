import "dotenv/config";
import express, { type Express } from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

export function createApp(): Express {
  const app = express();
  const isVercelFunction = process.env.VERCEL === "1";

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  // Cloudflare Pages serves the browser bundle. Vercel only needs the API
  // function, so it must not try to serve a second copy of the static app.
  if (!isVercelFunction) {
    if (process.env.NODE_ENV === "development") {
      // setupVite is attached by the local entrypoint below.
    } else {
      serveStatic(app);
    }
  }

  return app;
}

export const app = createApp();

if (process.env.VERCEL !== "1") {
  const server = createServer(app);

  if (process.env.NODE_ENV === "development") {
    setupVite(app, server).then(() => listen(server));
  } else {
    listen(server);
  }
}

function listen(server: ReturnType<typeof createServer>) {
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

export default app;
