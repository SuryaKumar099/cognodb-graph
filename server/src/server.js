import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";
import { verifyDatabase, closeDatabase } from "./db.js";
import routes from "./routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({ origin: config.clientUrl }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    name: "GraphMatch API",
    status: "running"
  });
});

app.use("/api", routes);

const clientDist = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDist));

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(clientDist, "index.html"), (error) => {
    if (error) next();
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "Something went wrong while processing the request.",
    detail: process.env.NODE_ENV === "development" ? error.message : undefined
  });
});

const server = app.listen(config.port, async () => {
  console.log(`GraphMatch API running on port ${config.port}`);

  try {
    await verifyDatabase();
    console.log("CognoDB connection successful.");
  } catch (error) {
    console.error("CognoDB connection failed:", error.message);
    console.error("The API is running, but database features will return errors.");
  }
});

async function shutdown(signal) {
  console.log(`${signal} received. Closing server...`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
