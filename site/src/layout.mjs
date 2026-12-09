// Coquille HTML commune : entête, bandeau défilant, rail, corps, pied de page.

const esc = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const navItems = [
  { label: "Produit", href: "/features/" },
  { label: "Cas d'usage", href: "/use-cases/" },
  { label: "Docs", href: "/docs/" },
  { label: "Communauté", href: "/community/" },
  { label: "Projet", href: "/about/" },
];

const footerColumns = [
  {
    title: "Produit",
    links: [
      ["Fonctionnalités", "/features/"],
      ["Démo en direct", "/demo/"],
      ["Captures d'écran", "/screenshots/"],
      ["Télécharger", "/download/"],
      ["Pourquoi c'est gratuit", "/why-free/"],
      ["Comparatif", "/compare/"],
    ],
  },
  {
    title: "Docs",
    links: [
      ["Démarrage rapide", "/quick-start/"],
      ["Documentation", "/docs/"],
      ["Tutoriels", "/tutorials/"],
      ["Raccourcis", "/shortcuts/"],
      ["Configuration requise", "/requirements/"],
      ["FAQ", "/faq/"],
    ],
  },
  {
    title: "Communauté",
    links: [
      ["Communauté", "/community/"],
      ["Contribuer", "/contribute/"],
      ["Traductions", "/translations/"],
      ["Vitrine", "/showcase/"],
      ["Soutenir", "/donate/"],
      ["Remerciements", "/credits/"],
    ],
  },
  {
    title: "Projet",
    links: [
      ["À propos", "/about/"],
      ["Code source", "/source/"],
      ["Sécurité", "/security/"],
      ["Notes de version", "/changelog/"],
      ["Feuille de route", "/roadmap/"],
      ["Kit presse", "/press/"],
    ],
  },
];

const legalLinks = [
  ["Licence MIT", "/license/"],
  ["Confidentialité", "/privacy/"],
  ["Mentions légales", "/legal/"],
  ["Conditions", "/terms/"],
  ["Plan du site", "/sitemap/"],
];

const tickerItems = [
  "compilateur de prompts",
  "rust · terminal",
  "12 formules",
  "zéro compte",
  "zéro télémétrie",
  "mit",
  "windows · linux · macos",
  "mode hors-ligne",
  "sans abonnement",
];

export function renderPage(page, site) {
  const url = site.base + (page.slug ? "/" + page.slug + "/" : "/");
  const title = page.slug ? page.title + " — Unslop" : "Unslop — compilateur de prompts anti-slop";
  const railing = site.pages.filter((p) => p.group === page.group && p.slug);

  const toc = (page.body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/g) || []).map((raw) => {
    const label = raw.replace(/<[^>]+>/g, "").trim();
    const id = label
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return { label, id };
  });

  const withIds = page.body.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (raw, attrs, inner) => {
    const label = inner.replace(/<[^>]+>/g, "").trim();
    const id = label
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return "<h2" + attrs + ' id="' + id + '">' + inner + "</h2>";
  });

  const jsonld = page.slug
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: page.title,
        description: page.desc,
        url,
        isPartOf: { "@type": "WebSite", name: "Unslop", url: site.base + "/" },
      })
    : JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Unslop",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Windows, Linux, macOS",
        description:
          "Compilateur de prompts anti-slop écrit en Rust : une idée vague devient un cahier des charges prêt à coller dans un agent de code.",
        url: site.base + "/",
        downloadUrl: site.downloadUrl,
        softwareVersion: site.version,
        license: "https://opensource.org/license/mit",
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      });

  const ticker = `
<div class="ticker" aria-hidden="true">
  <div class="ticker-track">
    ${[0, 1]
      .map(() =>
        tickerItems
          .map((item) => `<span><i class="dot"></i>${esc(item)}</span>`)
          .join("")
      )
      .join("")}
  </div>
</div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Unslop">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(page.desc)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css?v=${site.assetVersion}">
<script type="application/ld+json">${jsonld}</script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/"><span class="brand-mark">U</span>UNSLOP</a>
    <nav class="nav" id="nav" aria-label="Navigation principale">
      ${navItems.map((item) => `<a href="${item.href}">${item.label}</a>`).join("\n      ")}
      <a href="/download/">Télécharger</a>
    </nav>
    <div class="top-actions">
      <button class="search-btn" type="button" data-open-search aria-label="Chercher une page">
        <span class="label">Chercher</span><kbd>Ctrl K</kbd>
      </button>
      <button class="sound-btn" type="button" id="sound-btn" aria-pressed="true" aria-label="Couper ou activer le son des touches">
        <span class="label">Son</span><span id="sound-state">on</span>
      </button>
      <button class="nav-toggle" type="button" aria-controls="nav" aria-expanded="false">Menu</button>
    </div>
  </div>
</header>
${ticker}
<main id="contenu">
${page.slug
  ? `  <div class="wrap page">
    <div class="page-head">
      <div>
        <p class="kicker">[ ${esc(page.group)} ] — unslop</p>
        <h1>${esc(page.title)}</h1>
        ${page.lede ? `<p class="lede">${page.lede}</p>` : ""}
      </div>
    </div>
    <div class="body">
      <div class="prose">
