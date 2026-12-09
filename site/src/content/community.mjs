// Pages du groupe « Communauté ». Contenu rédigé à partir des faits du dépôt :
// aucun canal externe, aucune plateforme de don n'existe encore. Rien n'est inventé.

export default [
  {
    slug: "community",
    title: "Communauté",
    group: "Communauté",
    desc: "Où parler d'Unslop : issues GitHub, annonces de version et pistes d'échange. Aucun Discord pour l'instant, et pourquoi.",
    lede: "Unslop est un projet d'une seule personne. Les échanges passent par GitHub, là où chaque remarque reste attachée à une version et à un correctif.",
    body: `      <p>Le projet n'a ni serveur Discord, ni forum, ni subreddit, ni compte sur un réseau social. Ce n'est pas un oubli : un projet tenu par une personne ne peut pas animer un chat en plus de lire le code. Les conversations utiles sont donc écrites, publiques et cherchables.</p>

      <h2>Les trois endroits réels</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Canal</th><th>À quoi ça sert</th><th>Adresse</th></tr></thead>
          <tbody>
            <tr><td>Issues</td><td>Bug, idée de formule, question de configuration, retour d'installation</td><td><a href="https://github.com/Artleboss2/unslop-cli/issues">github.com/Artleboss2/unslop-cli/issues</a></td></tr>
            <tr><td>Nouvelle issue</td><td>Formulaire unique : décris, joins ta version et ton OS</td><td><a href="https://github.com/Artleboss2/unslop-cli/issues/new">issues/new</a></td></tr>
            <tr><td>Releases</td><td>Chaque version publiée, avec l'installeur et son empreinte SHA256</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases">releases</a></td></tr>
            <tr><td>Flux RSS des versions</td><td>Suivre les sorties sans compte GitHub</td><td><a href="https://github.com/Artleboss2/unslop-cli/releases.atom">releases.atom</a></td></tr>
          </tbody>
        </table>
      </div>

      <h2>Pourquoi pas de chat</h2>
      <ul class="check">
        <li>Une réponse dans une issue reste trouvable dans six mois. Une réponse dans un chat disparaît.</li>
        <li>Une issue porte la version, l'OS et les étapes. Sans ces trois éléments, un bug ne se reproduit pas.</li>
        <li>Le projet accepte volontiers d'ouvrir un canal quand le volume le justifiera : plusieurs questions par semaine, ou plusieurs personnes qui contribuent régulièrement.</li>
        <li>Si tu penses que le moment est venu, ouvre une issue « proposition : canal de discussion ». Elle sera lue et argumentée, pas ignorée.</li>
      </ul>

      <h2>Poser une question qui obtient une réponse</h2>
      <ol class="steps">
        <li><h3>Donne la version exacte</h3><p><code>unslop --version</code> affiche par exemple <code>unslop 1.2.0</code>. Cette ligne suffit à savoir quel binaire tourne.</p></li>
        <li><h3>Donne le système</h3><p>Windows 10 ou 11, macOS, distribution Linux, et si le binaire vient de l'installeur, de Cargo ou d'une compilation locale.</p></li>
        <li><h3>Décris les étapes</h3><p>Les commandes tapées, dans l'ordre, y compris les formules comme <code>/web</code> ou <code>/godmode</code>. Une capture de l'écran TUI aide beaucoup.</p></li>
        <li><h3>Colle le message d'erreur, entier</h3><p>Unslop écrit des erreurs explicites par code HTTP : 401 ou 403 pour la clé, 410 pour un modèle retiré, 429 pour le quota. La première ligne dit déjà l'essentiel.</p></li>
      </ol>

      <p class="note">Ne colle jamais ta clé API NVIDIA dans une issue. Elle commence par <code>nvapi-</code> et donne accès à ton quota. Remplace-la par <code>nvapi-…</code>.</p>

      <h2>Ce qui se passe après une issue</h2>
      <p>Le suivi est public : une issue reçoit une réponse, un correctif, ou un refus argumenté. Quand un correctif touche le binaire, il sort dans la version suivante, et la page <a href="/changelog/">notes de version</a> dit exactement ce qui a changé. Les échanges sans suite sont fermés avec la raison, pas laissés ouverts indéfiniment.</p>

      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli/issues/new">Ouvrir une issue</a>
        <a class="btn" href="/contribute/">Comment contribuer</a>
        <a class="btn" href="/report/">Signaler un bug</a>
      </div>`,
  },

  {
    slug: "contribute",
    title: "Contribuer",
    group: "Communauté",
    desc: "Contribuer à Unslop : compiler, tester, respecter les conventions du dépôt, proposer une formule ou une traduction. Guide concret.",
    lede: "Le dépôt tient en six fichiers Rust et une arborescence courte. Tu peux le lire entièrement en une soirée, puis corriger quelque chose de réel.",
    body: `      <h2>Avant d'écrire une ligne</h2>
      <p>Clone le dépôt, puis lance les deux commandes qui disent si ta machine peut construire le projet :</p>
      <pre><code>git clone https://github.com/Artleboss2/unslop-cli
cd unslop-cli
cargo check
cargo test</code></pre>
      <p><code>cargo check</code> compile sans produire de binaire et donne les erreurs en quelques secondes. <code>cargo test</code> couvre le catalogue de commandes, la configuration, le persona, le client NIM et le rendu. Si ces deux commandes passent, ton environnement est bon.</p>

      <h2>Carte du code</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Fichier</th><th>Rôle</th></tr></thead>
          <tbody>
            <tr><td><code>src/main.rs</code></td><td>Boucle d'événements crossterm, threads natifs, historique, presse-papier, arguments CLI</td></tr>
            <tr><td><code>src/ui.rs</code></td><td>Rendu ratatui monochrome : logo, viewport Markdown, popup, spinner, toasts</td></tr>
            <tr><td><code>src/commands.rs</code></td><td>Catalogue des formules, filtrage d'autocomplétion, assemblage anti-slop</td></tr>
            <tr><td><code>src/nim_client.rs</code></td><td>Client HTTP synchrone ureq, persona d'architecte, catalogue de modèles</td></tr>
            <tr><td><code>src/update.rs</code></td><td>Client GitHub Releases pour <code>/update</code> et le téléchargement d'une version</td></tr>
            <tr><td><code>src/config.rs</code></td><td>Configuration JSON, connecteurs MCP, migration des modèles retirés, écriture atomique</td></tr>
            <tr><td><code>gui/</code></td><td>Overlay Tauri 2 : fenêtre flottante, split screen, autocomplétion</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Conventions non négociables</h2>
      <ul class="check">
        <li><strong>Monochrome.</strong> Pas de couleur dans la TUI : noir, blanc, nuances de gris. La cohérence visuelle est le produit.</li>
        <li><strong>Pas de runtime async.</strong> Un thread réseau à la demande et un canal, rien d'autre. Pas de tokio.</li>
        <li><strong>Aucun TODO, aucun placeholder.</strong> Un chemin incomplet est un bug, pas une promesse.</li>
        <li><strong>Aucun <code>unwrap()</code> fatal.</strong> Une configuration corrompue se réinitialise avec un avertissement, elle ne fait pas tomber l'application.</li>
        <li><strong>Écriture atomique.</strong> Fichier temporaire puis renommage, jamais de configuration à moitié écrite.</li>
        <li><strong>Messages en français, explicites.</strong> Une erreur réseau dit le code HTTP et la sortie possible.</li>
      </ul>

      <h2>Ce qui aide le plus, aujourd'hui</h2>
      <div class="grid">
        <div class="card"><span class="tag">Tests</span><h3>Essais sous Windows</h3><p>Installeur, PATH utilisateur, désinstallation, warning SmartScreen, <code>/update</code> après deux versions manquées.</p></div>
        <div class="card"><span class="tag">Retours</span><h3>macOS et Linux</h3><p>Le code est portable, les tests réels se font sous Windows. Un retour de compilation ou de terminal cassé vaut de l'or.</p></div>
        <div class="card"><span class="tag">Formules</span><h3>Nouvelles commandes</h3><p>Une formule est un bloc de contraintes techniques utiles. Propose d'abord le texte, on discute du bloc avant le code.</p></div>
        <div class="card"><span class="tag">Texte</span><h3>Documentation et captures</h3><p>Une phrase ambiguë dans le README coûte plus cher qu'un bug rare.</p></div>
      </div>

      <h2>Ajouter une formule</h2>
      <ol class="steps">
        <li><h3>Écris le bloc</h3><p>Nom court en minuscules avec soulignés, description d'une ligne, puis le bloc : contraintes techniques, interdits, budget mesurable, critère de vérification.</p></li>
        <li><h3>Ajoute-le dans <code>src/commands.rs</code></h3><p>Le catalogue est la seule source de vérité. L'ordre du fichier donne l'ordre du popup.</p></li>
        <li><h3>Régénère le catalogue partagé</h3><p><code>rustc --edition 2021 -O -o /tmp/dump tools/dump_commands.rs &amp;&amp; /tmp/dump &gt; shared/commands.json</code> : l'overlay GUI et le site lisent ce fichier, il ne se recopie jamais à la main.</p></li>
        <li><h3>Vérifie dans le terminal</h3><p>Lance <code>unslop</code>, tape <code>/</code>, filtre avec les premières lettres, complète avec Tab. Le nouveau nom doit apparaître et se placer au bon endroit.</p></li>
      </ol>

      <h2>Commits et pull requests</h2>
      <p>Un commit par sujet : une formule, un correctif, une traduction, pas trois choses ensemble. Le message dit <em>pourquoi</em> le changement existe, pas seulement ce qu'il touche. Pas de signature automatique, pas de « generated with » ajouté par un outil : le dépôt est écrit par des humains identifiables.</p>
      <p>Une pull request décrit le problème, la solution, et comment tu l'as vérifiée. Si tu n'as pas pu tester quelque chose, écris-le : c'est plus utile qu'une affirmation.</p>

      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli">Ouvrir le dépôt</a>
        <a class="btn" href="/source/">Architecture et stack</a>
        <a class="btn" href="/translations/">Traductions</a>
      </div>`,
  },

  {
    slug: "translations",
    title: "Traductions",
    group: "Communauté",
    desc: "État réel des langues d'Unslop : interface et documentation en français seulement. Comment proposer une traduction et ce qu'il faut préparer.",
    lede: "L'interface et la documentation sont en français uniquement. Une traduction est bienvenue, mais elle demande d'abord une décision d'architecture, pas une copie de fichiers.",
    body: `      <p>Unslop n'a pas de système de traduction. Les textes de l'interface sont écrits là où ils s'affichent, dans <code>src/ui.rs</code>, <code>src/main.rs</code> et <code>gui/ui/</code> pour l'overlay. C'est simple à lire et impossible à traduire sans une étape préalable : sortir ces chaînes dans un fichier unique.</p>

      <h2>État par langue</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Langue</th><th>Interface</th><th>Documentation</th><th>Site</th></tr></thead>
          <tbody>
            <tr><td>Français (fr)</td><td>Complet, langue source</td><td>README complet</td><td>Complet</td></tr>
            <tr><td>Anglais (en)</td><td>Non commencé</td><td>Non commencé</td><td>Non commencé</td></tr>
            <tr><td>Autres</td><td>Non commencé</td><td>Non commencé</td><td>Non commencé</td></tr>
          </tbody>
        </table>
      </div>
      <p class="note">Aucune plateforme de traduction n'est branchée sur le dépôt. Il n'y a pas de Weblate, pas de Crowdin, pas de fichier <code>.po</code>. Cette page décrit donc le chemin à construire, pas un service qui existe.</p>

      <h2>Le chemin propre</h2>
      <ol class="steps">
        <li><h3>Ouvre une issue de proposition</h3><p>Titre : « traduction : code de langue ». Dis quelle langue, si tu la parles couramment, et si tu peux relire les textes d'interface autant que les documents.</p></li>
        <li><h3>On fixe la structure</h3><p>Un fichier de chaînes par langue, une clé stable par message, le français comme source. Sans cette étape, chaque nouvelle fonction casse la traduction.</p></li>
        <li><h3>Tu traduis par blocs</h3><p>D'abord l'interface de la TUI, puis l'aide <code>--help</code>, puis le README. Une traduction partielle est acceptée si elle est marquée comme telle.</p></li>
        <li><h3>On vérifie ensemble</h3><p>Une capture du terminal dans la langue cible, et un passage sur les écrans où le texte est le plus long : popup, bandeau de clé manquante, erreurs HTTP.</p></li>
      </ol>

      <h2>Ce qui ne se traduit pas</h2>
      <ul class="check">
        <li>Les noms de commandes : <code>/web</code>, <code>/godmode</code>, <code>/zero_deps</code> restent identiques dans toutes les langues. Les traduire casserait les prompts et les habitudes.</li>
        <li>Les clés de configuration : <code>api_key</code>, <code>model</code>, <code>endpoint</code>, <code>temperature</code>, <code>max_tokens</code>, <code>integrations</code>.</li>
        <li>Les noms de modèles NIM : <code>nvidia/nemotron-3-ultra-550b-a55b</code> et les autres identifiants de l'API.</li>
        <li>Les blocs de prompt envoyés au modèle : ils sont écrits en français parce que le persona l'est. Une interface anglaise peut garder des blocs français, ce sera documenté.</li>
      </ul>

      <h2>Vocabulaire à garder cohérent</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Terme</th><th>Sens dans le projet</th><th>À ne pas confondre avec</th></tr></thead>
          <tbody>
            <tr><td>mega-prompt</td><td>Le cahier des charges complet produit par Unslop</td><td>Un prompt court d'une ligne</td></tr>
            <tr><td>formule</td><td>Une contrainte réutilisable, invoquée avec <code>/</code></td><td>Un modèle d'IA</td></tr>
            <tr><td>slop</td><td>Le remplissage générique que le projet refuse</td><td>Du code mal écrit en général</td></tr>
            <tr><td>overlay</td><td>La fenêtre flottante <code>unslop-gui.exe</code></td><td>Un plugin pour une autre application</td></tr>
            <tr><td>connecteur</td><td>Un serveur MCP déclaré avec <code>/integration</code></td><td>Un compte ou une clé API</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Traduire sans coder</h2>
      <p>Tu peux relire une page de ce site, repérer une phrase ambiguë et proposer une meilleure formulation dans une issue. C'est la contribution la plus rapide et la plus sous-estimée : une phrase claire évite dix questions.</p>

      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli/issues/new">Proposer une traduction</a>
        <a class="btn" href="/contribute/">Guide de contribution</a>
      </div>`,
  },

  {
    slug: "showcase",
    title: "Vitrine des créations",
    group: "Communauté",
    desc: "La vitrine d'Unslop est vide pour l'instant. Comment soumettre un projet, ce qui est accepté, et à quoi ressemblera une fiche.",
    lede: "Aucune création n'est publiée ici. La raison est simple : personne n'a encore envoyé de projet. Cette page décrit comment en soumettre un.",
    body: `      <div class="banner"><strong>Vitrine vide.</strong> Rien n'est affiché pour l'instant, et rien n'est inventé pour remplir la page. Les fiches apparaîtront au fur et à mesure des envois vérifiables.</div>

      <h2>Ce qu'on cherche</h2>
      <ul class="check">
        <li>Un projet réel, terminé ou en ligne, dont tu peux montrer une capture ou une adresse.</li>
        <li>Le mega-prompt que tu as utilisé, ou au moins les formules : <code>/web /scroll_video</code>, <code>/desktop_app /godmode</code>, <code>/cli_tool /zero_deps</code>…</li>
        <li>Ce que la contrainte a changé dans le résultat : un détail que tu n'aurais pas obtenu sans la formule.</li>
        <li>Ton accord pour publier le nom du projet et la capture.</li>
      </ul>

      <h2>Comment envoyer un projet</h2>
      <ol class="steps">
        <li><h3>Ouvre une issue</h3><p>Titre : « vitrine : nom du projet ». Une seule issue par projet, c'est plus simple à suivre.</p></li>
        <li><h3>Donne les éléments</h3><p>Le prompt tapé dans Unslop, les formules actives, une capture de l'écran final, et l'adresse du projet si elle est publique.</p></li>
        <li><h3>Attends la vérification</h3><p>Unslop est un outil de rédaction de prompt : la fiche vérifie seulement que le projet existe et que les formules ont été utilisées. Rien d'autre.</p></li>
      </ol>

      <h2>Ce qui sera refusé</h2>
      <div class="grid">
        <div class="card"><span class="tag">Contenu</span><h3>Faux résultats</h3><p>Une capture d'un site qui n'existe pas, ou un projet qui renvoie une page vide, ne sera pas publié.</p></div>
        <div class="card"><span class="tag">Droits</span><h3>Travail de client</h3><p>Sans accord écrit du client, un projet commercial reste privé. Une maquette anonymisée passe.</p></div>
        <div class="card"><span class="tag">Public</span><h3>Contenu nuisible</h3><p>Scripts d'exploitation, outils de spam, contrefaçons : la vitrine n'est pas un annuaire.</p></div>
        <div class="card"><span class="tag">Forme</span><h3>Simple publicité</h3><p>Un projet sans lien avec les formules n'a pas sa place ici. La section presse existe pour le reste.</p></div>
      </div>

      <h2>À quoi ressemblera une fiche</h2>
      <p>Voici la forme prévue. Ce texte est un gabarit, il ne décrit aucun projet réel.</p>
      <div class="grid">
        <div class="card">
          <span class="tag">Gabarit · site vitrine</span>
          <h3>Nom du projet</h3>
          <p>Formules utilisées : <code>/web /scroll_video</code>. Ce qui a changé : la séquence vidéo pilotée au scroll, avec un budget d'images explicite au lieu d'une vidéo en arrière-plan. Lien vers le projet et capture fournie par l'auteur.</p>
        </div>
        <div class="card">
          <span class="tag">Gabarit · application de bureau</span>
          <h3>Nom du projet</h3>
          <p>Formules utilisées : <code>/desktop_app /godmode</code>. Ce qui a changé : une contrainte de binaire léger qui a écarté Electron dès le premier prompt, et un livrable sans TODO.</p>
        </div>
      </div>

      <h2>Pourquoi une vitrine vide reste utile</h2>
      <p>Elle fixe le format attendu et la barre de vérification. Une vitrine remplie de deux fiches vérifiables vaut mieux qu'une page de témoignages vagues : c'est le même principe que le reste du projet, où une contrainte vérifiable remplace un slogan.</p>

      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli/issues/new">Envoyer mon projet</a>
        <a class="btn" href="/features/">Formules disponibles</a>
      </div>`,
  },

  {
    slug: "donate",
    title: "Soutenir le projet",
    group: "Communauté",
    desc: "Unslop est gratuit et sans frais cachés. Ce que coûte le projet, ce qui ne changera pas, et comment aider sans payer.",
    lede: "Le projet ne génère aucun revenu et ne coûte presque rien à faire tourner. Aucun lien de don n'est actif aujourd'hui : voici ce qui aide vraiment.",
    body: `      <h2>Ce que coûte réellement le projet</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Poste</th><th>Coût</th><th>Détail</th></tr></thead>
          <tbody>
            <tr><td>Développement</td><td>0 €</td><td>Une personne, du temps de soirée. Le développement ne sera jamais facturé aux utilisateurs.</td></tr>
            <tr><td>API du modèle</td><td>0 €</td><td>Chaque utilisateur pose sa propre clé NVIDIA NIM, gratuite sur build.nvidia.com. Le projet ne paye aucun jeton à ta place et ne les revend pas.</td></tr>
            <tr><td>Releases et installeurs</td><td>0 €</td><td>GitHub héberge les binaires et les empreintes SHA256. Pas de serveur de licence.</td></tr>
            <tr><td>Site web</td><td>0 €</td><td>Pages statiques, hébergement gratuit. Pas de base de données, pas de formulaire qui stocke.</td></tr>
            <tr><td>Winget</td><td>0 €</td><td>Le paquet est publié dans microsoft/winget-pkgs, gratuitement, une fois validé.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Ce qui n'arrivera pas</h2>
      <ul class="check">
        <li><strong>Aucune version premium.</strong> Les formules, l'overlay et le mode hors-ligne restent dans le même binaire gratuit.</li>
        <li><strong>Aucun compte.</strong> Pas d'inscription, pas de courriel obligatoire, pas de licence nominative.</li>
        <li><strong>Aucune publicité, aucun parrainage.</strong> Le logiciel ne contient pas de code d'affiliation.</li>
        <li><strong>Aucune télémétrie.</strong> Pas de compteur d'usage, pas de rapport de plantage automatique, pas d'identifiant d'installation.</li>
        <li><strong>Pas de fermeture du code.</strong> Le dépôt est sous licence MIT : même si le projet s'arrêtait, le code resterait réutilisable.</li>
      </ul>
      <p class="note">Une limite honnête : l'installeur Windows n'est pas signé par un certificat commercial, qui coûte plusieurs centaines d'euros par an. C'est pour cette raison que Windows SmartScreen affiche un avertissement, et que la page <a href="/security/">sécurité</a> publie l'empreinte SHA256 de chaque installeur.</p>

      <h2>Aider sans payer</h2>
      <div class="grid">
        <div class="card"><span class="tag">Deux secondes</span><h3>Une étoile</h3><p>Sur le dépôt, une étoile aide les autres à trouver le projet. C'est l'indicateur le plus visible.</p></div>
        <div class="card"><span class="tag">Partage</span><h3>Un lien utile</h3><p>Colle-le là où quelqu'un se plaint de prompts génériques. Une capture de la TUI parle plus qu'un paragraphe.</p></div>
        <div class="card"><span class="tag">Qualité</span><h3>Un bug reproductible</h3><p>Version, OS, étapes, message complet. Un bug reproductible vaut plus que dix impressions.</p></div>
        <div class="card"><span class="tag">Code</span><h3>Une formule</h3><p>Un bloc de contraintes bien écrit améliore tous les prompts des autres utilisateurs.</p></div>
      </div>

      <h2>Dons</h2>
      <p>Aucun lien de don n'est actif aujourd'hui. Il n'y a ni Ko-fi, ni Tipeee, ni page GitHub Sponsors ouverte, et cette page ne prétend pas le contraire. Si l'un de ces canaux ouvre, le lien apparaîtra ici et dans le README du dépôt, avec la même règle : un don ne débloque aucune fonction et n'achète aucune priorité.</p>
      <p>En attendant, la ressource la plus rare n'est pas l'argent : c'est un retour précis sur Windows, macOS ou Linux, ou une traduction relue. Les deux sont gratuits et servent plus longtemps.</p>

      <h2>Transparence sur l'argent, si un jour il y en a</h2>
      <p>S'il existe un jour un canal de don, l'usage prévu est simple et vérifiable : le domaine du site, puis un certificat de signature de code pour supprimer l'avertissement SmartScreen. Rien d'autre. Aucun engagement chiffré n'est annoncé ici, parce qu'aucun montant n'existe encore.</p>

      <div class="btn-row">
        <a class="btn primary" href="https://github.com/Artleboss2/unslop-cli">Mettre une étoile</a>
        <a class="btn" href="/contribute/">Contribuer</a>
        <a class="btn" href="/translations/">Traduire</a>
      </div>`,
  },

  {
    slug: "credits",
    title: "Remerciements",
    group: "Communauté",
    desc: "Les bibliothèques et les projets qui rendent Unslop possible : ratatui, crossterm, ureq, serde, Tauri, Inno Setup, Rust et les modèles NVIDIA NIM.",
    lede: "Unslop est petit parce qu'il repose sur des projets solides. Voici ce que le binaire contient réellement, et qui le maintient.",
    body: `      <h2>Bibliothèques du binaire</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Projet</th><th>Rôle dans Unslop</th><th>Licence</th></tr></thead>
          <tbody>
            <tr><td><a href="https://github.com/ratatui/ratatui">ratatui</a></td><td>Rendu de la TUI : logo en dégradé de gris, viewport Markdown, popup, spinner</td><td>MIT</td></tr>
            <tr><td><a href="https://github.com/crossterm-rs/crossterm">crossterm</a></td><td>Événements clavier, redimensionnement, restauration propre du terminal</td><td>MIT</td></tr>
            <tr><td><a href="https://github.com/algesten/ureq">ureq</a></td><td>Client HTTP synchrone vers l'API NIM et l'API GitHub Releases</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://github.com/serde-rs/serde">serde</a> et <a href="https://github.com/serde-rs/json">serde_json</a></td><td>Lecture et écriture de <code>config.json</code>, réponses de l'API</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://github.com/dirs-dev/dirs-rs">dirs</a></td><td>Emplacement de configuration par système d'exploitation</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://github.com/1Password/arboard">arboard</a></td><td>Copie du mega-prompt avec Ctrl+C</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://github.com/microsoft/windows-rs">windows-sys</a></td><td>Split screen de l'overlay : position et taille de la fenêtre au premier plan</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://github.com/tauri-apps/tauri">Tauri 2</a></td><td>Fenêtre de l'overlay, webview, raccourci global Ctrl+Alt+U</td><td>MIT / Apache-2.0</td></tr>
            <tr><td><a href="https://jrsoftware.org/isinfo.php">Inno Setup</a></td><td>Installeur Windows : fenêtre noire uniforme, intro ASCII, entrée PATH, désinstallation</td><td>Licence Inno Setup</td></tr>
            <tr><td><a href="https://www.rust-lang.org/">Rust</a></td><td>Langage et outillage de compilation</td><td>MIT / Apache-2.0</td></tr>
          </tbody>
        </table>
      </div>
      <p>Les mainteneurs de ces projets font le travail invisible : correctifs de terminal, compatibilité des versions, gestion des cas limites. Unslop en profite directement, et les bogues de rendu ou de presse-papier se corrigent souvent chez eux avant d'arriver ici.</p>

      <h2>Modèles et service</h2>
      <p>Le mega-prompt est rédigé par des modèles servis par l'API NVIDIA NIM. Unslop ne possède aucun modèle et n'héberge aucun serveur : il envoie une requête HTTP avec la clé de l'utilisateur, et affiche la réponse. Les auteurs des modèles cités dans <a href="/docs/">la documentation</a> — Nemotron, MiniMax, Poolside — fournissent la matière première.</p>
      <p>Le mode hors-ligne, lui, n'appelle personne : il assemble les blocs de formules localement, avec le même catalogue.</p>

      <h2>Personnes</h2>
      <p>Développement, documentation, installeur et publication : <strong>Artleboss2</strong>. Aucun autre nom n'est cité ici, parce qu'aucune contribution externe n'a encore été intégrée. Quand une pull request, une traduction ou un rapport de bug décisif entre dans une version, la personne est nommée sur cette page avec ce qu'elle a apporté.</p>
      <p class="note">Si tu as contribué et que ton nom manque, ouvre une issue : c'est une erreur, pas un choix.</p>

      <h2>Licence</h2>
      <p>Le code est publié sous licence MIT. Le fichier <a href="https://github.com/Artleboss2/unslop-cli/blob/main/LICENSE">LICENSE</a> du dépôt fait foi : usage commercial autorisé, modification autorisée, aucune garantie. Les bibliothèques gardent leurs propres licences, listées ci-dessus, et le fichier <code>Cargo.lock</code> fixe les versions exactes.</p>

      <div class="btn-row">
        <a class="btn primary" href="/contribute/">Devenir contributeur</a>
        <a class="btn" href="/license/">Lire la licence</a>
        <a class="btn" href="/source/">Voir le code</a>
      </div>`,
  },
];
