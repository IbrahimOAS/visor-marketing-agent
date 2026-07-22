import fs from "node:fs";
import path from "node:path";
import { ensureDir, outputDir, todaySlug } from "./config.js";

export async function runModel({ apiKey, model, prompt }) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      input: prompt
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Model request failed (${response.status}): ${body}`);
  }

  const data = await response.json();

  if (data.output_text) {
    return data.output_text;
  }

  return data.output
    ?.flatMap((item) => item.content || [])
    .map((content) => content.text || "")
    .join("\n")
    .trim();
}

export function writeOutput(command, content) {
  ensureDir(outputDir);
  const filePath = path.join(outputDir, `${todaySlug()}-${command}.md`);
  fs.writeFileSync(filePath, content, "utf8");
  return filePath;
}

export function writePromptFallback(command, prompt) {
  return writeOutput(command, `# Manual Prompt: ${command}\n\n${prompt}`);
}
