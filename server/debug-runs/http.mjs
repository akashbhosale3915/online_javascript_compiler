import cors from "cors";
import express from "express";
import { z } from "zod";
import { createRunStore } from "./store.mjs";

const origin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";
const store = createRunStore(process.env.DATABASE_URL);
const app = express();
const runSchema = z.object({
  source: z.string().min(1).max(64 * 1024),
  status: z.enum(["ok", "error"]),
  message: z.string().max(64 * 1024),
}).strict();

app.use("/debug-runs", (req, res, next) => {
  const requestOrigin = req.get("Origin");
  if (requestOrigin && requestOrigin !== origin) {
    return res.status(403).json({ error: "Origin not allowed." });
  }
  next();
}, cors({ origin, methods: ["POST"] }));

app.post("/debug-runs", express.json({ limit: "256kb" }), async (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Expected application/json." });
  }
  const run = runSchema.safeParse(req.body);
  if (!run.success) {
    return res.status(400).json({ error: "Invalid run snapshot." });
  }

  try {
    const runId = await store.saveRun(run.data);
    res.status(201).json({ runId });
  } catch (error) {
    console.error("Run could not be saved:", error.code ?? error.name);
    res.status(500).json({ error: "Could not save the run." });
  }
});

app.use((error, _req, res, _next) => {
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
  res.status(status).json({ error: status === 413 ? "Run snapshot is too large." : "Could not process the request." });
});

app.listen(9010, "127.0.0.1", () => {
  console.log("Debug run service listening at http://127.0.0.1:9010");
});
