// Génère le site statique dans public/. Aucune dépendance : node src/build.mjs

import { mkdir, writeFile, rm, copyFile } from "node:fs/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { renderPage, render404 } from "./layout.mjs";
import core from "./content/core.mjs";
import uses from "./content/uses.mjs";
import docs from "./content/docs.mjs";
import tech from "./content/tech.mjs";
import community from "./content/community.mjs";
import info from "./content/info.mjs";
import legal from "./content/legal.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const repo = join(root, "..");
const out = join(root, "public");

/* ---------------------------- Données de release --------------------------- */

function readManifest() {
  const base = join(repo, "winget", "manifests", "a", "Artleboss2", "Unslop");
  const fallback = {
    version: "1.2.0",
    sha256: "4FECF33FBD83F14C9B1F8759584C22C75D19B7741B97687457358723DB74E08A",
    size: 4120416,
    date: "2026-12-07",
  };
  if (!existsSync(base)) return fallback;
  const versions = readdirSync(base)
    .filter((name) => /^\d+\.\d+\.\d+$/.test(name))
    .sort((a, b) => {
      const pa = a.split(".").map(Number);
      const pb = b.split(".").map(Number);
      for (let i = 0; i < 3; i += 1) if (pa[i] !== pb[i]) return pb[i] - pa[i];
      return 0;
    });
  if (!versions.length) return fallback;
  const dir = join(base, versions[0]);
  const yamlFile = readdirSync(dir).find((name) => name.endsWith(".installer.yaml"));
  if (!yamlFile) return fallback;
  let yaml = "";
  try {
    yaml = readFileSync(join(dir, yamlFile), "utf8");
  } catch {
    return fallback;
  }
  const sha256 = (yaml.match(/InstallerSha256:\s*([A-Fa-f0-9]{64})/) || [])[1];
  return {
    version: versions[0],
    sha256: (sha256 || fallback.sha256).toUpperCase(),
    size: Number((yaml.match(/InstallerSize:\s*(\d+)/) || [])[1] || fallback.size),
    date: (yaml.match(/ReleaseDate:\s*([0-9-]+)/) || [])[1] || fallback.date,
  };
}

const release = readManifest();
const version = release.version;

// Empreinte des assets : les URL changent à chaque modification, donc un
// navigateur ne peut pas servir un CSS ou un JS périmé.
const assetHash = createHash("sha1");
for (const file of ["style.css", "app.js"]) {
  const path = join(here, "assets", file);
  if (existsSync(path)) assetHash.update(readFileSync(path));
}
const assetVersion = assetHash.digest("hex").slice(0, 8);

const site = {
  base: (process.env.SITE_BASE || "https://unslop.vercel.app").replace(/\/$/, ""),
  assetVersion,
  year: 2026,
  version,
  sha256: release.sha256,
  size: release.size,
  downloadUrl: `https://github.com/Artleboss2/unslop-cli/releases/download/v${version}/Unslop-Setup-${version}.exe`,
  pages: [],
};

/* ---------------------------------- Pages --------------------------------- */

const pages = [...core, ...uses, ...docs, ...tech, ...community, ...info, ...legal];

const seen = new Set();
for (const page of pages) {
  for (const field of ["slug", "title", "group", "desc", "body"]) {
    if (typeof page[field] !== "string") {
      throw new Error(`Page ${page.slug || "(home)"} : champ « ${field} » manquant.`);
    }
  }
  if (seen.has(page.slug)) throw new Error(`Slug dupliqué : ${page.slug || "(home)"}`);
  seen.add(page.slug);
}
site.pages = pages;

/* --------------------------------- Écriture -------------------------------- */

await rm(out, { recursive: true, force: true });
await mkdir(join(out, "assets"), { recursive: true });

for (const page of pages) {
  const html = renderPage(page, site);
  const target = page.slug ? join(out, page.slug, "index.html") : join(out, "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, "utf8");
}

await writeFile(join(out, "404.html"), render404(site), "utf8");

const urls = pages
  .map(
    (page) =>
      `  <url>\n    <loc>${site.base}/${page.slug ? page.slug + "/" : ""}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${page.slug ? "0.7" : "1.0"}</priority>\n  </url>`
  )
  .join("\n");

await writeFile(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  "utf8"
);

await writeFile(
  join(out, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${site.base}/sitemap.xml\n`,
  "utf8"
);

// Assets statiques.
for (const file of ["style.css", "app.js", "favicon.svg"]) {
  const source = join(here, "assets", file);
  if (existsSync(source)) await copyFile(source, join(out, "assets", file));
}

// Clics de switch mécanique : les mêmes échantillons WAV que l'installeur.
const keysSource = join(here, "assets", "keys");
if (existsSync(keysSource)) {
  await mkdir(join(out, "assets", "keys"), { recursive: true });
  for (const file of readdirSync(keysSource)) {
    await copyFile(join(keysSource, file), join(out, "assets", "keys", file));
  }
}

// Catalogue de formules : la démo lit exactement le fichier partagé du dépôt,
// celui qu'utilise l'overlay GUI. Vercel ne reçoit que le dossier site/ : une
// copie versionnée vit dans src/data/ et sert de source sur l'hébergeur.
const sharedCommands = join(repo, "shared", "commands.json");
const localCommands = join(here, "data", "commands.json");
if (existsSync(sharedCommands)) {
  await mkdir(join(here, "data"), { recursive: true });
  await copyFile(sharedCommands, localCommands);
}
const commandsSource = existsSync(sharedCommands) ? sharedCommands : localCommands;
if (existsSync(commandsSource)) {
  await copyFile(commandsSource, join(out, "assets", "commands.json"));
} else {
  console.warn("shared/commands.json absent : la démo utilisera un catalogue vide.");
  await writeFile(join(out, "assets", "commands.json"), '{"base_rules":"","commands":[]}', "utf8");
}

console.log(`Site généré : ${pages.length} pages + 404 → ${out}`);
console.log(`Version ${version} · SHA256 ${site.sha256.slice(0, 16)}…`);
