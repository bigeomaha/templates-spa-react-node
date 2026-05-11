#!/usr/bin/env node
const fs = require("fs");

const inDocker =
  !!process.env.DOCKER ||
  !!process.env.CONTAINER ||
  fs.existsSync("/.dockerenv") ||
  (fs.existsSync("/proc/1/cgroup") &&
    fs.readFileSync("/proc/1/cgroup", "utf8").includes("docker"));

if (!inDocker && !process.env.CI) {
  console.error("\nThis project is container-first. Please run via Docker:\n");
  console.error("  docker compose up -d db backend frontend\n");
  console.error(
    "If you really need to run locally, use make targets or explicit :",
  );
  console.error("  make dev   # starts dockerized services");
  process.exit(1);
}
