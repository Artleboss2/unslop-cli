// Pages du cœur du site : accueil, téléchargement, fonctionnalités, démo,
// captures d'écran, philosophie du gratuit.

const tuiMock = `
<div class="tui" aria-label="Aperçu de l'interface terminal d'Unslop">
  <div class="tui-head">
    <span class="logo">UNSLOP</span>
    <span class="sep">|</span>
    <span class="ok">CLÉ CONNECTÉE</span>
    <span class="sep">|</span>
    <span>nvidia/nemotron-3-ultra-550b-a55b</span>
  </div>
  <div class="tui-view">
    <h4>Contraintes techniques</h4>
    <p>Site vitrine d'un studio d'architecture à Lyon. Grille 12 colonnes à spans irréguliers, unité verticale 8 px, contraste AA.</p>
    <h4>Interdits</h4>
    <ul><li>Dégradés violet/bleu, grille symétrique de trois cartes, slogans creux</li><li>Lorem ipsum, icônes emoji, ombres floues décoratives</li></ul>
    <h4>Livrables</h4>
    <ul><li>Un seul fichier de tokens CSS</li><li>Aucun <code>// TODO</code>, aucune fonction vide</li></ul>
  </div>
  <div class="tui-pop">
    <div class="tui-pop-row active"><span>/godmode</span><span>formule</span><span>Architecte senior zéro compromis</span></div>
    <div class="tui-pop-row"><span>/web</span><span>formule</span><span>Architecture web anti-slop</span></div>
    <div class="tui-pop-row"><span>/zero_deps</span><span>formule</span><span>Aucune dépendance tierce</span></div>
  </div>
  <div class="tui-input"><span>/web /godmode site vitrine studio d'architecture à Lyon</span><span class="caret"></span></div>
  <div class="tui-foot">Entrée compiler · Ctrl+C copier · Ctrl+Q quitter</div>
</div>`;

const wordmark = [
  " _   _              _              _",
  "| | | |_ __   ___  | | ___  _ __  | |",
  "| | | | '_ \\ / __| | |/ _ \\| '_ \\ | |",
  "| |_| | | | |\\__ \\ | | (_) | |_) ||_|",
  " \\___/|_| |_||___/ |_|\\___/| .__/ (_)",
  "                           |_|",
].join("\n");

const splitMock = `
<div class="split" aria-label="Aperçu de l'overlay en split screen">
  <div class="split-app">
    <div class="bar w70"></div>
    <div class="bar w85"></div>
    <div class="bar w45"></div>
    <div class="bar w70"></div>
    <div class="bar w45"></div>
    <div class="bar w85"></div>
    <div class="bar w70"></div>
    <p style="margin-top:14px">Application au premier plan, réduite à gauche</p>
  </div>
  <div class="split-panel">
    <div class="head"><span>UNSLOP</span><span class="model">nemotron-3-ultra</span><span>×</span></div>
    <div class="thread">
      <p class="bubble">/3d_web scène de produit pilotée au scroll</p>
      <p class="answer"><b>Contraintes techniques</b><br>Three.js + Drei, glTF compressé Draco, caméra sur spline Catmull-Rom, 55 fps sur laptop intégré…</p>
    </div>
    <div class="composer">
      <div class="field"><span>Écris ton idée…</span><span>↑</span></div>
    </div>
  </div>
</div>`;

