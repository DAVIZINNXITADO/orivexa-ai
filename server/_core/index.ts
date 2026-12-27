import "dotenv/config";
import { createServer } from "http";
import { createApiApp } from "./api";
import { serveStatic, setupVite } from "./vite";

const app = createApiApp();
const server = createServer(app);

if (process.env.NODE_ENV === "development") {
  setupVite(app, server).then(() => listen());
} else {
  serveStatic(app);
  listen();
}

function listen() {
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}
