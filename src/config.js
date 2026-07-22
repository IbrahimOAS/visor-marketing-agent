import fs from "node:fs";
import path from "node:path";

export const rootDir = process.cwd();
export const outputDir = path.join(rootDir, "outputs");

export function loadEnv() {
  const envPath = path.join(rootDir, ".env");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const [key, ...valueParts] = trimmed.split("=");
    const value = valueParts.join("=").replace(/^["']|["']$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

export function getConfig() {
  loadEnv();

  return {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-5-mini",
    primaryGoal:
      process.env.VISOR_PRIMARY_GOAL ||
      "Grow awareness, app installs, and paid subscriptions.",
    targetAudience:
      process.env.VISOR_TARGET_AUDIENCE ||
      "People who want discipline, confidence, and visible identity transformation."
  };
}

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function todaySlug() {
  return new Date().toISOString().slice(0, 10);
}
