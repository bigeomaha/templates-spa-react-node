import fs from "fs";
import path from "path";

import express from "express";
import cors from "cors";
import { chatPublicRouter } from "./api/public/chat/chat.routes";
import { appErrorMiddleware } from "./api/public/chat/chat.stream.controller";

const loadEnvFile = (file_path: string): void => {
  if (!fs.existsSync(file_path)) {
    return;
  }

  const file_contents = fs.readFileSync(file_path, "utf8");
  const lines = file_contents.split(/\r?\n/);

  for (const raw_line of lines) {
    const line = raw_line.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const separator_index = line.indexOf("=");

    if (separator_index <= 0) {
      continue;
    }

    const key = line.slice(0, separator_index).trim();
    const raw_value = line.slice(separator_index + 1).trim();

    if (!key || process.env[key] !== undefined) {
      continue;
    }

    const normalized_value = raw_value.replace(/^['"]|['"]$/g, "");
    process.env[key] = normalized_value;
  }
};

const loadEnvironment = (): void => {
  const root_directory = path.resolve(__dirname, "../..");
  const backend_directory = path.resolve(__dirname, "..");

  loadEnvFile(path.join(root_directory, ".env.local"));
  loadEnvFile(path.join(root_directory, ".env"));
  loadEnvFile(path.join(backend_directory, ".env.local"));
  loadEnvFile(path.join(backend_directory, ".env"));
};

loadEnvironment();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/public/chat", chatPublicRouter);

app.get("/health/api/check", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(appErrorMiddleware);

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`API server running on :${port}`);
});
