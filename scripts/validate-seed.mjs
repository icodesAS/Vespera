import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PropertySchema } from "../schemas/property.ts";
import { SEED_PROPERTIES } from "../data/seed-properties.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const errors = [];
let validCount = 0;
const seenIds = new Set();

if (SEED_PROPERTIES.length !== 20) {
  errors.push(`Expected 20 seed properties, found ${SEED_PROPERTIES.length}.`);
}

SEED_PROPERTIES.forEach((item, index) => {
  const expectedId = `prop-${String(index + 1).padStart(3, "0")}`;
  const parsed = PropertySchema.safeParse(item);

  if (!parsed.success) {
    const issueSummary = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    errors.push(`[${item?.id ?? index}] Schema error: ${issueSummary}`);
    return;
  }

  const prop = parsed.data;
  if (prop.id !== expectedId) {
    errors.push(`[${prop.id}] Expected sequential id "${expectedId}".`);
    return;
  }

  if (seenIds.has(prop.id)) {
    errors.push(`[${prop.id}] Duplicate property id.`);
    return;
  }
  seenIds.add(prop.id);

  for (const imgPath of prop.images) {
    if (imgPath.startsWith("/")) {
      const diskPath = path.join(ROOT_DIR, "public", imgPath.slice(1));
      if (!fs.existsSync(diskPath)) {
        errors.push(`[${prop.id}] Missing image file: ${diskPath}`);
        return;
      }
    }
  }

  validCount += 1;
});

const total = SEED_PROPERTIES.length;
console.log(`Seed valid: ${validCount}/${total}`);

if (errors.length > 0) {
  console.error("Validation errors:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

if (process.argv.includes("--write-json")) {
  const outPath = path.join(ROOT_DIR, "data", "seed-properties.json");
  fs.writeFileSync(outPath, `${JSON.stringify(SEED_PROPERTIES, null, 2)}\n`, "utf8");
  console.log(`Wrote JSON backup: ${outPath}`);
}
