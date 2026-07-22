import fs from "node:fs";
import path from "node:path";
import { getConfig, ensureDir, outputDir, rootDir, todaySlug } from "./config.js";
import { loadAnalytics, loadBrandBrief } from "./brief.js";
import { buildPrompt } from "./prompts.js";
import { runModel, writeOutput, writePromptFallback } from "./agent.js";

const commands = new Set([
  "daily",
  "weekly",
  "ads",
  "analytics",
  "campaign",
  "bootstrap",
  "flow",
  "check"
]);

function parseArgs(argv) {
  const args = { _: [] };

  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];

    if (value.startsWith("--")) {
      const key = value.slice(2);
      const next = argv[i + 1];
      args[key] = next && !next.startsWith("--") ? next : true;

      if (args[key] === next) {
        i += 1;
      }
    } else {
      args._.push(value);
    }
  }

  return args;
}

function bootstrap() {
  const dirs = [
    "outputs/daily",
    "outputs/weekly",
    "outputs/ads",
    "outputs/analytics",
    "outputs/campaigns",
    "assets/screenshots",
    "assets/logos",
    "data"
  ];

  for (const dir of dirs) {
    ensureDir(path.join(rootDir, dir));
  }

  const keepFiles = dirs
    .filter((dir) => dir.startsWith("outputs/") || dir.startsWith("assets/"))
    .map((dir) => path.join(rootDir, dir, ".gitkeep"));

  for (const file of keepFiles) {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, "", "utf8");
    }
  }

  console.log("Bootstrapped VISOR Growth OS folders.");
}

function check() {
  const config = getConfig();
  const required = ["docs/growth-os.md", "docs/brand-rules.md", "docs/content-pillars.md"];
  const missing = required.filter((file) => !fs.existsSync(path.join(rootDir, file)));

  if (missing.length > 0) {
    console.error(`Missing files:\n${missing.join("\n")}`);
    process.exitCode = 1;
    return;
  }

  console.log("Brand files: OK");
  console.log(`OpenAI key: ${config.apiKey ? "OK" : "missing; prompt fallback will be used"}`);
  console.log(`Model: ${config.model}`);
}

async function generate(command, args) {
  const config = getConfig();
  const analytics = args.file ? loadAnalytics(args.file) : "";
  const prompt = buildPrompt(command, {
    ...config,
    date: todaySlug(),
    brandBrief: loadBrandBrief(),
    analytics,
    theme: args.theme
  });

  if (!prompt) {
    throw new Error(`Unsupported command: ${command}`);
  }

  if (!config.apiKey) {
    const filePath = writePromptFallback(command, prompt);
    console.log(`No OPENAI_API_KEY set. Wrote manual prompt to ${filePath}`);
    return;
  }

  const content = await runModel({
    apiKey: config.apiKey,
    model: config.model,
    prompt
  });

  const filePath = writeOutput(command, content);
  console.log(`Wrote ${command} output to ${filePath}`);
}

async function flow(args) {
  const day = new Date().getDay();
  const jobs = ["daily"];

  if (day === 1) {
    jobs.push("weekly");
  }

  if (day === 5) {
    jobs.push("analytics");
  }

  for (const job of jobs) {
    await generate(job, args);
  }
}

async function main() {
  const [command = "check", ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);

  if (!commands.has(command)) {
    console.error(`Unknown command: ${command}`);
    console.error(`Available commands: ${Array.from(commands).join(", ")}`);
    process.exit(1);
  }

  if (command === "bootstrap") {
    bootstrap();
    return;
  }

  if (command === "check") {
    check();
    return;
  }

  ensureDir(outputDir);

  if (command === "flow") {
    await flow(args);
    return;
  }

  await generate(command, args);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
