// Pages techniques : notes de version, feuille de route, archives, sécurité,
// code source, extensibilité, état des services.

export default [
  {
    slug: "changelog",
    title: "Notes de version",
    group: "Projet",
    desc: "Historique des versions publiées d'Unslop : nouveautés, correctifs de validation Winget et détails de chaque release, de la 1.0.1 à la 1.2.0.",
    lede:
      "Chaque version publiée, ce qu'elle change et ce qu'elle corrige. Les releases complètes restent disponibles sur GitHub.",
    body: `        <p>Unslop suit une version sémantique stricte : <code>vMAJOR.MINOR.PATCH</code>. Un tag de ce format déclenche la compilation de l'installeur Windows, la publication de l'asset et la mise à jour du manifeste Winget. Rien n'est publié à la main.</p>

        <h2>v1.2.0 — 2026-12-07</h2>
        <p>La version qui a rendu le paquet acceptable par la validation de <code>microsoft/winget-pkgs</code>. Le logiciel compile le même prompt qu'avant ; c'est le comportement au lancement et l'emballage qui changent.</p>
        <ul class="check">
          <li><strong>Sortie immédiate hors terminal.</strong> Lancé sans console interactive (scripts, CI, validation automatisée), Unslop affiche un message court et rend la main avec le code 0 au lieu d'attendre une touche.</li>
          <li><strong><code>--version</code> et <code>--help</code></strong> répondent sans ouvrir l'interface : <code>unslop 1.2.0</code> d'un côté, le rappel des formules et des raccourcis de l'autre.</li>
          <li><strong>Nom affiché corrigé.</strong> L'installeur et la désinstallation déclarent « Unslop », plus « Unslop 1.2.0 » : c'est le nom attendu par le manifeste.</li>
          <li><strong>Empreinte publiée avec l'installeur.</strong> Le fichier <code>Unslop-Setup-1.2.0.exe.sha256</code> est déposé à côté de l'asset de release, et le workflow vérifie les deux avant de transmettre la version au paquet Winget.</li>
          <li><strong>Manifeste aligné</strong> sur l'asset réellement publié par la CI, plus sur une compilation locale.</li>
        </ul>

        <h2>v1.1.0 — 2026-12-07</h2>
        <p>Ajout de l'overlay, sans toucher au CLI :</p>
        <ul class="check">
          <li><strong>Unslop Overlay</strong> (<code>unslop-gui.exe</code>), fenêtre Tauri 2 qui s'ouvre en split screen à côté de n'importe quelle application, sur <code>Ctrl+Alt+U</code>.</li>
          <li><strong>Persona et catalogue partagés</strong> : <code>shared/persona.md</code> et <code>shared/commands.json</code> sont lus par le CLI et par l'overlay. Même saisie, même mega-prompt.</li>
          <li>Same config : une clé posée avec <code>/api</code> dans le terminal est immédiatement utilisable dans l'overlay.</li>
        </ul>

        <h2>v1.0.2 et v1.0.1 — 2026-12-07</h2>
        <p>Première série publique : l'installeur Inno Setup, la commande <code>unslop</code> posée dans le PATH utilisateur et la commande <code>/update</code>. Les détails de chaque release sont sur GitHub, avec les assets correspondants.</p>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Version</th><th>Date</th><th>Release</th></tr></thead>
            <tbody>
              <tr><td><code>v1.2.0</code></td><td>2026-12-07</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.2.0" rel="noopener noreferrer">releases/tag/v1.2.0</a></td></tr>
              <tr><td><code>v1.1.0</code></td><td>2026-12-07</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.1.0" rel="noopener noreferrer">releases/tag/v1.1.0</a></td></tr>
              <tr><td><code>v1.0.2</code></td><td>2026-12-07</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.0.2" rel="noopener noreferrer">releases/tag/v1.0.2</a></td></tr>
              <tr><td><code>v1.0.1</code></td><td>2026-12-07</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.0.1" rel="noopener noreferrer">releases/tag/v1.0.1</a></td></tr>
            </tbody>
          </table>
        </div>

        <h2>Voir et installer une version depuis le terminal</h2>
        <p>La commande <code>/update</code> lit l'API GitHub Releases et affiche un tableau de toutes les versions publiées, avec le tag, la date, l'état (<code>installée</code>, <code>disponible</code>, <code>préversion</code>) et l'installeur associé.</p>
        <pre><code>/update
/update latest
/update v1.0.2</code></pre>
        <p class="note">Une version plus ancienne s'installe par-dessus la version courante : l'installeur porte le même identifiant d'application, il remplace l'installation existante et ne crée jamais de seconde copie.</p>

        <h2>Comment une version est publiée</h2>
        <ol class="steps">
          <li><h3>Tag strict</h3><p><code>git tag v1.2.0 &amp;&amp; git push origin v1.2.0</code>. Un tag qui ne respecte pas <code>vMAJOR.MINOR.PATCH</code> fait échouer le workflow.</p></li>
          <li><h3>Compilation Windows</h3><p>La version du tag est injectée dans <code>Cargo.toml</code> et dans l'installeur, puis les deux binaires (CLI et overlay) sont compilés.</p></li>
          <li><h3>Asset et empreinte</h3><p><code>Unslop-Setup-&lt;version&gt;.exe</code> et son <code>.sha256</code> sont publiés sur la release, puis comparés.</p></li>
          <li><h3>Manifeste Winget</h3><p>Le paquet <code>Artleboss2.Unslop</code> est mis à jour avec l'empreinte vérifiée. Le manifeste ne peut donc pas pointer vers un hash périmé.</p></li>
        </ol>`,
  },

  {
    slug: "roadmap",
    title: "Feuille de route",
    group: "Projet",
    desc: "Ce qui est fait, ce qui est en cours et ce qui est envisagé pour Unslop. Pas de dates promises, seulement un ordre de priorité.",
    lede:
      "Trois colonnes : fait, en cours, envisagé. Rien n'est daté, aucune fonctionnalité n'est annoncée comme certaine.",
    body: `        <p>Unslop est un projet personnel, sans équipe et sans financement. La feuille de route indique donc un ordre de priorité, pas un calendrier. Une ligne peut changer si un bug passe devant.</p>

        <h2>Fait</h2>
        <div class="grid">
          <div class="card"><span class="tag">1.0</span><h3>CLI complet</h3><p>Interface terminal, rendu Markdown du mega-prompt, autocomplétion des formules, historique, copie dans le presse-papier.</p></div>
          <div class="card"><span class="tag">1.0</span><h3>Installeur et /update</h3><p>Installeur Inno sans droits admin, commande <code>unslop</code> dans le PATH, installation de n'importe quelle version publiée.</p></div>
          <div class="card"><span class="tag">1.1</span><h3>Overlay</h3><p>Fenêtre Tauri 2 en split screen, <code>Ctrl+Alt+U</code>, catalogue et persona partagés avec le CLI.</p></div>
          <div class="card"><span class="tag">1.2</span><h3>Paquet Winget</h3><p>Sortie propre hors terminal, <code>--version</code>, nom affiché corrigé, empreinte publiée à côté de l'asset.</p></div>
        </div>

        <h2>En cours</h2>
        <ul class="check">
          <li><strong>Acceptation Winget.</strong> Le paquet <code>Artleboss2.Unslop</code> est soumis dans <a href="https://github.com/microsoft/winget-pkgs/pull/499192" rel="noopener noreferrer">la PR #499192</a>. Toutes les validations techniques passent ; il reste l'approbation d'un modérateur. Ensuite <code>winget install Artleboss2.Unslop</code> devient possible.</li>
          <li><strong>Signature de code.</strong> L'installeur n'est pas signé par un certificat commercial : Windows SmartScreen affiche donc un avertissement au premier lancement. Un certificat coûte plusieurs centaines d'euros par an, le sujet est ouvert, la vérification par empreinte reste la méthode actuelle (voir <a href="/security/">Sécurité et intégrité</a>).</li>
          <li><strong>Formules plus nombreuses.</strong> Le catalogue grossit quand une contrainte technique revient souvent dans les prompts produits. Chaque ajout passe par <code>src/commands.rs</code> et une régénération de <code>shared/commands.json</code>.</li>
        </ul>

        <h2>Envisagé</h2>
        <ul class="check">
          <li><strong>Traductions de l'interface.</strong> Aujourd'hui tout est en français, y compris les blocs de prompt. Une interface anglaise demande d'extraire les chaînes ; c'est un chantier, pas une option.</li>
          <li><strong>Installeur macOS.</strong> Le binaire se compile sur macOS, mais il n'y a ni <code>.dmg</code> ni <code>.pkg</code>, et le projet ne peut pas tester sur du matériel Apple.</li>
          <li><strong>Paquet Linux.</strong> Même situation : compilation depuis les sources, aucun paquet <code>.deb</code> ni AUR pour l'instant.</li>
          <li><strong>Plus de connecteurs MCP.</strong> <code>/integration</code> accepte déjà une URL SSE. La sélection guidée de serveurs connus est à écrire.</li>
        </ul>

        <h2>Ce qui n'est pas prévu</h2>
        <p>Unslop ne deviendra pas un client de chat généraliste, n'aura pas de compte en ligne et ne collectera pas de télémétrie. Ce sont les trois limites du projet, elles ne bougeront pas.</p>

        <h2>Proposer une idée</h2>
        <p>Une fonctionnalité te manque ? Ouvre une issue sur le dépôt : <a href="https://github.com/Artleboss2/unslop-cli/issues/new" rel="noopener noreferrer">github.com/Artleboss2/unslop-cli/issues/new</a>. Décris le cas d'usage réel, pas seulement la fonctionnalité : c'est ce qui décide de la priorité. La page <a href="/report/">Signaler un bug</a> détaille ce qui aide vraiment.</p>`,
  },

  {
    slug: "old-versions",
    title: "Versions archivées",
    group: "Projet",
    desc: "Accès aux anciennes versions d'Unslop pour les systèmes figés ou pour revenir en arrière après une mise à jour problématique.",
    lede:
      "Toutes les versions publiées restent téléchargeables. Voici comment en installer une, et ce que tu acceptes en le faisant.",
    body: `        <p>Aucune release n'est supprimée. Les quatre versions publiées jusqu'ici — <code>v1.0.1</code>, <code>v1.0.2</code>, <code>v1.1.0</code>, <code>v1.2.0</code> — sont disponibles avec leur installeur Windows.</p>

        <h2>Revenir à une version précise</h2>
        <p>Le plus simple est la commande intégrée : elle télécharge l'installeur de la version choisie et le lance.</p>
        <pre><code>unslop
/update
/update v1.0.2
/update latest</code></pre>
        <p><code>/update</code> seul affiche un tableau Markdown de toutes les versions : tag, date, nom de l'installeur, état (<code>installée</code>, <code>disponible</code>, <code>préversion</code>). <code>/update v1.0.2</code> installe exactement cette version. <code>/update latest</code> revient sur la dernière version stable.</p>
        <p>Le téléchargement se fait dans <code>%TEMP%\\unslop-updates\\</code>. Unslop restaure le terminal, se ferme, puis lance l'installeur. L'identifiant d'application Inno est le même pour toutes les versions : l'ancienne installation est remplacée en place, jamais dupliquée.</p>

        <h2>Téléchargement manuel</h2>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Version</th><th>Installeur</th><th>Notes</th></tr></thead>
            <tbody>
              <tr><td><code>v1.2.0</code></td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.2.0" rel="noopener noreferrer">Unslop-Setup-1.2.0.exe</a></td><td>Version stable actuelle, empreinte publiée à côté de l'asset.</td></tr>
              <tr><td><code>v1.1.0</code></td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.1.0" rel="noopener noreferrer">Unslop-Setup-1.1.0.exe</a></td><td>Première version avec l'overlay.</td></tr>
              <tr><td><code>v1.0.2</code></td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.0.2" rel="noopener noreferrer">Unslop-Setup-1.0.2.exe</a></td><td>Première série publique.</td></tr>
              <tr><td><code>v1.0.1</code></td><td><a href="https://github.com/Artleboss2/unslop-cli/releases/tag/v1.0.1" rel="noopener noreferrer">Unslop-Setup-1.0.1.exe</a></td><td>À garder seulement pour un système figé.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Ce que tu acceptes en revenant en arrière</h2>
        <ul class="check">
          <li><strong>Les correctifs de sécurité et de compatibilité disparaissent.</strong> Par exemple, la sortie propre hors terminal et les messages d'erreur réseau explicites datent de la 1.2.0.</li>
          <li><strong>Le format de configuration peut changer.</strong> Unslop migre une configuration vers le format courant, mais pas l'inverse : une clé ou un modèle écrit par une version récente peut ne pas être compris par une version ancienne. En cas de doute, garde une copie de <code>config.json</code> avant de rétrograder.</li>
          <li><strong>Support limité.</strong> Une issue qui concerne une version antérieure est lue, mais corrigée sur la version courante uniquement.</li>
        </ul>

        <h2>Vérifier un vieux fichier</h2>
        <p>Les releases antérieures à la 1.2.0 n'ont pas de fichier <code>.sha256</code> joint. Pour elles, l'empreinte se calcule après téléchargement :</p>
        <pre><code>certutil -hashfile Unslop-Setup-1.1.0.exe SHA256</code></pre>
        <p class="note">Compare le résultat avec l'empreinte publiée dans la conversation de la release. Aucun fichier d'Unslop n'est signé par un certificat commercial : l'empreinte est le seul contrôle disponible, et elle suffit si tu la lis à la source.</p>

        <h2>Version minimale conseillée</h2>
        <p>Reste sur <code>v1.2.0</code> sauf raison précise. Si une version récente ne démarre pas sur ta machine, ouvre une issue avec la version de Windows, la sortie de <code>unslop --version</code> et le message affiché : c'est plus utile qu'un retour à une version de décembre 2026 qui masque le problème.</p>`,
  },

  {
    slug: "security",
    title: "Sécurité et intégrité",
    group: "Projet",
    desc: "Empreinte SHA256 de l'installeur, vérification pas à pas, absence de signature commerciale et liste exacte de ce qu'Unslop n'envoie pas.",
    lede:
      "L'empreinte de l'installeur, comment la vérifier, et ce que le logiciel fait du réseau. Sans promesse invérifiable.",
    body: `        <p>Unslop n'a pas de serveur, pas de compte et pas de mise à jour silencieuse. Le seul risque réel, comme pour tout exécutable téléchargé, est de lancer un fichier qui n'est pas celui publié. L'empreinte règle ce point.</p>

        <h2>Empreinte de l'installeur 1.2.0</h2>
        <div class="hash">
          <div>
            <span class="hash-label">SHA256 · Unslop-Setup-1.2.0.exe · 4 120 416 octets</span>
            <code>4FECF33FBD83F14C9B1F8759584C22C75D19B7741B97687457358723DB74E08A</code>
          </div>
          <button class="btn small" type="button" data-copy="4FECF33FBD83F14C9B1F8759584C22C75D19B7741B97687457358723DB74E08A">copier</button>
        </div>
        <p>Ce fichier est produit par la CI, pas sur un poste de développement. Depuis la 1.2.0, la même empreinte est aussi publiée dans la release sous le nom <code>Unslop-Setup-1.2.0.exe.sha256</code>, et le workflow compare les deux avant de transmettre la version au paquet Winget.</p>

        <h2>Vérifier en trois commandes</h2>
        <p>PowerShell, dans le dossier du fichier téléchargé :</p>
        <pre><code>Get-FileHash .\\Unslop-Setup-1.2.0.exe -Algorithm SHA256
(Get-FileHash .\\Unslop-Setup-1.2.0.exe -Algorithm SHA256).Hash -eq "4FECF33FBD83F14C9B1F8759584C22C75D19B7741B97687457358723DB74E08A"</code></pre>
        <p>Invite de commandes, équivalent :</p>
        <pre><code>certutil -hashfile Unslop-Setup-1.2.0.exe SHA256</code></pre>
        <p>La seconde commande PowerShell doit répondre <code>True</code>. Si elle répond <code>False</code>, supprime le fichier et retélécharge depuis la page de release : le contenu a changé en route.</p>

        <h2>Signature de code : ce qu'il faut savoir</h2>
        <div class="banner">
          <strong>L'installeur n'est pas signé par un certificat commercial.</strong> Windows SmartScreen peut donc afficher « Éditeur inconnu » au premier lancement. Ce n'est pas un signe de virus, c'est l'absence d'un certificat payant. Le contrôle fiable reste l'empreinte SHA256 ci-dessus.
        </div>
        <p>Unslop ne demande aucun droit administrateur : l'installation se fait dans <code>%LOCALAPPDATA%\\Programs\\Unslop</code> et l'entrée PATH est ajoutée pour l'utilisateur courant seulement. La désinstallation retire le dossier, l'entrée PATH et l'entrée de démarrage automatique de l'overlay.</p>

        <h2>Ce qu'Unslop n'envoie pas</h2>
        <ul class="check">
          <li><strong>Aucune télémétrie.</strong> Pas de compteur d'utilisation, pas d'identifiant de machine, pas de rapport de plantage automatique, aucune mesure d'audience dans le logiciel.</li>
          <li><strong>Aucun compte.</strong> Une clé API NVIDIA NIM suffit, elle reste sur ton disque.</li>
          <li><strong>Aucun historique envoyé.</strong> Les prompts produits restent locaux : ils ne sont ni journalisés côté serveur, ni transmis ailleurs. Seul le texte de ta demande part vers l'API NIM, parce que c'est le service qui rédige le mega-prompt.</li>
          <li><strong>Aucune mise à jour silencieuse.</strong> <code>/update</code> est une commande explicite ; rien ne se télécharge en arrière-plan.</li>
        </ul>

        <h2>Ce qui sort de la machine, et quand</h2>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Destination</th><th>Quand</th><th>Contenu</th></tr></thead>
            <tbody>
              <tr><td><code>integrate.api.nvidia.com</code></td><td>À chaque compilation avec une clé posée</td><td>Ta demande, les blocs de formule, le persona. Jamais le contenu de <code>config.json</code> en entier.</td></tr>
              <tr><td><code>api.github.com</code></td><td>Uniquement sur <code>/update</code></td><td>La liste des releases publiées, puis le téléchargement de l'installeur choisi.</td></tr>
              <tr><td>Serveur MCP déclaré</td><td>À l'ajout puis à l'usage d'un connecteur</td><td>L'URL que tu as saisie avec <code>/integration</code>.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Sans clé API, Unslop assemble le mega-prompt localement et n'ouvre aucune connexion. C'est le mode à utiliser hors ligne ou sur une machine qui ne doit rien envoyer.</p>

        <h2>Fichiers écrits sur le disque</h2>
        <ul class="check">
          <li><code>%APPDATA%\\unslop\\config.json</code> sous Windows, <code>~/.config/unslop/config.json</code> sous Linux et macOS. Contient la clé API, le modèle, l'endpoint, l'échantillonnage et les connecteurs MCP.</li>
          <li>Écriture atomique : fichier temporaire puis renommage. Un JSON corrompu est mis de côté et recréé proprement avec un avertissement, l'application ne tombe pas.</li>
          <li><code>%TEMP%\\unslop-updates\\</code> pour la durée du téléchargement d'une mise à jour.</li>
        </ul>

        <h2>Signaler un problème de sécurité</h2>
        <p>Une vulnérabilité ? N'ouvre pas une issue publique avec un exemple d'exploitation. Écris-la sur le dépôt en passant par <a href="https://github.com/Artleboss2/unslop-cli/security/advisories/new" rel="noopener noreferrer">un avis de sécurité privé</a> si l'onglet est actif, ou ouvre une issue minimale qui demande un canal privé. Le projet est petit : la réponse prend quelques jours, pas quelques heures.</p>
        <p class="note">Les chaînes de compilation sont publiques : chaque release est construite par GitHub Actions sur le tag correspondant, et les journaux du workflow sont lisibles. Tu peux vérifier ce qui a été compilé et quand.</p>`,
  },

  {
    slug: "source",
    title: "Code source",
    group: "Projet",
    desc: "Le dépôt Unslop sous licence MIT : architecture en modules Rust, dépendances exactes, compilation, tests et commande de publication.",
    lede:
      "Tout le code est sur GitHub, sous licence MIT. Un seul dépôt contient le CLI, l'overlay, l'installeur et le manifeste Winget.",
    body: `        <p>Rien n'est fermé : le binaire publié correspond au dépôt, compilé par la CI au moment du tag. Tu peux lire, modifier, redistribuer, revendre même — la seule obligation de la MIT est de garder la mention de copyright et la licence.</p>
        <div class="btn-row">
          <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli" rel="noopener noreferrer">Dépôt sur GitHub</a>
          <a class="btn" href="/license/">Lire la licence</a>
          <a class="btn" href="/contribute/">Contribuer</a>
        </div>

        <h2>Stack</h2>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Partie</th><th>Technologie</th><th>Rôle</th></tr></thead>
            <tbody>
              <tr><td>CLI</td><td>Rust + ratatui + crossterm</td><td>Interface terminal, rendu Markdown, autocomplétion, presse-papier.</td></tr>
              <tr><td>Réseau</td><td>ureq (HTTP synchrone)</td><td>Un seul appel à la fois, aucun runtime asynchrone, pas de tokio.</td></tr>
              <tr><td>Config</td><td>serde / serde_json + dirs</td><td>Lecture et écriture atomique de <code>config.json</code>.</td></tr>
              <tr><td>Overlay</td><td>Tauri 2 (Rust + HTML/CSS/JS)</td><td>Fenêtre de chat flottante, split screen par API Win32.</td></tr>
              <tr><td>Installeur</td><td>Inno Setup</td><td>Installation utilisateur, PATH, entrée de démarrage, désinstallation propre.</td></tr>
              <tr><td>CI</td><td>GitHub Actions</td><td>Compilation sur tag, publication de l'asset et de son empreinte, mise à jour Winget.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Sept dépendances directes seulement : <code>ratatui</code>, <code>crossterm</code>, <code>ureq</code>, <code>serde</code>, <code>serde_json</code>, <code>dirs</code>, <code>arboard</code>. Le profil de release est agressif (<code>opt-level = "z"</code>, LTO, une seule unité de codegen, symboles retirés, <code>panic = "abort"</code>) : le binaire reste petit et démarre vite sur une machine modeste.</p>

        <h2>Arborescence</h2>
        <pre><code>src/
  main.rs        boucle d'événements, threads natifs, historique, presse-papier
  ui.rs          rendu monochrome : logo, viewport, popup, spinner, toasts
  commands.rs    catalogue des formules et assemblage anti-slop
  nim_client.rs  client HTTP, persona, catalogue de modèles, erreurs explicites
  update.rs      client GitHub Releases : /update, téléchargement
  config.rs      config.json : chargement, connecteurs MCP, écriture atomique
gui/             overlay Tauri 2 (src/main.rs + ui/)
shared/          persona.md et commands.json partagés par le CLI et l'overlay
tools/           dump_commands.rs, générateur de shared/commands.json
installer/       unslop.iss, génération des assets, bitmaps noirs
winget/          manifeste du paquet Artleboss2.Unslop
site/            ce site (généré en HTML statique)</code></pre>

        <h2>Compiler</h2>
        <pre><code>git clone https://github.com/Artleboss2/unslop-cli
cd unslop-cli
cargo build --release
# binaire : target/release/unslop.exe (Windows) / target/release/unslop</code></pre>
        <p>Pour l'overlay : <code>cargo build --release --manifest-path gui/Cargo.toml</code>. Pour l'installeur : <code>iscc installer/unslop.iss</code> après avoir compilé les deux binaires.</p>

        <h2>Tests</h2>
        <pre><code>cargo check     # compilation rapide
cargo test      # tests unitaires : commandes, config, persona, client NIM, rendu</code></pre>
        <p>Les tests couvrent la logique testable sans réseau : filtrage d'autocomplétion, assemblage du prompt, migration d'une configuration cassée, format des erreurs HTTP. L'interface elle-même se vérifie à la main, la capture d'écran d'un terminal n'étant pas un test.</p>

        <h2>Un dépôt, un paquet</h2>
        <p>Le paquet Winget est construit depuis ce dépôt : <code>winget-releaser</code> ouvre une pull request dans <code>microsoft/winget-pkgs</code> avec l'empreinte de l'asset publié. Il n'y a donc pas de code source caché ailleurs, et aucune bibliothèque précompilée non listée.</p>
        <p class="note">Les contributions passent par des pull requests sur la branche <code>main</code>. Un commit par sujet, pas de fichier généré modifié à la main : <code>shared/commands.json</code> se régénère avec <code>tools/dump_commands.rs</code>. La page <a href="/contribute/">Contribuer</a> donne le détail.</p>`,
  },

  {
    slug: "api",
    title: "API, plugins et extensions",
    group: "Projet",
    desc: "Étendre Unslop : format de config.json, connecteurs MCP, catalogue de formules shared/commands.json et ajout d'une formule dans src/commands.rs.",
    lede:
      "Unslop n'expose pas de serveur HTTP. On l'étend par trois surfaces : la configuration, les connecteurs MCP et le catalogue de formules.",
    body: `        <div class="banner">
          <strong>Pas d'API réseau.</strong> Unslop est un programme local : il n'ouvre aucun port et n'accepte aucune connexion entrante. Il n'y a ni SDK, ni webhook, ni système de plugins chargeant du code tiers. Les extensions passent par les trois fichiers décrits ci-dessous.
        </div>

        <h2>1. config.json</h2>
        <p>Emplacement : <code>%APPDATA%\\unslop\\config.json</code> sous Windows, <code>~/.config/unslop/config.json</code> sous Linux et macOS. Créé au premier lancement.</p>
        <pre><code>{
  "api_key": "nvapi-…",
  "model": "nvidia/nemotron-3-ultra-550b-a55b",
  "endpoint": "https://integrate.api.nvidia.com/v1/chat/completions",
  "temperature": 0.4,
  "max_tokens": 4096,
  "integrations": [
    { "name": "mcp.notion.com", "url": "https://mcp.notion.com/sse" }
  ]
}</code></pre>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Champ</th><th>Type</th><th>Effet</th></tr></thead>
            <tbody>
              <tr><td><code>api_key</code></td><td>chaîne</td><td>Clé NVIDIA NIM. Vide = assemblage local du prompt.</td></tr>
              <tr><td><code>model</code></td><td>chaîne</td><td>Modèle appelé. Un modèle retiré du catalogue est détecté et migré au lancement.</td></tr>
              <tr><td><code>endpoint</code></td><td>URL</td><td>Compatible OpenAI <code>/chat/completions</code>. Un endpoint miroir fonctionne.</td></tr>
              <tr><td><code>temperature</code></td><td>nombre, optionnel</td><td>Omis automatiquement si le modèle refuse les paramètres d'échantillonnage (erreur 400), puis réessai.</td></tr>
              <tr><td><code>max_tokens</code></td><td>entier, optionnel</td><td>Longueur maximale de la réponse.</td></tr>
              <tr><td><code>integrations</code></td><td>tableau</td><td>Connecteurs MCP injectés dans chaque mega-prompt.</td></tr>
            </tbody>
          </table>
        </div>
        <p class="note">L'écriture est atomique : fichier temporaire puis renommage. Si le JSON est corrompu, Unslop le met de côté, le recrée avec les valeurs par défaut et affiche un avertissement. Un fichier écrit à la main est donc sans danger pour le démarrage.</p>

        <h2>2. Connecteurs MCP</h2>
        <pre><code>/integration
/integration https://mcp.notion.com/sse
/integration remove 1</code></pre>
        <p><code>/integration</code> seul liste les connecteurs enregistrés et quelques exemples publics connus (GitHub, Notion, Linear, Sentry, Stripe, Supabase, Cloudflare, Figma). Avec une URL, Unslop la valide, en déduit un nom et la persiste dans <code>config.json</code>. <code>remove</code> accepte un numéro, un nom ou une URL.</p>
        <p>Chaque connecteur actif ajoute un bloc <code>CONTRAINTE /integration</code> au prompt, avec obligation de prévoir un chemin de repli quand le service est absent. C'est la seule façon officielle de brancher un outil externe.</p>

        <h2>3. Catalogue de formules</h2>
        <p>Le fichier <code>shared/commands.json</code> est la source partagée entre le CLI et l'overlay. Ce n'est pas un fichier écrit à la main : il est généré depuis <code>src/commands.rs</code>.</p>
        <pre><code>{
  "base_rules": "RÈGLES ANTI-SLOP DE BASE (toujours actives)…",
  "commands": [
    { "name": "web", "description": "Architecture web anti-slop & design éditorial",
      "kind": "formula", "block": "CONTRAINTE /web — SITE WEB ANTI-SLOP…" },
    { "name": "api", "description": "Enregistrer la clé API NVIDIA NIM",
      "kind": "setting", "block": "" }
  ]
}</code></pre>
        <ul class="check">
          <li><code>base_rules</code> : contraintes toujours présentes, quel que soit le prompt.</li>
          <li><code>commands[].name</code> : le mot saisi après la barre oblique, sans la barre.</li>
          <li><code>commands[].kind</code> : <code>formula</code> (ajoute un bloc) ou <code>setting</code> (change la configuration, <code>block</code> vide).</li>
          <li><code>commands[].block</code> : le texte injecté dans le mega-prompt. C'est le cœur de la valeur d'une formule.</li>
        </ul>

        <h2>Ajouter une formule</h2>
        <ol class="steps">
          <li><h3>Écrire le bloc</h3><p>Dans <code>src/commands.rs</code>, ajoute une entrée au catalogue : nom, description courte, type <code>formula</code>, et un bloc qui énonce des contraintes vérifiables — interdits, stack gratuite imposée, budgets mesurables, livrables attendus.</p></li>
          <li><h3>Régénérer le JSON</h3><p><code>rustc --edition 2021 -O -o /tmp/dump tools/dump_commands.rs &amp;&amp; /tmp/dump &gt; shared/commands.json</code>. Ne modifie jamais <code>shared/commands.json</code> à la main : il serait écrasé.</p></li>
          <li><h3>Vérifier</h3><p><code>cargo test</code> puis <code>unslop</code> pour taper la nouvelle formule et relire le prompt produit. La démo du site lit le même fichier.</p></li>
        </ol>

        <h2>Overlay : mêmes fichiers, autre fenêtre</h2>
        <p><code>unslop-gui.exe</code> relit <code>config.json</code>, <code>shared/persona.md</code> et <code>shared/commands.json</code>. Une clé posée dans le CLI est donc utilisable dans l'overlay, et une formule ajoutée apparaît des deux côtés. Le front de l'overlay est du HTML/CSS/JS ordinaire : <code>gui/ui/app.js</code> gère l'autocomplétion, le rendu des réponses et l'appel au backend Tauri.</p>`,
  },

  {
    slug: "status",
    title: "État des services",
    group: "Projet",
    desc: "Unslop n'a pas de serveur. Quelles dépendances externes peuvent tomber, comment les vérifier et ce qui continue de fonctionner hors ligne.",
    lede:
      "Aucun service Unslop à surveiller. Trois dépendances externes peuvent en revanche ralentir ou bloquer certaines fonctions.",
    body: `        <div class="banner">
          <strong>Pas de serveur Unslop.</strong> Aucune API maison, aucune base de données, aucun compte en ligne. Si le site est en ligne et que GitHub répond, le logiciel fonctionne. Aucune panne de notre côté n'est donc possible.
        </div>

        <h2>Dépendances externes</h2>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Dépendance</th><th>Utilisée pour</th><th>Si elle tombe</th></tr></thead>
            <tbody>
              <tr><td><a href="https://www.githubstatus.com/" rel="noopener noreferrer">GitHub</a></td><td>Téléchargement des releases et de l'installeur, page que tu lis</td><td><code>/update</code> échoue avec un message explicite ; l'application fonctionne comme avant.</td></tr>
              <tr><td><a href="https://build.nvidia.com/" rel="noopener noreferrer">API NVIDIA NIM</a></td><td>Rédaction du mega-prompt quand une clé est posée</td><td>Unslop affiche l'erreur HTTP (429 quota, 5xx service) et laisse réessayer. Sans clé, l'assemblage local continue de marcher.</td></tr>
              <tr><td><a href="https://github.com/microsoft/winget-pkgs" rel="noopener noreferrer">Catalogue Winget</a></td><td>Installation par <code>winget install Artleboss2.Unslop</code></td><td>L'installeur direct reste disponible sur la page <a href="/download/">Télécharger</a>.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Ce qui marche hors ligne</h2>
        <ul class="check">
          <li>Lancer l'interface et saisir un prompt avec des formules.</li>
          <li>Assembler un mega-prompt complet : les blocs de formule sont locaux.</li>
          <li>Copier le résultat (<code>Ctrl+C</code>), parcourir l'historique de session.</li>
          <li>Modifier la configuration et les connecteurs MCP.</li>
        </ul>
        <p>Seule la rédaction par le modèle NIM exige le réseau. C'est ce qui rend Unslop utilisable dans un train ou sur une machine isolée.</p>

        <h2>Vérifier soi-même</h2>
        <pre><code># l'API NIM répond et la clé est acceptée
curl https://integrate.api.nvidia.com/v1/models -H "Authorization: Bearer nvapi-…"

# l'API GitHub répond
curl -s https://api.github.com/repos/Artleboss2/unslop-cli/releases/latest

# la version installée
unslop --version</code></pre>
        <p>Les codes d'erreur d'Unslop suivent ceux du service : 401 ou 403 signifie une clé absente ou refusée, 404 un nom de modèle inconnu, 410 un modèle retiré du catalogue, 429 un quota atteint, 5xx une panne côté NVIDIA. Le message affiché est écrit pour être lu, pas seulement journalisé.</p>

        <h2>Et ce site ?</h2>
        <p>Ce site est un ensemble de fichiers HTML statiques, sans base de données, sans fonction serveur et sans script d'analyse. Il ne peut donc pas « tomber » autrement qu'avec l'hébergeur qui le sert, et il ne conserve rien de ta visite : pas de cookie, pas de formulaire qui enregistre, pas de compte.</p>
        <p>Les seules parties interactives — la démo et la recherche de pages — tournent dans ton navigateur, à partir de fichiers téléchargés avec la page. La démo n'appelle aucune API : elle lit le catalogue de formules et assemble le prompt localement.</p>

        <h2>Suivre les changements</h2>
        <p>Il n'y a pas de page d'incidents : les annonces passent par les releases GitHub et la page <a href="/changelog/">Notes de version</a>. Un problème de service chez NVIDIA ne dépend pas du projet et n'a pas de statut officiel ici.</p>
        <p>Si le téléchargement échoue alors que GitHub répond, vérifie d'abord l'empreinte du fichier reçu : une coupure en cours de transfert produit un installeur incomplet, et Windows le signale comme corrompu au lancement. La page <a href="/security/">Sécurité et intégrité</a> donne la commande exacte.</p>`,
  },
];
