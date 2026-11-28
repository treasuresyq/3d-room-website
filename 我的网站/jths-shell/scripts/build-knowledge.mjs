import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sourceDir = path.join(root, "knowledge");
const outputFile = path.join(root, "functions", "knowledge-data.js");

const files = fs
  .readdirSync(sourceDir)
  .filter((name) => name.toLowerCase().endsWith(".md") && name.toLowerCase() !== "readme.md")
  .sort();

const docs = files.map((name) => ({
  name,
  text: fs.readFileSync(path.join(sourceDir, name), "utf8").replace(/\r/g, "").trim()
})).filter((doc) => doc.text);

const body = docs.map((doc) => `  { name: ${JSON.stringify(doc.name)}, text: ${JSON.stringify(doc.text)} }`).join(",\n");
const output = `/* Auto-generated from knowledge/*.md by scripts/build-knowledge.mjs. Do not edit by hand. */\nexport const KNOWLEDGE_FILES = [\n${body}\n];\n`;

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, output, "utf8");
console.log(`Wrote ${docs.length} knowledge files to ${outputFile}`);