export default [
  {
    slug: "",
    title: "Unslop",
    group: "Produit",
    desc: "Unslop transforme une idée vague en mega-prompt anti-slop : cahier des charges structuré, prêt à coller dans ton agent de code. Gratuit, open source, sans compte.",
    lede: "",
    body: `
  <section class="wrap hero">
    <div class="hero-grid">
      <div>
        <div class="meta-line">
          <span class="stamp inv">v1.2.0</span>
          <span class="stamp">MIT</span>
          <span class="stamp tilt coral">0 €</span>
          <span class="stamp">Sans compte</span>
        </div>
        <h1>Une idée floue.<br><span class="out">Un prompt qui tient debout.</span></h1>
        <p class="lede">Unslop prend ce que tu as dans la tête et le passe au crible : contraintes techniques, direction artistique, interdits, livrables, critères de vérification. Tu colles le résultat dans l'agent de code de ton choix.</p>
        <div class="btn-row">
          <a class="btn primary" href="/download/">Télécharger</a>
          <a class="btn" href="/demo/">Démo — sans installer</a>
        </div>
        <p class="mono small" style="color:var(--faint);margin-top:20px">4 120 416 octets · SHA256 publié · 0 cookie · 0 télémétrie</p>
      </div>
      <div>
        <div class="ascii-logo">
          <pre>${wordmark}</pre>
          <div class="bar-line">
            <span>compilation locale</span>
            <span class="bar-blocks"></span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
    <div class="stat-strip">
      <div><b>12</b><span>formules prêtes</span></div>
      <div><b>7</b><span>dépendances rust</span></div>
      <div><b>0</b><span>compte à créer</span></div>
      <div><b>1</b><span>binaire, pas de service</span></div>
    </div>
  </section>

  <section class="wrap page">
    <div class="body">
      <div class="prose">
        <h2>Le problème, en une phrase</h2>
        <p>Un LLM à qui tu demandes « un site pour mon studio » produit un site générique : dégradé violet, trois cartes alignées, slogan creux, <code>// TODO</code> dans le code. Le problème n'est pas le modèle, c'est la demande. Unslop répare la demande.</p>

        <h2>Comment ça marche</h2>
        <ol class="steps">
          <li><h3>Tu écris l'idée, en français, comme elle vient</h3><p>« site vitrine pour un studio d'architecture à Lyon ».</p></li>
          <li><h3>Tu ajoutes des formules avec <code>/</code></h3><p>L'autocomplétion filtre en temps réel. Chaque formule ajoute un bloc de contraintes écrit à la main : stack, interdits, budgets, critères de vérification.</p></li>
          <li><h3>Entrée : le mega-prompt s'écrit</h3><p>Rendu en Markdown dans le terminal, copiable en un raccourci. Avec une clé NVIDIA NIM, le modèle rédige le cahier des charges complet ; sans clé, Unslop assemble les blocs localement.</p></li>
        </ol>

        <h2>L'interface, pour de vrai</h2>
        <p>Pas de fenêtre à charger : un terminal, un rendu Markdown, une barre de saisie. L'overlay reprend exactement le même catalogue, avec la même saisie.</p>
        ${tuiMock}

        <h2>Ce qui le distingue</h2>
        <div class="grid">
          <div class="card"><span class="tag">Terminal</span><h3>Une TUI complète, pas un formulaire</h3><p>Rendu Markdown, défilement, historique, presse-papier, autocomplétion au clavier. Tout tient dans un terminal.</p></div>
          <div class="card"><span class="tag">Rust</span><h3>Léger et prévisible</h3><p>Pas de runtime async, pas d'Electron, sept dépendances. Pensé pour un portable modeste, pas pour un serveur.</p></div>
          <div class="card"><span class="tag">Overlay</span><h3>À côté de ton app, pas à sa place</h3><p><code>Ctrl+Alt+U</code> ouvre le side chat en split screen, à droite de la fenêtre active. Aucune application n'est modifiée.</p></div>
          <div class="card"><span class="tag">Données</span><h3>Rien ne sort sans clé</h3><p>Config locale, zéro télémétrie. Sans clé API, Unslop travaille hors-ligne.</p></div>
        </div>

        <h2>Les formules</h2>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Commande</th><th>Ce qu'elle impose</th></tr></thead>
            <tbody>
              <tr><td><code>/web</code></td><td>Architecture web anti-slop, échelle typographique, grille irrégulière, budgets de performance</td></tr>
              <tr><td><code>/scroll_video</code></td><td>Scrollytelling GSAP + Lenis, séquences WebP/AVIF ou MP4 scrubbé, commandes FFmpeg</td></tr>
              <tr><td><code>/3d_web</code></td><td>Scène Three.js pilotée au scroll, glTF + Draco, 55 fps minimum</td></tr>
              <tr><td><code>/cinematic_ui</code></td><td>Shaders GLSL, View Transitions, typographie cinétique</td></tr>
              <tr><td><code>/brutalist</code></td><td>Bordures franches, monospace massive, zéro ombre floue</td></tr>
              <tr><td><code>/desktop_app</code></td><td>Bureau natif léger, Electron interdit</td></tr>
              <tr><td><code>/ios_app</code></td><td>SwiftUI iOS 17+, HIG, retours haptiques</td></tr>
              <tr><td><code>/apk_app</code></td><td>Kotlin + Compose, MVVM, Material 3</td></tr>
              <tr><td><code>/cli_tool</code></td><td>Outil POSIX : stdin/stdout/stderr, codes de sortie, <code>NO_COLOR</code></td></tr>
              <tr><td><code>/godmode</code></td><td>Architecte senior : code complet, cas limites, zéro TODO</td></tr>
              <tr><td><code>/no_yapping</code></td><td>L'IA cible produit le résultat, sans introduction ni conclusion</td></tr>
              <tr><td><code>/zero_deps</code></td><td>APIs natives uniquement</td></tr>
            </tbody>
          </table>
        </div>
        <p><a href="/features/">Le détail de chaque formule</a> avec les réglages <code>/api</code>, <code>/model</code>, <code>/update</code> et <code>/integration</code>.</p>

        <h2>L'overlay, en split screen</h2>
        <p>L'installeur Windows pose aussi <code>unslop-gui.exe</code> : une fenêtre discrète qui s'ancre à droite de l'écran, sur environ 34 % de la largeur. Elle démarre masquée et lit la même configuration que le CLI.</p>
        ${splitMock}
        <figcaption>Aperçu de l'overlay : la fenêtre au premier plan garde sa place à gauche, Unslop occupe la bande droite.</figcaption>

        <h2>Gratuit, et ça ne changera pas</h2>
        <p>Unslop est un projet passion, publié sous licence MIT. Pas de version premium, pas de compte, pas de limite cachée. Le coût réel du projet, c'est le temps ; les explications sont sur <a href="/why-free/">Pourquoi c'est gratuit</a>.</p>
        <div class="btn-row">
          <a class="btn primary" href="/download/">Télécharger v1.2.0</a>
          <a class="btn" href="/quick-start/">Démarrage rapide</a>
        </div>
      </div>
      <aside aria-label="Accès rapides">
        <p class="rail-title">Accès rapides</p>
        <div class="rail">
          <ul>
            <li><a href="/download/">Télécharger l'installeur</a></li>
            <li><a href="/demo/">Démo dans le navigateur</a></li>
            <li><a href="/quick-start/">Démarrage rapide</a></li>
            <li><a href="/docs/">Documentation</a></li>
            <li><a href="/features/">Toutes les formules</a></li>
            <li><a href="/security/">Vérifier l'empreinte</a></li>
          </ul>
        </div>
        <p class="rail-title" style="margin-top:24px">Fiche technique</p>
        <div class="hash" style="grid-template-columns:1fr">
          <div>
            <span class="hash-label">Installateur 1.2.0</span>
            <code>4 120 416 octets</code>
          </div>
        </div>
        <p class="small muted" style="line-height:1.6">Rust, terminal, sept dépendances, aucun service à joindre. Sans clé API, il travaille hors-ligne.</p>
        <p class="rail-title" style="margin-top:24px">Gratuit, pour de vrai</p>
        <div class="rail">
          <ul>
            <li><a href="/why-free/">Le modèle économique</a></li>
            <li><a href="/license/">Licence MIT</a></li>
            <li><a href="/source/">Code source</a></li>
          </ul>
        </div>
      </aside>
    </div>
  </section>
  `,
  },

  {
    slug: "download",
    title: "Téléchargement",
    group: "Produit",
    desc: "Télécharge Unslop pour Windows (installeur Inno), ou compile-le depuis les sources sur macOS et Linux. Empreintes SHA256 publiées, aucun compte requis.",
    lede: "Un installeur pour Windows, un binaire à compiler pour macOS et Linux. Aucune version mobile : Unslop est un outil de bureau et de terminal.",
    body: `
      <h2>Windows — installeur recommandé</h2>
      <div class="banner"><strong>Version 1.2.0</strong> · 4 120 416 octets · <span class="mono">Unslop-Setup-1.2.0.exe</span></div>
      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli/releases/download/v1.2.0/Unslop-Setup-1.2.0.exe">Télécharger l'installeur</a>
        <a class="btn" href="https://github.com/Artleboss2/unslop-cli/releases">Toutes les versions</a>
      </div>
      <p class="note">L'installeur n'est pas signé par un certificat commercial. Windows SmartScreen peut afficher un avertissement : vérifie l'empreinte SHA256 ci-dessous avant de lancer le fichier.</p>
      <p>Ce que fait l'installeur :</p>
      <ul class="check">
        <li>installe <code>unslop.exe</code> et <code>unslop-gui.exe</code> dans <code>%LOCALAPPDATA%\\Programs\\Unslop</code> ;</li>
        <li>ajoute ce dossier au <code>PATH</code> utilisateur, sans droits administrateur ;</li>
        <li>ajoute une entrée Run pour l'overlay, retirée à la désinstallation ;</li>
        <li>affiche une fenêtre noire unique, logo ASCII et barre de progression monochrome.</li>
      </ul>

      <h3>Winget</h3>
      <p>Le manifeste <code>Artleboss2.Unslop</code> est soumis au dépôt communautaire. Quand la pull request sera acceptée :</p>
      <pre><code>winget install Artleboss2.Unslop
winget upgrade Artleboss2.Unslop</code></pre>
      <p class="note">Statut actuel : validation technique passée, en attente d'un modérateur. En attendant, utilise l'installeur ou compile les sources.</p>

      <h2>macOS et Linux — depuis les sources</h2>
      <p>Il n'y a pas encore d'installeur pour ces systèmes. Le CLI se compile en une commande et fonctionne dans n'importe quel terminal. L'overlay graphique, lui, est spécifique à Windows.</p>
      <pre><code>git clone https://github.com/Artleboss2/unslop-cli
cd unslop-cli
cargo build --release
./target/release/unslop</code></pre>
      <p>Ou, pour l'installer dans <code>~/.cargo/bin</code> :</p>
      <pre><code>cargo install --path .</code></pre>
      <p>La configuration est créée au premier lancement dans <code>~/.config/unslop/config.json</code>.</p>

      <h2>Mobile</h2>
      <p>Aucune application Android ou iOS, et aucune prévue. Unslop est une interface terminal et un overlay de bureau : la contrainte n'est pas technique, elle est d'usage. Un téléphone n'a ni terminal confortable ni fenêtre à côté de laquelle s'ancrer.</p>

      <h2>Quel fichier choisir</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Besoin</th><th>Choix</th><th>Remarque</th></tr></thead>
          <tbody>
            <tr><td>Windows, usage quotidien</td><td><code>Unslop-Setup-1.2.0.exe</code></td><td>CLI + overlay, PATH configuré, désinstallation propre</td></tr>
            <tr><td>Windows, gestionnaire de paquets</td><td><code>winget install Artleboss2.Unslop</code></td><td>Disponible après acceptation du manifeste</td></tr>
            <tr><td>macOS / Linux</td><td>Sources, <code>cargo build --release</code></td><td>CLI seul, binaire natif</td></tr>
            <tr><td>Vieille machine, version précédente</td><td><a href="/old-versions/">Versions archivées</a></td><td>1.1.0, 1.0.2, 1.0.1</td></tr>
            <tr><td>Vérifier un fichier déjà téléchargé</td><td><a href="/security/">Sécurité et empreintes</a></td><td>SHA256 publié avec l'asset</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Après le téléchargement</h2>
      <ol class="steps">
        <li><h3>Lance l'installeur</h3><p>Une seule fenêtre, aucune option piège, aucun logiciel supplémentaire.</p></li>
        <li><h3>Ouvre un terminal et tape <code>unslop</code></h3><p>L'interface s'affiche dans la fenêtre du terminal.</p></li>
        <li><h3>Colle ta clé NIM, ou pas</h3><p><code>/api nvapi-…</code> active le modèle. Sans clé, l'assemblage local fonctionne.</p></li>
        <li><h3>Compile une première idée</h3><p><a href="/quick-start/">Le guide de démarrage</a> prend cinq minutes.</p></li>
      </ol>`,
  },

  {
    slug: "features",
    title: "Fonctionnalités",
    group: "Produit",
    desc: "Catalogue complet des formules Unslop, réglages /api /model /update /integration, interface terminal, overlay en split screen, mode hors-ligne et robustesse réseau.",
    lede: "Tout ce que fait Unslop, sans liste marketing : formules, réglages, interface, overlay, mode hors-ligne et gestion des erreurs.",
    body: `
      <h2>Les formules de compilation</h2>
      <p>Une formule est un bloc de contraintes écrit à la main, injecté dans ton prompt. Elle est indépendante du modèle : elle dit quoi faire, avec quoi, et comment vérifier.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Commande</th><th>Usage</th><th>Ce que le bloc impose</th></tr></thead>
          <tbody>
            <tr><td><code>/web</code></td><td>Site vitrine, portfolio, produit</td><td>Échelle de sept tailles maximum, grille 12 colonnes à spans irréguliers, unité 8 px, contraste AA, budgets LCP/CLS/INP</td></tr>
            <tr><td><code>/scroll_video</code></td><td>Page produit scrollytelling</td><td>GSAP + ScrollTrigger, Lenis, séquences WebP/AVIF sur <code>canvas</code> ou MP4 <code>faststart</code>, commandes FFmpeg, fallback statique</td></tr>
            <tr><td><code>/3d_web</code></td><td>Scène 3D pilotée au scroll</td><td>Three.js ou R3F + Drei, glTF + Draco, caméra sur spline, 55 fps sur portable, libération mémoire</td></tr>
            <tr><td><code>/cinematic_ui</code></td><td>Interface à forte présence visuelle</td><td>Shaders GLSL, View Transitions API, parallaxe, typographie cinétique sans dépendance payante</td></tr>
            <tr><td><code>/brutalist</code></td><td>Direction artistique néo-brutaliste</td><td>Bordures franches, monospace massive, zéro ombre floue, hiérarchie par le contraste</td></tr>
            <tr><td><code>/desktop_app</code></td><td>Application de bureau native</td><td>Tauri 2, egui/iced ou Fyne, Electron interdit, empreinte mémoire mesurée</td></tr>
            <tr><td><code>/ios_app</code></td><td>Application iOS</td><td>SwiftUI iOS 17+, <code>@Observable</code>, HIG, retours haptiques, états vides et erreurs</td></tr>
            <tr><td><code>/apk_app</code></td><td>Application Android</td><td>Kotlin + Jetpack Compose, MVVM, Material 3, cycle de vie et configuration changée</td></tr>
            <tr><td><code>/cli_tool</code></td><td>Outil en ligne de commande</td><td>stdin/stdout/stderr séparés, codes de sortie, <code>NO_COLOR</code>, zéro blabla</td></tr>
            <tr><td><code>/godmode</code></td><td>Livrable complet</td><td>Code entier, cas limites exhaustifs, zéro <code>// TODO</code>, critère d'acceptation exécutable</td></tr>
            <tr><td><code>/no_yapping</code></td><td>Réponse directe</td><td>L'outil cible ne produit que le résultat, sans introduction ni conclusion</td></tr>
            <tr><td><code>/zero_deps</code></td><td>Dépendances minimales</td><td>APIs natives seulement, aucune crate ou lib tierce, taille mesurée</td></tr>
          </tbody>
        </table>
      </div>
      <p>Les formules se combinent : <code>/web /godmode</code> donne un site complet avec exigence de finition, <code>/3d_web /scroll_video</code> superpose les deux pipelines.</p>

      <h2>Les réglages</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Saisie</th><th>Effet</th></tr></thead>
          <tbody>
            <tr><td><code>/api nvapi-…</code></td><td>Enregistre la clé NVIDIA NIM dans <code>config.json</code>, immédiatement</td></tr>
            <tr><td><code>/model</code></td><td>Liste tout le catalogue accessible avec ta clé via <code>/v1/models</code></td></tr>
            <tr><td><code>/model &lt;nom&gt;</code></td><td>Change de modèle et le persiste</td></tr>
            <tr><td><code>/update</code></td><td>Tableau Markdown de toutes les versions publiées et de leur état</td></tr>
            <tr><td><code>/update v1.0.1</code></td><td>Télécharge et relance l'installeur de cette version précise</td></tr>
            <tr><td><code>/update latest</code></td><td>La version stable la plus récente</td></tr>
            <tr><td><code>/integration</code></td><td>Connecteurs MCP enregistrés et exemples publics</td></tr>
            <tr><td><code>/integration https://…/sse</code></td><td>Valide l'URL, en déduit un nom, persiste le connecteur</td></tr>
          </tbody>
        </table>
      </div>

      <h2>L'interface terminal</h2>
      <div class="grid">
        <div class="card"><span class="tag">En-tête</span><h3>État lisible d'un coup d'œil</h3><p>Logo ASCII en dégradé de gris, clé <code>CONNECTÉE</code> ou <code>MANQUANTE</code>, modèle actif, raccourcis.</p></div>
        <div class="card"><span class="tag">Viewport</span><h3>Markdown rendu</h3><p>Titres sans dièses, gras, italique, code, listes, tables alignées, citations, défilement et spinner pendant l'appel réseau.</p></div>
        <div class="card"><span class="tag">Popup</span><h3>Autocomplétion au clavier</h3><p><code>/</code> ouvre la liste, <code>↑↓</code> navigue, <code>Tab</code> complète, <code>Échap</code> ferme.</p></div>
        <div class="card"><span class="tag">Barre de saisie</span><h3>Édition complète</h3><p>Curseur visible, correction, historique de session, <code>Ctrl+U</code> efface la ligne.</p></div>
      </div>

      <h2>L'overlay en split screen</h2>
      <p><code>unslop-gui.exe</code> est une fenêtre Tauri 2 qui vit à côté des autres applications.</p>
      <ul class="check">
        <li><code>Ctrl+Alt+U</code> affiche, ramène au premier plan ou masque la fenêtre ;</li>
        <li>à l'affichage, la fenêtre active est réduite à gauche et Unslop s'ancre à droite sur 34 % de la largeur (380 à 640 px) ;</li>
        <li>au masquage, la fenêtre déplacée retrouve sa taille et sa position exactes ;</li>
        <li>même autocomplétion que le CLI, même catalogue, même persona ;</li>
        <li><code>Échap</code> masque la fenêtre au lieu de la fermer ;</li>
        <li>au démarrage de session, elle est lancée mais invisible.</li>
      </ul>
      <p>Aucune application tierce n'est patchée, injectée ou modifiée : Unslop déplace des fenêtres par les API Win32, il ne touche pas à leur contenu.</p>

      <h2>Fonctionnement hors-ligne</h2>
      <p>Sans clé API, Unslop ne bloque pas : il assemble localement un mega-prompt structuré à partir des mêmes blocs, affiche un bandeau de rappel, et le prompt reste utilisable. C'est aussi le mode utilisé par la <a href="/demo/">démo du navigateur</a>.</p>

      <h2>Robustesse réseau</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Réponse</th><th>Ce qu'Unslop fait</th></tr></thead>
          <tbody>
            <tr><td>400</td><td>Paramètre d'échantillonnage refusé : nouvel essai sans <code>temperature</code> ni <code>top_p</code></td></tr>
            <tr><td>401 / 403</td><td>Message explicite sur la clé, sans perdre la saisie</td></tr>
            <tr><td>404</td><td>Modèle inconnu, avec renvoi vers <code>/model</code></td></tr>
            <tr><td>410</td><td>Modèle retiré du catalogue : migration automatique de la configuration</td></tr>
            <tr><td>429</td><td>Quota atteint, message clair, aucun plantage</td></tr>
            <tr><td>5xx</td><td>Service indisponible, la saisie reste dans la barre</td></tr>
            <tr><td><code>content: null</code></td><td>Le raisonnement interne n'est jamais affiché à la place du prompt : Unslop explique et propose <code>/model</code></td></tr>
          </tbody>
        </table>
      </div>

      <h2>Ce qu'Unslop ne fait pas</h2>
      <ul>
        <li>Il n'écrit pas ton application à ta place : il écrit la demande, pas le code.</li>
        <li>Il ne stocke pas tes prompts sur un serveur : il n'y a pas de serveur Unslop.</li>
        <li>Il ne propose pas de compte, de synchronisation ni d'historique dans le cloud.</li>
        <li>Il ne remplace pas la clé NIM : sans clé, la compilation locale est plus courte, pas magique.</li>
      </ul>`,
  },

  {
    slug: "demo",
    title: "Démo en direct",
    group: "Produit",
    desc: "Essaie Unslop dans le navigateur : tape une idée, ajoute des formules avec /, et vois le mega-prompt assemblé localement, sans clé API ni compte.",
    lede: "La démo reprend le vrai catalogue de formules et assemble le prompt dans ton navigateur. Aucun appel réseau, aucune clé API, rien n'est envoyé.",
    body: `
      <div class="demo">
        <div class="btn-row" style="padding:12px;border-bottom:var(--bw) solid var(--line);background:var(--ink-2)">
          <span class="mono" style="font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--faint)">exemples</span>
          <button class="btn small" type="button" data-example="/web /godmode site vitrine pour un studio d'architecture à Lyon">/web</button>
          <button class="btn small" type="button" data-example="/3d_web /scroll_video page produit avec une scène pilotée au scroll">/3d_web</button>
          <button class="btn small" type="button" data-example="/cli_tool /zero_deps outil qui renomme des photos par date EXIF">/cli_tool</button>
          <button class="btn small" type="button" data-example="/brutalist /no_yapping landing pour un festival de jazz, ton sombre">/brutalist</button>
        </div>
        <div id="demo" class="tui" style="border:0;box-shadow:none;margin:0">
          <div class="tui-head">
            <span class="logo">UNSLOP</span>
            <span class="sep">|</span>
            <span class="ok">MODE LOCAL</span>
            <span class="sep">|</span>
            <span>catalogue partagé · aucun appel réseau</span>
          </div>
          <div class="demo-view" id="demo-view" aria-live="polite"></div>
          <div class="demo-pop" id="demo-pop" hidden></div>
          <div class="tui-input">
            <span style="color:var(--faint);font-weight:700">&gt;</span>
            <textarea id="demo-idea" rows="1" spellcheck="false" aria-label="Idée à compiler">/web /godmode site vitrine pour un studio d'architecture à Lyon</textarea>
          </div>
          <div class="tui-foot demo-foot">
            <span>entrée compile · tab complète · ↑↓ navigue · ctrl+entrée copie</span>
            <span class="spacer"></span>
            <button class="demo-chip" type="button" id="demo-copy" style="border-color:var(--edge);color:var(--fg)">copier</button>
            <button class="demo-chip" type="button" id="demo-clear" style="border-color:var(--line-2);color:var(--muted)">vider</button>
          </div>
          <div class="demo-meta" id="demo-meta"></div>
        </div>
      </div>

      <h2>Comment utiliser la démo</h2>
      <ol class="steps">
        <li><h3>Tape une idée</h3><p>Une phrase suffit : « outil qui trie mes photos par date EXIF ».</p></li>
        <li><h3>Tape <code>/</code> pour ouvrir la liste</h3><p><code>↑↓</code> navigue, <code>Tab</code> ou <code>Entrée</code> complète, exactement comme dans le terminal.</p></li>
        <li><h3>Lis le prompt</h3><p>Règles anti-slop de base, puis un bloc par formule, puis ta demande. Le compteur indique les caractères produits.</p></li>
        <li><h3>Copie-le</h3><p>Sélectionne la sortie et colle-la dans ton agent. Dans le CLI, <code>Ctrl+C</code> copie directement.</p></li>
      </ol>

      <h2>Ce que la démo ne fait pas</h2>
      <p>Elle n'appelle aucun modèle. Le texte assemblé est le mode hors-ligne du CLI : les blocs de contraintes sont réels, la rédaction finale par le modèle ne l'est pas. Pour obtenir le cahier des charges complet rédigé par NVIDIA NIM, il faut <a href="/download/">installer Unslop</a> et enregistrer une clé avec <code>/api</code>.</p>
      <p class="note">Le fichier <code>commands.json</code> servi ici est celui du dépôt, généré depuis <code>src/commands.rs</code>. Il est identique à celui qu'utilise l'overlay : la démo ne peut pas dériver du vrai catalogue.</p>

      <h2>Une compilation réelle, en vidéo</h2>
      <p>Il n'y a pas encore d'enregistrement publié. En attendant, voici la transcription d'une session réelle, du premier caractère à la copie :</p>
      <div class="term">
        <div class="term-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="term-title">unslop — session</span></div>
        <div class="term-body"><span class="dim">$</span> unslop
<span class="dim">[en-tête]</span> UNSLOP <span class="dim">|</span> CLÉ CONNECTÉE <span class="dim">|</span> nvidia/nemotron-3-ultra-550b-a55b

<span class="bright">&gt;</span> /api nvapi-<span class="dim">••••</span>
<span class="dim">clé enregistrée dans config.json</span>

<span class="bright">&gt;</span> /web /scroll_video /godmode  site vitrine pour un studio d'architecture à Lyon
<span class="dim">compilation…  (Ctrl+C pour copier dès la fin)</span>

<span class="dim">## Contraintes techniques</span>
<span class="dim">- Grille 12 colonnes, spans 7/5 et 5/7, unité verticale 8 px</span>
<span class="dim">- Trois sections scrollées, séquence de 180 frames WebP qualité 78</span>
<span class="dim">- Budget : LCP &lt; 2,0 s, CLS &lt; 0,05, assets &lt; 6 Mo</span>

<span class="bright">Ctrl+C</span> <span class="dim">→ mega-prompt copié (7 812 caractères)</span></div>
      </div>

      <h2>Essayer le terminal pour de vrai</h2>
      <p>Sous Windows, l'installeur suffit. Ailleurs, deux commandes :</p>
      <pre><code>cargo install --path .
unslop</code></pre>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger</a>
        <a class="btn" href="/quick-start/">Démarrage rapide</a>
      </div>`,
  },

  {
    slug: "screenshots",
    title: "Captures d'écran",
    group: "Produit",
    desc: "Visuels de l'interface Unslop : terminal complet, autocomplétion des formules, overlay en split screen, tableau des versions et configuration.",
    lede: "L'interface est monochrome par choix : noir, blanc, nuances de gris. Voici les écrans clés, reconstitués à partir de l'interface réelle.",
    body: `
      <p class="note">Ces visuels sont des reconstitutions HTML des écrans du logiciel (mêmes textes, mêmes raccourcis, même palette). Les captures natives seront ajoutées ici après la prochaine release.</p>

      <h2>Le terminal, juste après une compilation</h2>
      <figure>
        ${tuiMock}
        <figcaption>En-tête (clé + modèle), mega-prompt rendu en Markdown, popup d'autocomplétion, barre de saisie, rappel des raccourcis.</figcaption>
      </figure>

      <h2>L'autocomplétion des formules</h2>
      <figure>
        <div class="tui">
          <div class="tui-head"><span class="logo">UNSLOP</span><span class="sep">|</span><span class="ok">CLÉ CONNECTÉE</span><span class="sep">|</span><span>minimaxai/minimax-m3.1-flash</span></div>
          <div class="tui-view"><p class="muted">Tape <code>/</code> pour voir les formules, <code>↑↓</code> pour naviguer, <code>Tab</code> pour compléter.</p></div>
          <div class="tui-pop">
            <div class="tui-pop-row"><span>/scroll_video</span><span>formule</span><span>Scrollytelling vidéo synchrone</span></div>
            <div class="tui-pop-row active"><span>/3d_web</span><span>formule</span><span>Scène 3D interactive pilotée au scroll</span></div>
            <div class="tui-pop-row"><span>/cinematic_ui</span><span>formule</span><span>Shaders, transitions, typographie cinétique</span></div>
            <div class="tui-pop-row"><span>/brutalist</span><span>formule</span><span>Direction artistique néo-brutaliste</span></div>
          </div>
          <div class="tui-input"><span>/3d</span><span class="caret"></span></div>
          <div class="tui-foot">↑↓ naviguer · Tab compléter · Échap fermer</div>
        </div>
        <figcaption>Le filtre agit sur trois lettres. La ligne active est surlignée, jamais colorée.</figcaption>
      </figure>

      <h2>L'overlay en split screen</h2>
      <figure>
        ${splitMock}
        <figcaption>À droite, la bande Unslop (380 à 640 px). À gauche, l'application au premier plan, réduite mais intacte.</figcaption>
      </figure>

      <h2>Le tableau des versions</h2>
      <figure>
        <div class="term">
          <div class="term-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="term-title">/update</span></div>
          <div class="term-body"><span class="dim">|</span> version <span class="dim">|</span> date       <span class="dim">|</span> installeur                  <span class="dim">|</span> état
<span class="dim">|</span>---------<span class="dim">|</span>------------<span class="dim">|</span>-----------------------------<span class="dim">|</span>-------------
<span class="dim">|</span> v1.2.0  <span class="dim">|</span> 2026-12-07 <span class="dim">|</span> Unslop-Setup-1.2.0.exe      <span class="dim">|</span> <span class="bright">installée</span>
<span class="dim">|</span> v1.1.0  <span class="dim">|</span> 2026-12-07 <span class="dim">|</span> Unslop-Setup-1.1.0.exe      <span class="dim">|</span> disponible
<span class="dim">|</span> v1.0.2  <span class="dim">|</span> 2026-12-07 <span class="dim">|</span> Unslop-Setup-1.0.2.exe      <span class="dim">|</span> disponible
<span class="dim">|</span> v1.0.1  <span class="dim">|</span> 2026-12-07 <span class="dim">|</span> Unslop-Setup-1.0.1.exe      <span class="dim">|</span> disponible

<span class="dim">/update v1.0.2 pour installer une version précise.</span></div>
        </div>
        <figcaption>Tableau Markdown rendu dans le viewport : chaque release publiée, son tag et son état local.</figcaption>
      </figure>

      <h2>La configuration</h2>
      <figure>
        <div class="term">
          <div class="term-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="term-title">%APPDATA%\\unslop\\config.json</span></div>
          <div class="term-body">{
  <span class="hi">"api_key"</span>: <span class="dim">"nvapi-…"</span>,
  <span class="hi">"model"</span>: <span class="dim">"nvidia/nemotron-3-ultra-550b-a55b"</span>,
  <span class="hi">"endpoint"</span>: <span class="dim">"https://integrate.api.nvidia.com/v1/chat/completions"</span>,
  <span class="hi">"temperature"</span>: 0.4,
  <span class="hi">"max_tokens"</span>: 4096,
  <span class="hi">"integrations"</span>: [
    { <span class="hi">"name"</span>: <span class="dim">"mcp.notion.com"</span>, <span class="hi">"url"</span>: <span class="dim">"https://mcp.notion.com/sse"</span> }
  ]
}</div>
        </div>
        <figcaption>Écriture atomique : fichier temporaire puis renommage. Un JSON corrompu est réinitialisé avec un avertissement, jamais en silence.</figcaption>
      </figure>

      <h2>Ce que tu ne verras pas</h2>
      <ul>
        <li>Aucune couleur hors niveaux de gris.</li>
        <li>Aucune fenêtre d'accueil, aucune publicité, aucun écran de connexion.</li>
        <li>Aucune barre de progression animée en couleur : les barres sont en blocs ASCII monochromes.</li>
        <li>Aucune icône emoji : les repères sont typographiques.</li>
      </ul>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger pour Windows</a>
        <a class="btn" href="/demo/">Essayer la démo</a>
      </div>`,
  },

  {
    slug: "why-free",
    title: "Pourquoi c'est gratuit",
    group: "Produit",
    desc: "Unslop est gratuit et le restera : projet passion, licence MIT, aucun compte, aucune version premium, aucun frais caché. Voilà ce que ça implique.",
    lede: "Pas de version premium cachée, pas de limite au bout de dix prompts, pas de compte à créer. Voici le modèle réel, avec ses coûts et ses limites.",
    body: `
      <h2>Le modèle, sans détour</h2>
      <p>Unslop est écrit par une seule personne, sur son temps libre, et publié sous licence MIT. Il n'y a pas de société derrière, pas d'investisseur, pas de plan de monétisation. Le logiciel est gratuit parce qu'il n'a jamais eu de raison d'être payant : c'est un outil que son auteur utilise tous les jours.</p>
      <p>Ce que ça veut dire concrètement :</p>
      <ul class="check">
        <li>Aucune fonctionnalité réservée à une version payante.</li>
        <li>Aucune limite de prompts, de projets ou de machines.</li>
        <li>Aucun compte, aucun e-mail à donner, aucune inscription.</li>
        <li>Aucune publicité dans le terminal, aucun panneau de dons au démarrage.</li>
        <li>Aucune télémétrie : aucune statistique d'usage n'est envoyée.</li>
      </ul>

      <h2>Les coûts réels</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Poste</th><th>Qui paie</th><th>Montant</th></tr></thead>
          <tbody>
            <tr><td>Développement</td><td>L'auteur, en temps</td><td>0 € facturé</td></tr>
            <tr><td>Compilation et publication des releases</td><td>GitHub Actions, offre gratuite</td><td>0 €</td></tr>
            <tr><td>Hébergement de ce site</td><td>Hébergement statique</td><td>0 €</td></tr>
            <tr><td>API NVIDIA NIM</td><td>Toi, avec ta clé gratuite</td><td>0 € au tarif gratuit</td></tr>
            <tr><td>Certificat de signature Windows</td><td>Personne, pour l'instant</td><td>Non acheté</td></tr>
          </tbody>
        </table>
      </div>
      <p class="note">La dernière ligne est une limite assumée, pas un oubli : un certificat de signature commercial coûte plusieurs centaines d'euros par an. Sans lui, SmartScreen peut afficher un avertissement au premier lancement. La parade est l'empreinte SHA256, publiée à côté de chaque installeur et vérifiable en une commande.</p>

      <h2>Pourquoi pas de « freemium »</h2>
      <p>Un outil qui compile des prompts n'a pas de coût marginal : pas de serveur à payer par utilisateur, pas de stockage, pas de bande passante. Facturer un accès n'aurait aucun sens économique, et couper des fonctionnalités pour vendre une version « pro » aurait un coût : celui de la confiance.</p>
      <p>La seule dépendance payante possible, c'est l'API du modèle. Elle appartient à NVIDIA, pas à Unslop. Tu peux l'utiliser avec ton propre compte gratuit, ou ne pas l'utiliser du tout : le mode local fonctionne sans clé.</p>

      <h2>Comment le projet survit</h2>
      <ul>
        <li><strong>Le code est ouvert.</strong> Si l'auteur s'arrête, n'importe qui peut reprendre le dépôt : licence MIT, aucune clause restrictive.</li>
        <li><strong>Les dépendances sont peu nombreuses.</strong> Sept bibliothèques, toutes maintenues : le projet ne pourrit pas en un an.</li>
        <li><strong>Le format de sortie est du texte.</strong> Un mega-prompt reste lisible même si l'outil disparaît.</li>
      </ul>

      <h2>Ce que tu peux donner</h2>
      <p>Il n'y a pas de lien de don actif pour l'instant, et il n'y en aura pas de forcé. Ce qui aide vraiment, dans l'ordre :</p>
      <ol>
        <li>un rapport de bug précis (version, OS, étapes, message exact) ;</li>
        <li>un retour d'usage : quelle formule manque, quel bloc produit du bruit ;</li>
        <li>une traduction de l'interface ou de la documentation ;</li>
        <li>une étoile sur le dépôt, si tu veux aider quelqu'un d'autre à le trouver ;</li>
        <li>du code, pour les correctifs et les tests sur macOS et Linux.</li>
      </ol>
      <div class="btn-row">
        <a class="btn" href="/contribute/">Comment contribuer</a>
        <a class="btn" href="/donate/">Soutenir le projet</a>
      </div>

      <h2>La promesse, en une ligne</h2>
      <p>Si un jour une limite payante apparaît dans Unslop, elle sera annoncée dans les <a href="/changelog/">notes de version</a> et dans une release majeure, pas glissée dans une mise à jour silencieuse. Le code resterait de toute façon sous MIT : la version d'avant resterait libre.</p>`,
  },
];
