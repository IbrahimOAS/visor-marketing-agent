import fs from "node:fs";
import path from "node:path";
import { rootDir } from "./config.js";

const docs = ["docs/growth-os.md", "docs/brand-rules.md", "docs/content-pillars.md"];

export function loadBrandBrief() {
  return docs
    .map((doc) => {
      const filePath = path.join(rootDir, doc);
      return `# ${doc}\n\n${fs.readFileSync(filePath, "utf8")}`;
    })
    .join("\n\n---\n\n");
}

export function loadAnalytics(filePath) {
  if (!filePath) {
    return "";
  }

  const resolvedPath = path.isAbsolute(filePath)
    ? filePath
    : path.join(rootDir, filePath);

  return fs.readFileSync(resolvedPath, "utf8");
}
