// Contrôle du site généré : liens internes, titres, descriptions, marqueurs
// de gabarit non remplacés. Usage : node src/check.mjs

import { readdir, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pub = join(here, "..", "public");

const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
}
await walk(pub);

const problems = [];
const external = new Set();

for (const file of files) {
  const html = await readFile(file, "utf8");
  const rel = file.slice(pub.length).replace(/\\/g, "/");

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${rel} : ${h1} balise(s) <h1>`);

  if (/undefined|\$\{|NaN/.test(html)) problems.push(`${rel} : marqueur de gabarit non remplacé`);


  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  if (desc.length < 80 || desc.length > 200) problems.push(`${rel} : description de ${desc.length} caractères`);

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  if (!title) problems.push(`${rel} : titre manquant`);

  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (href.startsWith("#")) continue;
    if (href.startsWith("mailto:")) continue;
    if (/^https?:\/\//.test(href)) {
      external.add(href);
      continue;
    }
    if (!href.startsWith("/")) {
      problems.push(`${rel} : lien relatif « ${href} »`);
      continue;
    }
    const path = href.split("#")[0].split("?")[0];
    const target = path.endsWith("/") ? join(pub, path, "index.html") : join(pub, path);
    if (!existsSync(target)) problems.push(`${rel} : lien mort ${href}`);
  }

  for (const match of html.matchAll(/src="([^"]+)"/g)) {
    if (match[1].startsWith("http")) continue;
    const src = match[1].split("?")[0];
    if (!existsSync(join(pub, src))) problems.push(`${rel} : ressource manquante ${src}`);
  }

  for (const match of html.matchAll(/<link[^>]+href="(\/assets\/[^"]+)"/g)) {
    const href = match[1].split("?")[0];
    if (!existsSync(join(pub, href))) problems.push(`${rel} : ressource manquante ${href}`);
  }
}

for (const url of [...external].sort()) console.log("externe:", url);

if (problems.length) {
  console.error(`\n${problems.length} problème(s) :`);
  for (const problem of problems) console.error(" -", problem);
  process.exit(1);
}
console.log(`\n${files.length} pages contrôlées, aucun lien mort, aucun marqueur non remplacé.`);
