import express from "express";
import cors from "cors";
import { flowersRouter } from "./routes/flowers.js";

export function createApp() {
  const app = express();
  app.use(cors({ origin: true }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "flowers-api" });
  });

  app.use("/api", flowersRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  return app;
}
