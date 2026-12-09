// Documentation et prise en main.

export default [
  {
    slug: "quick-start",
    title: "Démarrage rapide",
    group: "Docs",
    desc: "Installer Unslop et compiler ton premier mega-prompt en cinq minutes : installation, clé NVIDIA NIM, formules, copie, raccourcis.",
    lede: "Cinq minutes, quatre étapes. À la fin, tu as un mega-prompt dans le presse-papier.",
    body: `
      <h2>Avant de commencer</h2>
      <ul class="check">
        <li>Windows 10 ou 11, ou une chaîne Rust récente sur macOS et Linux.</li>
        <li>Un terminal : Windows Terminal, PowerShell, cmd, ou n'importe quel shell POSIX.</li>
        <li>Optionnel : une clé NVIDIA NIM gratuite depuis build.nvidia.com. Sans clé, Unslop fonctionne en mode local.</li>
      </ul>

      <h2>Étape 1 — Installer</h2>
      <p>Télécharge <code>Unslop-Setup-1.2.0.exe</code> et lance-le. L'installeur écrit dans <code>%LOCALAPPDATA%\\Programs\\Unslop</code>, ajoute le dossier au <code>PATH</code> utilisateur et ne demande aucun droit administrateur.</p>
      <pre><code># vérifier l'empreinte avant de lancer (PowerShell)
Get-FileHash .\\Unslop-Setup-1.2.0.exe -Algorithm SHA256</code></pre>
      <p>Sur macOS et Linux :</p>
      <pre><code>git clone https://github.com/Artleboss2/unslop-cli
cd unslop-cli
cargo build --release
./target/release/unslop</code></pre>

      <h2>Étape 2 — Lancer</h2>
      <pre><code>unslop</code></pre>
      <p>La fenêtre noire s'écrit en ASCII, puis l'interface apparaît : en-tête, viewport vide, barre de saisie. Si la clé manque, l'en-tête indique <code>MANQUANTE</code>.</p>
      <p class="note">Lancé hors terminal interactif, <code>unslop</code> affiche son aide et sort avec le code 0. <code>unslop --version</code> et <code>unslop --help</code> répondent sans ouvrir l'interface.</p>

      <h2>Étape 3 — Poser la clé API (facultatif)</h2>
      <pre><code>/api nvapi-ta-cle-ici</code></pre>
      <p>La clé est enregistrée immédiatement dans <code>%APPDATA%\\unslop\\config.json</code> (Windows) ou <code>~/.config/unslop/config.json</code>. Vérifie le modèle actif et le catalogue disponible :</p>
      <pre><code>/model
/model nvidia/nemotron-3-ultra-550b-a55b</code></pre>

      <h2>Étape 4 — Compiler ton premier prompt</h2>
      <pre><code>/web /godmode site vitrine pour un menuisier à Nantes, trois pages</code></pre>
      <p>Tape <code>/</code> pour ouvrir l'autocomplétion, <code>↑↓</code> pour choisir, <code>Tab</code> pour compléter, <code>Entrée</code> pour compiler. Puis :</p>
      <ul class="check">
        <li><code>Ctrl+C</code> copie le mega-prompt et affiche une confirmation ;</li>
        <li><code>Ctrl+Q</code> quitte et restaure le terminal ;</li>
        <li><code>PgUp</code> / <code>PgDn</code> défilent le prompt.</li>
      </ul>

      <h2>Vérifier que tout marche</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Test</th><th>Résultat attendu</th></tr></thead>
          <tbody>
            <tr><td><code>unslop --version</code></td><td><code>unslop 1.2.0</code></td></tr>
            <tr><td><code>unslop --help</code></td><td>Résumé des commandes et des raccourcis, code de sortie 0</td></tr>
            <tr><td><code>/</code></td><td>Popup d'autocomplétion avec les formules</td></tr>
            <tr><td><code>Entrée</code> sans clé</td><td>Prompt assemblé localement + bandeau de rappel</td></tr>
            <tr><td><code>/update</code></td><td>Tableau des versions publiées</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Si ça bloque</h2>
      <ul>
        <li><strong>« unslop n'est pas reconnu »</strong> : rouvre le terminal après l'installation, ou lance <code>%LOCALAPPDATA%\\Programs\\Unslop\\unslop.exe</code> directement.</li>
        <li><strong>401 ou 403</strong> : la clé est refusée ou expirée. Repose-la avec <code>/api</code>.</li>
        <li><strong>410</strong> : le modèle a été retiré du catalogue. Unslop migre la configuration ; vérifie avec <code>/model</code>.</li>
        <li><strong>Aucune réponse</strong> : vérifie le réseau, ou travaille en mode local sans clé.</li>
      </ul>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger</a>
        <a class="btn" href="/docs/">Documentation complète</a>
        <a class="btn" href="/faq/">FAQ</a>
      </div>`,
  },

  {
    slug: "docs",
    title: "Documentation",
    group: "Docs",
    desc: "Manuel complet d'Unslop : commandes, formules, configuration, connecteurs MCP, mises à jour, overlay Windows, erreurs réseau et architecture du code.",
    lede: "Le manuel : chaque commande, chaque champ de configuration, chaque comportement d'erreur. Sans capture marketing.",
    body: `
      <h2>Lancement</h2>
      <pre><code>unslop               # interface interactive
unslop --version     # version installée
unslop --help        # aide, code de sortie 0</code></pre>
      <p>Sans terminal interactif (script, CI), Unslop affiche son aide et sort immédiatement avec le code 0. C'est aussi ce que fait la validation de paquets Winget, qui lance l'exécutable sans argument.</p>

      <h2>Le modèle de saisie</h2>
      <p>Une ligne de saisie, deux types de jetons :</p>
      <ul>
        <li><strong>les formules</strong> (<code>/web</code>, <code>/3d_web</code>…) : elles ajoutent un bloc de contraintes au prompt ;</li>
        <li><strong>les réglages</strong> (<code>/api</code>, <code>/model</code>, <code>/update</code>, <code>/integration</code>) : ils agissent sur le client, pas sur le prompt.</li>
      </ul>
      <p>Tout le reste est du texte libre. L'ordre n'a pas d'importance : seules les formules comptent, et les blocs sont assemblés dans l'ordre du catalogue.</p>

      <h2>Catalogue des formules</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Commande</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>/web</code></td><td>Architecture web anti-slop et design éditorial</td></tr>
            <tr><td><code>/scroll_video</code></td><td>Scrollytelling vidéo et séquences pilotées au défilement</td></tr>
            <tr><td><code>/3d_web</code></td><td>Scène 3D interactive, caméra pilotée au scroll</td></tr>
            <tr><td><code>/cinematic_ui</code></td><td>Shaders, transitions, typographie cinétique</td></tr>
            <tr><td><code>/brutalist</code></td><td>Direction artistique néo-brutaliste</td></tr>
            <tr><td><code>/desktop_app</code></td><td>Application de bureau native légère</td></tr>
            <tr><td><code>/ios_app</code></td><td>Application SwiftUI iOS 17+</td></tr>
            <tr><td><code>/apk_app</code></td><td>Application Android Kotlin + Compose</td></tr>
            <tr><td><code>/cli_tool</code></td><td>Outil terminal POSIX</td></tr>
            <tr><td><code>/godmode</code></td><td>Architecte senior zéro compromis</td></tr>
            <tr><td><code>/no_yapping</code></td><td>Résultat seul, sans introduction ni conclusion</td></tr>
            <tr><td><code>/zero_deps</code></td><td>APIs natives uniquement</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Réglages détaillés</h2>
      <h3><code>/api</code></h3>
      <p>Sans argument, affiche l'état de la clé. Avec une clé, l'écrit dans <code>config.json</code> et met à jour l'en-tête.</p>
      <h3><code>/model</code></h3>
      <p>Interroge <code>/v1/models</code> et liste le catalogue accessible avec ta clé. <code>/model &lt;nom&gt;</code> change le modèle et le persiste. Une configuration qui pointe vers un modèle retiré est migrée automatiquement, avec un avertissement.</p>
      <h3><code>/update</code></h3>
      <p>Liste toutes les releases : tag, date, installeur, état local (<code>installée</code>, <code>disponible</code>, <code>préversion</code>). <code>/update &lt;version&gt;</code> télécharge l'installeur correspondant dans <code>%TEMP%\\unslop-updates\\</code>, restaure le terminal, se ferme et lance l'installeur. <code>/update latest</code> prend la dernière version stable.</p>
      <p class="note">L'installeur Inno porte le même AppId : il met à jour l'installation en place et ne crée jamais une deuxième copie.</p>
      <h3><code>/integration</code></h3>
      <p>Liste les connecteurs MCP enregistrés et des exemples publics (GitHub, Notion, Linear, Sentry, Stripe, Supabase, Cloudflare, Figma). <code>/integration https://…/sse</code> valide l'URL, en déduit un nom et le persiste. <code>/integration remove 1</code> retire un connecteur par numéro, nom ou URL.</p>
      <p>Les connecteurs actifs sont injectés dans chaque mega-prompt, avec obligation de prévoir un chemin de repli quand l'un d'eux est absent.</p>

      <h2>Configuration</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Champ</th><th>Type</th><th>Rôle</th></tr></thead>
          <tbody>
            <tr><td><code>api_key</code></td><td>chaîne</td><td>Clé NVIDIA NIM</td></tr>
            <tr><td><code>model</code></td><td>chaîne</td><td>Modèle utilisé pour la compilation</td></tr>
            <tr><td><code>endpoint</code></td><td>URL</td><td>Endpoint de complétion, par défaut <code>https://integrate.api.nvidia.com/v1/chat/completions</code></td></tr>
            <tr><td><code>temperature</code></td><td>nombre</td><td>Paramètre d'échantillonnage, retiré automatiquement si le modèle le refuse</td></tr>
            <tr><td><code>max_tokens</code></td><td>entier</td><td>Taille maximale de la réponse</td></tr>
            <tr><td><code>integrations</code></td><td>tableau</td><td>Connecteurs MCP <code>{ name, url }</code></td></tr>
          </tbody>
        </table>
      </div>
      <p>Chemins : <code>%APPDATA%\\unslop\\config.json</code> (Windows), <code>~/.config/unslop/config.json</code> (Linux, macOS). L'écriture est atomique : fichier temporaire puis renommage, jamais de configuration partielle. Un JSON corrompu est réinitialisé avec un avertissement visible dans l'interface.</p>

      <h2>Interface et raccourcis</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Touche</th><th>Action</th></tr></thead>
          <tbody>
            <tr><td><code>Entrée</code></td><td>Compile le prompt (popup fermé)</td></tr>
            <tr><td><code>↑</code> <code>↓</code></td><td>Navigue dans le popup</td></tr>
            <tr><td><code>Tab</code></td><td>Complète la commande sélectionnée</td></tr>
            <tr><td><code>Échap</code></td><td>Ferme le popup, ou quitte s'il est fermé</td></tr>
            <tr><td><code>Ctrl+C</code> / <code>F2</code></td><td>Copie le prompt généré</td></tr>
            <tr><td><code>Ctrl+Q</code></td><td>Quitte et restaure le terminal</td></tr>
            <tr><td><code>Ctrl+P</code> / <code>Ctrl+N</code></td><td>Historique des prompts</td></tr>
            <tr><td><code>Ctrl+U</code></td><td>Efface la ligne</td></tr>
            <tr><td><code>PgUp</code> / <code>PgDn</code> / molette</td><td>Défile le prompt</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Overlay Windows</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Élément</th><th>Comportement</th></tr></thead>
          <tbody>
            <tr><td><code>Ctrl+Alt+U</code></td><td>Affiche, ramène au premier plan ou masque la fenêtre</td></tr>
            <tr><td>Split screen</td><td>La fenêtre active est réduite à gauche, Unslop s'ancre à droite sur 34 % de la largeur (380 à 640 px)</td></tr>
            <tr><td>Au masquage</td><td>La fenêtre déplacée retrouve sa taille et sa position</td></tr>
            <tr><td>Compilation</td><td><code>Entrée</code> envoie, <code>Maj+Entrée</code> passe à la ligne</td></tr>
            <tr><td>Formules</td><td>Même autocomplétion que le CLI</td></tr>
            <tr><td>Clé NIM</td><td>Relit la même configuration que le CLI</td></tr>
            <tr><td>Masquer</td><td><code>Échap</code> ou la croix : la fenêtre se masque, elle ne se ferme pas</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Erreurs et codes HTTP</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Code</th><th>Cause</th><th>Action</th></tr></thead>
          <tbody>
            <tr><td>400</td><td>Paramètre d'échantillonnage refusé</td><td>Automatique : nouvel essai sans <code>temperature</code> ni <code>top_p</code></td></tr>
            <tr><td>401 / 403</td><td>Clé absente, invalide ou expirée</td><td><code>/api nvapi-…</code></td></tr>
            <tr><td>404</td><td>Modèle inconnu</td><td><code>/model</code> pour choisir un modèle du catalogue</td></tr>
            <tr><td>410</td><td>Modèle retiré</td><td>Migration automatique de la configuration</td></tr>
            <tr><td>429</td><td>Quota atteint</td><td>Attendre, ou changer de modèle</td></tr>
            <tr><td>5xx</td><td>Service indisponible</td><td>Réessayer, ou mode local</td></tr>
            <tr><td><code>content: null</code></td><td>Modèle de raisonnement</td><td>Le raisonnement n'est pas affiché à la place du prompt ; changer de modèle</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Architecture du dépôt</h2>
      <pre><code>src/main.rs        boucle d'événements crossterm, threads natifs, presse-papier
src/ui.rs          rendu ratatui monochrome
src/commands.rs    catalogue des formules, autocomplétion, assemblage
src/nim_client.rs  client HTTP synchrone ureq, erreurs explicites
src/update.rs      client GitHub Releases
src/config.rs      config.json, connecteurs MCP, écriture atomique
gui/               overlay Tauri 2 (Rust + HTML/CSS/JS)
shared/            persona.md et commands.json partagés
winget/            manifeste Winget
installer/         Inno Setup et assets générés</code></pre>
      <p>Détails de compilation, de tests et de contribution : <a href="/source/">code source</a> et <a href="/contribute/">contribuer</a>.</p>`,
  },

  {
    slug: "tutorials",
    title: "Tutoriels",
    group: "Docs",
    desc: "Guides pas-à-pas Unslop : premier site, page 3D, outil CLI, formule maison, connecteur MCP, mise à jour vers une ancienne version.",
    lede: "Six pas-à-pas, chacun avec la saisie exacte, le résultat attendu et le moyen de vérifier.",
    body: `
      <h2>1. Un site vitrine complet</h2>
      <ol class="steps">
        <li><h3>Saisir</h3><pre><code>/web /godmode site vitrine pour un studio d'architecture à Lyon, 4 sections, formulaire de contact</code></pre></li>
        <li><h3>Compiler</h3><p><code>Entrée</code>. Sans clé, le prompt est assemblé localement ; avec clé, le modèle le rédige en entier.</p></li>
        <li><h3>Copier</h3><p><code>Ctrl+C</code>. Le presse-papier contient le mega-prompt.</p></li>
        <li><h3>Coller dans ton agent</h3><p>Demande les fichiers un par un : structure, styles, contenu. Le prompt contient déjà les critères de vérification.</p></li>
        <li><h3>Vérifier</h3><p>Contraste AA, une seule famille de titres, aucune grille de trois cartes centrées, zéro TODO.</p></li>
      </ol>

      <h2>2. Une page avec une scène 3D</h2>
      <ol class="steps">
        <li><h3>Saisir</h3><pre><code>/3d_web /scroll_video page produit d'une bouteille en verre, l'objet tourne au défilement</code></pre></li>
        <li><h3>Lire le bloc</h3><p>Le prompt impose glTF + Draco, une caméra sur spline Catmull-Rom, un fallback statique et 55 fps sur portable.</p></li>
        <li><h3>Coller et générer les assets</h3><p>Le bloc donne les commandes FFmpeg pour extraire et compresser les frames.</p></li>
        <li><h3>Vérifier</h3><p>Mesure des fps, poids total des assets sous 6 Mo, désactivation de la séquence sous 768 px.</p></li>
      </ol>

      <h2>3. Un outil en ligne de commande</h2>
      <ol class="steps">
        <li><h3>Saisir</h3><pre><code>/cli_tool /zero_deps outil qui renomme des photos par date EXIF, option --dry-run</code></pre></li>
        <li><h3>Vérifier le contrat</h3><p>Le prompt exige stdin/stdout/stderr séparés, des codes de sortie documentés et <code>NO_COLOR</code> respecté.</p></li>
        <li><h3>Tester</h3><p><code>sortie-dry-run</code> doit afficher ce qui serait fait sans rien écrire, et sortir avec 0.</p></li>
      </ol>

      <h2>4. Ajouter une formule maison</h2>
      <p>Ouvre <code>src/commands.rs</code> et ajoute une entrée au catalogue, sur le modèle des blocs existants : un nom, une description courte, un bloc de contraintes.</p>
      <pre><code>// structure d'une entrée
name: "chartegraphique",
description: "Charte graphique d'équipe",
block: "CONTRAINTE /chartegraphique — ..."</code></pre>
      <p>Regénère le catalogue partagé pour que l'overlay voie la nouvelle formule :</p>
      <pre><code>rustc --edition 2021 -O -o /tmp/dump tools/dump_commands.rs
/tmp/dump > shared/commands.json</code></pre>
      <p>Puis <code>cargo build --release</code>. La formule apparaît dans l'autocomplétion du terminal et de l'overlay, avec la même description.</p>

      <h2>5. Brancher un connecteur MCP</h2>
      <ol class="steps">
        <li><h3>Lister</h3><pre><code>/integration</code></pre></li>
        <li><h3>Ajouter</h3><pre><code>/integration https://mcp.notion.com/sse</code></pre></li>
        <li><h3>Compiler</h3><p>Chaque prompt contient désormais un bloc qui nomme les connecteurs actifs et impose un chemin de repli s'ils sont absents.</p></li>
        <li><h3>Retirer</h3><pre><code>/integration remove 1</code></pre></li>
      </ol>

      <h2>6. Revenir à une version précédente</h2>
      <ol class="steps">
        <li><h3>Lister</h3><pre><code>/update</code></pre></li>
        <li><h3>Choisir</h3><pre><code>/update v1.1.0</code></pre></li>
        <li><h3>Laisser faire</h3><p>Unslop télécharge l'installeur dans <code>%TEMP%\\unslop-updates\\</code>, restaure le terminal, se ferme et lance l'installeur. Le même AppId réinstalle en place.</p></li>
      </ol>
      <p class="note">Utile quand une mise à jour a été manquée plusieurs fois, ou pour revenir en arrière après un problème.</p>

      <h2>Aller plus loin</h2>
      <div class="btn-row">
        <a class="btn" href="/shortcuts/">Raccourcis et astuces</a>
        <a class="btn" href="/api/">API et plugins</a>
        <a class="btn" href="/report/">Proposer un tutoriel</a>
      </div>`,
  },

  {
    slug: "shortcuts",
    title: "Raccourcis et astuces",
    group: "Docs",
    desc: "Tous les raccourcis clavier d'Unslop, et les astuces concrètes : combiner des formules, réutiliser l'historique, changer de modèle vite, copier sans quitter.",
    lede: "Les touches qui font gagner du temps, et les habitudes qui évitent de réécrire la même chose.",
    body: `
      <h2>Raccourcis du terminal</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Touche</th><th>Action</th><th>Notes</th></tr></thead>
          <tbody>
            <tr><td><code>Entrée</code></td><td>Compile le prompt</td><td>Si le popup est ouvert, complète d'abord</td></tr>
            <tr><td><code>Tab</code></td><td>Complète la formule sélectionnée</td><td>Ajoute un espace après</td></tr>
            <tr><td><code>↑</code> <code>↓</code></td><td>Navigue dans le popup</td><td>La liste filtre à la frappe</td></tr>
            <tr><td><code>Échap</code></td><td>Ferme le popup</td><td>Rouvert à la prochaine <code>/</code></td></tr>
            <tr><td><code>Ctrl+C</code> ou <code>F2</code></td><td>Copie le prompt</td><td>Confirmation à l'écran</td></tr>
            <tr><td><code>Ctrl+Q</code></td><td>Quitte proprement</td><td>Restaure le terminal</td></tr>
            <tr><td><code>Ctrl+P</code> / <code>Ctrl+N</code></td><td>Historique des prompts</td><td>Session courante</td></tr>
            <tr><td><code>Ctrl+U</code></td><td>Efface la ligne</td><td>Sans perdre le prompt affiché</td></tr>
            <tr><td><code>PgUp</code> / <code>PgDn</code> / molette</td><td>Défile le prompt</td><td>Utile sur un long cahier des charges</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Raccourcis de l'overlay</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Entrée</th><th>Action</th></tr></thead>
          <tbody>
            <tr><td><code>Ctrl+Alt+U</code></td><td>Affiche, ramène au premier plan ou masque l'overlay</td></tr>
            <tr><td><code>Entrée</code></td><td>Envoie la demande</td></tr>
            <tr><td><code>Maj+Entrée</code></td><td>Nouvelle ligne</td></tr>
            <tr><td><code>Tab</code></td><td>Complète la formule sélectionnée</td></tr>
            <tr><td><code>Échap</code></td><td>Masque la fenêtre (ne la ferme pas)</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Astuces qui changent le quotidien</h2>
      <h3>Combiner au lieu d'empiler</h3>
      <p>Deux formules suffisent souvent : une pour la structure (<code>/web</code>), une pour l'exigence (<code>/godmode</code>). Trois formules de structure sur le même projet produisent un prompt contradictoire.</p>

      <h3>Écrire l'idée en dernier</h3>
      <p>Commence par les formules, puis décris le projet. Tu évites de réécrire ta phrase quand tu changes d'avis sur la stack.</p>

      <h3>Une formule par projet, pas par prompt</h3>
      <p>Si tu compiles quatre fois pour le même projet, garde les mêmes formules : la direction reste cohérente et les corrections se cumulent.</p>

      <h3>Le mode local comme brouillon</h3>
      <p>Sans clé, l'assemblage est instantané. Utilise-le pour vérifier les contraintes d'un prompt avant de dépenser des jetons sur la version complète.</p>

      <h3>Changer de modèle avant les gros prompts</h3>
      <pre><code>/model nvidia/nemotron-3-nano-omni-30b-a3b-reasoning</code></pre>
      <p>Un modèle rapide pour itérer, un modèle plus solide pour le prompt final.</p>

      <h3>Copier sans quitter</h3>
      <p><code>Ctrl+C</code> copie et laisse la session ouverte : tu peux coller, puis revenir avec <code>Ctrl+P</code> pour ajuster la même demande.</p>

      <h3>Vérifier une version sans quitter</h3>
      <pre><code>/update</code></pre>
      <p>Le tableau indique si ta version installée est la plus récente, sans passer par un navigateur.</p>

      <h2>Erreurs de manipulation fréquentes</h2>
      <ul>
        <li><code>Échap</code> dans le terminal alors que le popup est fermé : la session se ferme. Le prompt affiché reste dans le viewport jusqu'à la sortie.</li>
        <li>Formule non reconnue : l'autocomplétion n'accepte que le catalogue. Une faute de frappe produit un texte libre, pas une erreur.</li>
        <li>Clé collée avec un espace : l'en-tête reste <code>MANQUANTE</code>. Repose-la proprement.</li>
      </ul>`,
  },

  {
    slug: "requirements",
    title: "Configuration requise",
    group: "Docs",
    desc: "Systèmes supportés, matériel minimum, dépendances Rust, place disque et compatibilité de l'installeur Windows d'Unslop.",
    lede: "Unslop est conçu pour tourner sur du matériel modeste : c'est un binaire natif dans un terminal, pas une application web embarquée.",
    body: `
      <h2>Systèmes d'exploitation</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Système</th><th>CLI</th><th>Overlay</th><th>Installation</th></tr></thead>
          <tbody>
            <tr><td>Windows 10 (64 bits)</td><td>Supporté</td><td>Supporté</td><td>Installeur Inno</td></tr>
            <tr><td>Windows 11</td><td>Supporté</td><td>Supporté</td><td>Installeur Inno</td></tr>
            <tr><td>Linux (x86_64)</td><td>Supporté, compilation source</td><td>Non</td><td><code>cargo build --release</code></td></tr>
            <tr><td>macOS (Intel, Apple Silicon)</td><td>Compilation source</td><td>Non</td><td><code>cargo build --release</code></td></tr>
            <tr><td>Android, iOS</td><td>Non supporté</td><td>Non</td><td>—</td></tr>
            <tr><td>Windows 32 bits</td><td>Non</td><td>Non</td><td>—</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Matériel minimum</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Composant</th><th>Minimum</th><th>Confortable</th></tr></thead>
          <tbody>
            <tr><td>Processeur</td><td>Double cœur, 5ᵉ génération ou équivalent</td><td>Tout processeur récent</td></tr>
            <tr><td>Mémoire</td><td>2 Go libres</td><td>4 Go ou plus</td></tr>
            <tr><td>Disque</td><td>~5 Mo pour le CLI, ~15 Mo avec l'overlay</td><td>—</td></tr>
            <tr><td>Écran</td><td>80 × 24 caractères pour le terminal</td><td>Largeur ≥ 1 280 px pour le split screen</td></tr>
            <tr><td>Réseau</td><td>Facultatif (mode local)</td><td>Nécessaire pour la compilation par NIM et <code>/update</code></td></tr>
          </tbody>
        </table>
      </div>
      <p class="note">Le développement est fait sur un ThinkPad X250 (Core 5ᵉ génération, RAM limitée) : si Unslop tourne là, il tourne partout ailleurs.</p>

      <h2>Dépendances pour compiler</h2>
      <ul class="check">
        <li>Rust stable, avec <code>cargo</code> (rustup recommandé).</li>
        <li>Un compilateur C standard pour certaines dépendances transitives.</li>
        <li>Windows : Build Tools pour MSVC. Linux : <code>pkg-config</code> et les en-têtes X11 si le presse-papier les requiert.</li>
        <li>Overlay uniquement : WebView2 (présent sur Windows 10 et 11 à jour) et Node.js pour reconstruire son interface.</li>
      </ul>

      <h2>Dépendances à l'exécution</h2>
      <p>Aucune. Unslop est un binaire statique côté logique : pas de runtime Node, pas de Python, pas de service à lancer. Le CLI fonctionne dans un terminal isolé.</p>

      <h2>L'installeur Windows en détail</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Point</th><th>Valeur</th></tr></thead>
          <tbody>
            <tr><td>Type</td><td>Inno Setup, <code>Scope: user</code></td></tr>
            <tr><td>Dossier</td><td><code>%LOCALAPPDATA%\\Programs\\Unslop</code></td></tr>
            <tr><td>Droits administrateur</td><td>Aucun</td></tr>
            <tr><td>PATH</td><td>Ajout à la variable utilisateur, retiré à la désinstallation</td></tr>
            <tr><td>Démarrage automatique</td><td>Entrée Run <code>UnslopOverlay</code>, fenêtre masquée</td></tr>
            <tr><td>Signature</td><td>Non signée (pas de certificat commercial)</td></tr>
            <tr><td>Taille</td><td>4 120 416 octets</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Compatibilité Winget</h2>
      <p>Le manifeste déclare <code>InstallerType: inno</code>, <code>Scope: user</code> et l'entrée <code>Unslop</code> dans les applications installées. Quand la pull request sera acceptée, <code>winget install Artleboss2.Unslop</code> fonctionnera sans droits administrateur.</p>

      <h2>Problèmes connus</h2>
      <ul>
        <li><strong>SmartScreen</strong> avertit au premier lancement, faute de signature. Vérifie l'empreinte.</li>
        <li><strong>Terminal ancien</strong> : les caractères de dessin et les couleurs atténuées peuvent mal s'afficher dans <code>cmd.exe</code> sans Windows Terminal. Utilise Windows Terminal.</li>
        <li><strong>Split screen</strong> : l'ancrage à droite suppose une résolution d'au moins 1 280 px de large pour laisser 34 % à l'overlay.</li>
      </ul>`,
  },

  {
    slug: "faq",
    title: "FAQ",
    group: "Docs",
    desc: "Réponses courtes sur la gratuité, l'installation, la clé NVIDIA NIM, les bugs fréquents, les données personnelles, les mises à jour et le support.",
    lede: "Les questions qui reviennent, avec des réponses directes. Si la tienne manque, ouvre une issue.",
    body: `
      <h2>Gratuité et licence</h2>
      <h3>Unslop est-il vraiment gratuit ?</h3>
      <p>Oui. Pas de version premium, pas de limite de prompts, pas de compte. Le code est sous licence MIT. Voir <a href="/why-free/">pourquoi c'est gratuit</a>.</p>
      <h3>Puis-je l'utiliser dans une entreprise ?</h3>
      <p>Oui. MIT autorise l'usage commercial, la modification et la redistribution, à condition de conserver la notice de licence.</p>
      <h3>Dois-je payer l'API NVIDIA ?</h3>
      <p>Non, la clé de build.nvidia.com est gratuite à son tarif d'entrée. Sans clé, Unslop assemble le prompt localement.</p>

      <h2>Installation</h2>
      <h3>Windows affiche un avertissement de sécurité.</h3>
      <p>L'installeur n'est pas signé par un certificat commercial. Vérifie l'empreinte SHA256 publiée avec la release : si elle correspond, le fichier est bien celui du dépôt. Voir <a href="/security/">sécurité</a>.</p>
      <h3>« unslop » n'est pas reconnu après l'installation.</h3>
      <p>Le <code>PATH</code> est lu au démarrage du terminal. Ferme et rouvre la fenêtre. Sinon, lance <code>%LOCALAPPDATA%\\Programs\\Unslop\\unslop.exe</code>.</p>
      <h3>Puis-je l'installer sans droits administrateur ?</h3>
      <p>Oui, c'est le comportement par défaut : tout va dans le profil utilisateur.</p>
      <h3>Comment désinstaller ?</h3>
      <p>Paramètres → Applications → Unslop. La désinstallation retire aussi l'entrée du <code>PATH</code> et le démarrage automatique de l'overlay.</p>
      <h3>Mac et Linux, c'est prévu ?</h3>
      <p>Le CLI se compile déjà depuis les sources. Il n'y a pas d'installeur, et l'overlay est spécifique à Windows. Voir <a href="/requirements/">configuration requise</a>.</p>

      <h2>Clé API et modèles</h2>
      <h3>Où trouver une clé ?</h3>
      <p>Sur build.nvidia.com, après création d'un compte gratuit. La clé commence par <code>nvapi-</code>.</p>
      <h3>Que se passe-t-il sans clé ?</h3>
      <p>Unslop n'échoue pas : il assemble un mega-prompt structuré à partir des blocs locaux et affiche un bandeau de rappel.</p>
      <h3>Erreur 401 ou 403.</h3>
      <p>Clé absente, invalide ou expirée. Repose-la avec <code>/api nvapi-…</code>.</p>
      <h3>Erreur 410.</h3>
      <p>Le modèle a été retiré du catalogue NIM. Unslop migre la configuration et te prévient ; choisis un modèle avec <code>/model</code>.</p>
      <h3>La réponse est vide ou contient du raisonnement.</h3>
      <p>Certains modèles de raisonnement renvoient <code>content: null</code>. Unslop ne remplace jamais le prompt par le raisonnement interne : il explique et propose <code>/model</code>.</p>

      <h2>Données et vie privée</h2>
      <h3>Unslop collecte-t-il des données ?</h3>
      <p>Non. Aucune télémétrie, aucun identifiant, aucune mesure d'audience sur ce site.</p>
      <h3>Où vont mes prompts ?</h3>
      <p>Vers l'API NVIDIA NIM, uniquement si une clé est configurée. Sinon, ils ne quittent pas la machine. Détail : <a href="/privacy/">confidentialité</a>.</p>
      <h3>Où est ma configuration ?</h3>
      <p><code>%APPDATA%\\unslop\\config.json</code> sur Windows, <code>~/.config/unslop/config.json</code> ailleurs. Supprime le fichier pour tout réinitialiser.</p>
      <h3>Le site utilise-t-il des cookies ?</h3>
      <p>Non. Aucun cookie, aucun script de mesure, aucune police chargée depuis un service tiers.</p>

      <h2>Usage</h2>
      <h3>Unslop écrit-il mon application ?</h3>
      <p>Non. Il écrit la demande : un cahier des charges. Tu le colles dans l'agent de code de ton choix.</p>
      <h3>Puis-je ajouter mes propres formules ?</h3>
      <p>Oui, dans <code>src/commands.rs</code>, puis regénérer <code>shared/commands.json</code>. Voir <a href="/api/">API et plugins</a>.</p>
      <h3>L'overlay modifie-t-il les autres applications ?</h3>
      <p>Non. Il déplace et redimensionne des fenêtres par les API Win32. Aucun patch, aucune injection.</p>
      <h3>Combien de formules combiner ?</h3>
      <p>Deux ou trois. Au-delà, les contraintes se contredisent et le prompt perd en précision.</p>

      <h2>Mises à jour</h2>
      <h3>Comment mettre à jour ?</h3>
      <p><code>/update latest</code> dans l'interface, ou télécharge le nouvel installeur. La mise à jour se fait en place, sans doublon.</p>
      <h3>Puis-je revenir à une version précédente ?</h3>
      <p>Oui : <code>/update v1.0.2</code>. Voir <a href="/old-versions/">versions archivées</a>.</p>

      <h2>Support</h2>
      <h3>Où signaler un bug ?</h3>
      <p>Sur le dépôt GitHub, avec la version (<code>unslop --version</code>), l'OS et les étapes. Modèle de rapport : <a href="/report/">signaler un bug</a>.</p>
      <h3>Y a-t-il un Discord ?</h3>
      <p>Pas encore. Les échanges passent par GitHub. Voir <a href="/community/">communauté</a>.</p>
      <h3>Quand arrive la prochaine version ?</h3>
      <p>Pas de date promise. La <a href="/roadmap/">feuille de route</a> liste ce qui est prévu, et le <a href="/changelog/">journal</a> ce qui est fait.</p>`,
  },
];