${withIds}
      </div>
      <aside aria-label="Sommaire et pages voisines">
        ${
          toc.length
            ? `<p class="rail-title">Sur cette page</p>
        <div class="rail"><ul>${toc
          .map((item) => `<li><a href="#${item.id}">${esc(item.label)}</a></li>`)
          .join("")}</ul></div>`
            : ""
        }
        ${
          railing.length
            ? `<p class="rail-title" style="margin-top:24px">${esc(page.group)}</p>
        <div class="rail"><ul>${railing
          .map(
            (item) =>
              `<li><a href="/${item.slug}/"${
                item.slug === page.slug ? ' aria-current="page"' : ""
              }>${esc(item.title)}</a></li>`
          )
          .join("")}</ul></div>`
            : ""
        }
      </aside>
    </div>
  </div>`
  : page.body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="/" style="border:0;padding:0"><span class="brand-mark">U</span>UNSLOP</a>
        <p>Compilateur de prompts anti-slop, écrit en Rust. Gratuit, open source, sans compte.</p>
        <p class="stamp inv" style="font-size:9.5px">v${esc(site.version)} · MIT · 0 €</p>
      </div>
      ${footerColumns
        .map(
          (column) => `<div>
        <h2>${column.title}</h2>
        <ul>${column.links
          .map(([label, href]) => `<li><a href="${href}">${label}</a></li>`)
          .join("")}</ul>
      </div>`
        )
        .join("\n      ")}
    </div>
    <div class="foot-bottom">
      <span>© ${site.year} Artleboss2 — aucun cookie, aucune mesure d'audience</span>
      <span>${legalLinks.map(([label, href]) => `<a href="${href}">${label}</a>`).join(" · ")}</span>
    </div>
  </div>
</footer>
<div class="palette" id="palette" hidden role="dialog" aria-modal="true" aria-label="Chercher une page">
  <div class="palette-box">
    <input class="palette-input" id="palette-input" type="search" placeholder="Chercher une page, une commande, une question…" aria-label="Chercher une page">
    <div class="palette-list" id="palette-list"></div>
    <p class="palette-foot">↑ ↓ naviguer · entrée ouvrir · échap fermer</p>
  </div>
</div>
<script>window.__PAGES=${JSON.stringify(
    site.pages.filter((p) => p.slug).map((p) => ({
      title: p.title,
      slug: p.slug,
      group: p.group,
      desc: p.desc,
      url: "/" + p.slug + "/",
    }))
  )}</script>
<script src="/assets/app.js?v=${site.assetVersion}" defer></script>
</body>
</html>
`;
}

export function render404(site) {
  const page = {
    slug: "",
    group: "Erreur 404",
    title: "Page introuvable",
    desc: "Cette page n'existe pas. Retrouve le téléchargement, la documentation ou la recherche du site.",
    body: `  <div class="wrap page">
    <div class="page-head">
      <div>
        <p class="kicker">[ erreur 404 ] — unslop</p>
        <h1>Cette page n'existe pas.</h1>
        <p class="lede">Adresse mal orthographiée, page déplacée ou lien périmé. Rien n'est perdu : le reste du site est là.</p>
      </div>
    </div>
    <div class="body">
      <div class="prose">
        <div class="btn-row">
          <a class="btn primary" href="/download/">Télécharger Unslop</a>
          <a class="btn" href="/quick-start/">Démarrage rapide</a>
          <a class="btn" href="/docs/">Documentation</a>
          <button class="btn" type="button" data-open-search>Chercher une page</button>
        </div>
        <h2>Les raccourcis les plus demandés</h2>
        <div class="grid">
          <div class="card"><span class="tag">Commencer</span><h3><a href="/quick-start/">Démarrage rapide</a></h3><p>Installer et compiler ton premier mega-prompt en moins de cinq minutes.</p></div>
          <div class="card"><span class="tag">Comprendre</span><h3><a href="/features/">Fonctionnalités</a></h3><p>Toutes les formules et le catalogue de commandes.</p></div>
          <div class="card"><span class="tag">Vérifier</span><h3><a href="/security/">Sécurité et empreintes</a></h3><p>SHA256 de l'installeur et ce que le logiciel n'envoie pas.</p></div>
          <div class="card"><span class="tag">Aider</span><h3><a href="/report/">Signaler un bug</a></h3><p>Un lien cassé ? Ouvre une issue, elle est lue.</p></div>
        </div>
        <p class="note">Si tu es arrivé ici depuis un lien du site, <a href="/report/">signale-le</a> : c'est corrigé au prochain passage.</p>
      </div>
      <aside aria-label="Pages voisines">
        <p class="rail-title">Plan du site</p>
        <div class="rail"><ul><li><a href="/sitemap/">Toutes les pages</a></li></ul></div>
      </aside>
    </div>
  </div>`,
  };
  return renderPage(page, site);
}
