// Pages « Informations & Contact ». Contenu rédigé à la main, aucune donnée inventée.

export default [
  {
    slug: "about",
    title: "À propos",
    group: "Projet",
    desc: "L'histoire d'Unslop : un développeur solo, un ThinkPad modeste et l'envie d'arrêter de corriger du code générique produit par les LLM.",
    lede: "Un outil écrit pour arrêter de réécrire le même prompt. Voilà d'où il vient, et ce qu'il ne cherche pas à être.",
    body: `
<h2>Le problème</h2>
<p>Les LLM produisent du code qui marche et qui se ressemble. Dégradés violet et bleu, grille de trois cartes avec une icône au centre, slogans creux, <code>// TODO</code> à la place du travail réel. Le prompt de départ est presque toujours la cause : trois lignes d'intention, zéro contrainte vérifiable.</p>
<p>Réécrire ce prompt à la main, projet après projet, c'est du temps perdu. Et le résultat dépend de l'humeur du jour.</p>

<h2>La réponse : déplacer le travail en amont</h2>
<p>Unslop ne génère pas de code. Il génère le <strong>cahier des charges</strong> que tu donnes à l'agent. Une idée vague, quelques formules slash, et tu obtiens un mega-prompt qui fixe la hiérarchie typographique, les interdits visuels, la stack, les états à couvrir et les critères d'acceptation.</p>
<ul>
  <li>Les formules (<code>/web</code>, <code>/3d_web</code>, <code>/godmode</code>, <code>/zero_deps</code>…) encodent des contraintes techniques précises, écrites une fois pour toutes.</li>
  <li>Le modèle rédige ensuite le document complet à partir de ces contraintes.</li>
  <li>Sans clé API, Unslop assemble le prompt localement avec les mêmes blocs. Il ne plante pas, il dégrade proprement.</li>
</ul>

<h2>Le parcours</h2>
<p>Unslop est écrit par une seule personne, sur un ThinkPad X250 : cinquième génération de Core, RAM limitée. Cette contrainte matérielle a décidé de l'architecture — pas de <code>tokio</code>, un seul thread réseau à la demande, un binaire Rust en profil release agressif (<code>opt-level = "z"</code>, LTO, <code>strip</code>), et une interface terminal qui rafraîchit à 70 ms sans jamais figer.</p>
<p>Le choix de Rust vient de là aussi : un binaire unique, pas de runtime à installer, pas de mise à jour forcée, et un démarrage instantané sur une machine qui n'a pas de marge. C'est le même raisonnement qui a fait refuser Electron pour l'overlay : Tauri 2 utilise la webview déjà présente dans Windows.</p>

<h2>Ce qu'Unslop n'est pas</h2>
<ul class="check">
  <li>Pas un service : aucun compte, aucun serveur Unslop, aucune donnée envoyée ailleurs que vers l'API que tu choisis.</li>
  <li>Pas un produit financé : c'est un projet passion, sans société derrière, publié sous licence MIT.</li>
  <li>Pas un générateur de site : il produit un texte, tu décides ce que tu en fais.</li>
  <li>Pas fermé : le catalogue de formules est un fichier du dépôt, tu peux ajouter les tiennes.</li>
</ul>

<h2>La suite</h2>
<p>Le logiciel est à la version 1.2.0. La publication Winget est en cours d'acceptation, l'overlay Windows est utilisable, et les prochaines étapes sont listées sur la <a href="/roadmap/">feuille de route</a>.</p>
<p>Si le projet t'est utile, le meilleur retour que tu peux donner n'est pas un merci : c'est un <a href="/report/">rapport de bug</a> précis, ou une formule qui manque au catalogue.</p>
`,
  },
  {
    slug: "blog",
    title: "Blog et actualités",
    group: "Projet",
    desc: "Les articles prévus sur Unslop : publication Winget, architecture anti-slop, overlay en split screen. Aucun article publié pour l'instant.",
    lede: "Les coulisses du projet. Trois articles sont en préparation, aucun n'est encore publié.",
    body: `
<h2>État actuel : aucun article publié</h2>
<p>Cette page existe pour ne pas mentir : il n'y a pas encore d'articles. Plutôt que d'inventer trois billets datés pour remplir la page, voici ce qui est prévu, avec le contenu réel du dépôt comme source.</p>

<h2>À venir</h2>
<div class="grid cols-3">
  <div class="card">
    <span class="tag">Version 1.2.0</span>
    <h3>Deux refus Winget, un hash périmé</h3>
    <p>Pourquoi le premier manifeste a été refusé, ce que la validation Microsoft attend vraiment d'un exécutable sans argument, et comment la CI publie maintenant une empreinte SHA256 à côté de l'installeur.</p>
  </div>
  <div class="card">
    <span class="tag">Architecture</span>
    <h3>Écrire une TUI anti-slop sans runtime async</h3>
    <p>Un thread réseau à la demande, un rendu monochrome, zéro <code>unwrap</code> dans le chemin de configuration. Ce que coûte un binaire Rust minimal sur un ThinkPad X250.</p>
  </div>
  <div class="card">
    <span class="tag">Overlay</span>
    <h3>Un split screen qui ne touche à rien</h3>
    <p>Réduire la fenêtre au premier plan à gauche et ancrer Unslop à droite, sans injection ni patch d'app tierce. Les limites de l'approche et les cas qui cassent.</p>
  </div>
</div>

<h2>Suivre les sorties sans compte</h2>
<p>Il n'y a ni newsletter, ni flux RSS, ni base d'abonnés. Les nouveautés se suivent là où elles sont réellement publiées :</p>
<ul>
  <li><a href="https://github.com/Artleboss2/unslop-cli/releases" rel="noopener noreferrer">Les releases GitHub</a> — chaque version avec ses notes et son installeur vérifiable.</li>
  <li><a href="https://github.com/Artleboss2/unslop-cli/issues" rel="noopener noreferrer">Les issues</a> — le travail en cours, y compris ce qui casse.</li>
  <li><a href="/changelog/">Les notes de version</a> — la même information, organisée par version.</li>
</ul>
<p class="note">Une release GitHub déclenche automatiquement la mise à jour Winget. Si tu veux savoir quand une version sort, abonne-toi aux releases du dépôt : c'est du RSS déguisé, sans inscription.</p>

<h2>Proposer un sujet</h2>
<p>Si un point de l'outil te paraît obscur — le format du mega-prompt, la migration des modèles NIM retirés, la lecture de la configuration — ouvre une issue en décrivant ce qui n'est pas clair. Un article naît souvent d'une question posée deux fois.</p>

<h2>Ce que ces articles ne seront pas</h2>
<p>Pas d'annonce de fonctionnalité qui n'existe pas encore, pas de calendrier de sortie qui glisse, pas de bilan d'audience. Un article paraît quand le code est publié et vérifiable dans le dépôt. Si une version change de comportement, l'article le dit et montre la commande qui produit le nouveau résultat.</p>
<p>Chaque billet sera court : le problème, la décision prise, ce que ça coûte. Les détails techniques restent dans le dépôt ; un article qui recopie la documentation n'aide personne.</p>
`,
  },
  {
    slug: "contact",
    title: "Contact",
    group: "Projet",
    desc: "Comment joindre l'auteur d'Unslop : GitHub uniquement, avec le gabarit de rapport, les informations à fournir et les délais attendus.",
    lede: "Un seul canal, public et archivé : GitHub. Voilà comment écrire pour être lu et compris du premier coup.",
    body: `
<h2>Le canal : GitHub</h2>
<p>Unslop n'a ni formulaire, ni adresse e-mail publique. Tout passe par le dépôt :</p>
<ul>
  <li><strong>Bug, plantage, comportement inattendu</strong> → <a href="https://github.com/Artleboss2/unslop-cli/issues/new" rel="noopener noreferrer">ouvre une issue</a>. Le gabarit est sur la page <a href="/report/">Signaler un bug</a>.</li>
  <li><strong>Question d'usage</strong> (« comment… », « pourquoi… ») → même endroit, en le disant dans le titre.</li>
  <li><strong>Faille de sécurité</strong> → décrite sur <a href="/security/">Sécurité</a> : ne publie pas d'exploit dans une issue publique.</li>
  <li><strong>Presse ou reprise du contenu</strong> → <a href="/press/">Kit presse</a>, puis une issue si une précision manque.</li>
</ul>

<h2>Un message lisible</h2>
<p>Un rapport court et complet est traité plus vite qu'un long message sans version. Les quatre éléments qui font la différence :</p>
<ol class="steps">
  <li>
    <h3>La version exacte</h3>
    <p>La sortie de <code>unslop --version</code>, copiée telle quelle. « La dernière version » ne suffit pas : plusieurs versions se ressemblent à l'usage.</p>
  </li>
  <li>
    <h3>Le système</h3>
    <p>Windows 11, Linux, macOS, et le terminal utilisé (Windows Terminal, Alacritty, konsole…). L'affichage dépend beaucoup du terminal.</p>
  </li>
  <li>
    <h3>Les étapes</h3>
    <p>Ce que tu as tapé, dans l'ordre. Une suite de commandes reproductible vaut mieux qu'une description.</p>
  </li>
  <li>
    <h3>Le message exact</h3>
    <p>Le texte d'erreur complet, sans reformulation. Les codes HTTP du client NIM sont explicites exprès : 401, 404, 410 et 429 veulent dire des choses différentes.</p>
  </li>
</ol>

<h2>Ce qui n'existe pas encore</h2>
<p>Pas de Discord, pas de forum, pas de compte social dédié. Ces canaux demandent du temps de modération que le projet ne peut pas garantir aujourd'hui, et un serveur vide est pire qu'une page honnête. Les discussions restent donc sur GitHub, où elles sont cherchables et utiles à la personne suivante.</p>
<p class="note">Une réponse peut prendre plusieurs jours : le projet est mené par une seule personne, à côté d'un travail. Un rapport précis reste le moyen le plus sûr d'obtenir une correction.</p>

<h2>Ce que le canal ne sert pas à faire</h2>
<ul class="check">
  <li>Obtenir une clé NVIDIA NIM : elle se crée gratuitement sur <a href="https://build.nvidia.com" rel="noopener noreferrer">build.nvidia.com</a>.</li>
  <li>Faire corriger une erreur de l'API NIM : Unslop affiche le code HTTP renvoyé, mais ne contrôle pas le service distant.</li>
  <li>Demander une version mobile : elle n'existe pas et n'est pas prévue.</li>
  <li>Écrire à un support commercial : il n'y en a pas, le logiciel n'est pas vendu.</li>
</ul>
<p>Un message qui contient une clé API visible sera modéré : révoque la clé avant de la coller, et remplace-la par <code>nvapi-…</code> dans ton rapport.</p>
`,
  },
  {
    slug: "report",
    title: "Signaler un bug",
    group: "Projet",
    desc: "Le gabarit exact pour signaler un bug Unslop ou demander une fonctionnalité, avec les informations que le mainteneur doit avoir.",
    lede: "Un rapport utile tient en dix lignes. Voici le gabarit, et ce qui évite un aller-retour.",
    body: `
<h2>Avant d'ouvrir une issue</h2>
<ul class="check">
  <li>Tu es sur la dernière version : <code>unslop --version</code>, puis <code>/update</code> dans l'interface pour voir les versions disponibles.</li>
  <li>Le problème n'est pas déjà signalé : cherche dans les issues fermées et ouvertes.</li>
  <li>La clé API fonctionne : une erreur 401 n'est pas un bug, c'est une clé refusée.</li>
  <li>Le problème se reproduit après redémarrage du terminal.</li>
</ul>

<h2>Le gabarit</h2>
<p>Copie ce bloc dans <a href="https://github.com/Artleboss2/unslop-cli/issues/new" rel="noopener noreferrer">une nouvelle issue</a> :</p>
<pre><code>Titre : [bug] action courte et concrète

Version : (sortie de unslop --version)
Système : (Windows 11 / Ubuntu 24.04 / macOS 15) + terminal utilisé

Étapes :
1.
2.
3.

Attendu :
Observé :
Message d'erreur exact :

Capture (optionnel) :</code></pre>

<h2>Demander une fonctionnalité</h2>
<p>Une demande a plus de chances d'aboutir si elle décrit le <strong>problème</strong> avant la solution. « Je veux un bouton » se discute ; « je perds le fil quand le prompt dépasse deux écrans » se corrige.</p>
<ul>
  <li>Quel usage concret bloque aujourd'hui ?</li>
  <li>Comment tu contournes en attendant ?</li>
  <li>Est-ce que ça pourrait être une <a href="/api/">formule du catalogue</a> plutôt qu'une fonction du cœur ?</li>
</ul>
<p>Une formule ajoutée par contribution est beaucoup plus rapide à accepter qu'une refonte d'interface : le catalogue vit dans <code>src/commands.rs</code>, avec un bloc de contraintes par entrée.</p>

<h2>Après l'ouverture</h2>
<p>Un rapport reproductible reçoit un correctif directement dans le code. Un rapport incomplet reçoit une question, et reste ouvert tant que la réponse manque : rien n'est fermé sans explication. Une demande de fonctionnalité peut être refusée, avec la raison écrite — souvent parce qu'une formule du catalogue règle déjà le problème sans toucher au cœur du logiciel.</p>
<p>Si tu veux suivre le traitement, coche l'abonnement à l'issue dans GitHub : aucune adresse e-mail ne sert ici de mécanisme de notification.</p>

<h2>Traductions et documentation</h2>
<p>Une faute dans la documentation, une phrase ambiguë dans l'aide, une traduction proposée : même dépôt, même canal. Les corrections de texte sont les contributions les plus faciles à intégrer.</p>

<h2>Ce que tu peux attendre</h2>
<p>Un accusé de réception quand le rapport est lisible, un correctif quand il est reproductible. Le projet est mené par une personne : les délais se comptent en jours, pas en heures. Les rapports de sécurité suivent une règle différente, décrite sur <a href="/security/">Sécurité</a>.</p>
`,
  },
  {
    slug: "press",
    title: "Kit presse",
    group: "Projet",
    desc: "Logo, palette, descriptions courte et longue, fiche technique d'Unslop pour un article, une vidéo ou une fiche de logiciel.",
    lede: "Tout ce qu'il faut pour parler d'Unslop sans se tromper sur ce que fait l'outil.",
    body: `
<h2>Description courte</h2>
<p>Unslop est un compilateur de prompts anti-slop en Rust : une idée vague devient un cahier des charges prêt à coller dans un agent de code.</p>

<h2>Description longue</h2>
<p>Unslop transforme une idée en mega-prompt structuré, avec contraintes techniques et esthétiques explicites, pour éviter le code générique que produisent les modèles. Les contraintes sont encodées dans des formules slash (<code>/web</code>, <code>/3d_web</code>, <code>/godmode</code>…) réutilisables d'un projet à l'autre. L'outil se présente comme une interface terminal monochrome, livrée avec un overlay Windows qui s'ouvre en split screen à côté de n'importe quelle application.</p>
<p>Il est gratuit, open source (MIT), sans compte ni télémétrie, et utilise une clé API NVIDIA NIM gratuite — ou assemble le prompt localement quand aucune clé n'est configurée. C'est un projet individuel, pas un produit commercial.</p>

<h2>Identité visuelle</h2>
<table>
  <tr><th>Élément</th><th>Description</th></tr>
  <tr><td>Nom</td><td><code>Unslop</code> — une seule majuscule, jamais « UnSlop » ni « unslop » dans un titre.</td></tr>
  <tr><td>Logo</td><td>Monogramme « U » dans un carré à filet gris, ou le logo ASCII <code>UNSLOP</code> en monospace. Toujours monochrome.</td></tr>
  <tr><td>Fond</td><td><code>#0b0b0c</code></td></tr>
  <tr><td>Texte</td><td><code>#ededf0</code>, secondaire <code>#9a9aa2</code></td></tr>
  <tr><td>Filets et bordures</td><td><code>#2a2a2e</code>, un pixel, jamais d'ombre floue.</td></tr>
  <tr><td>Typographie</td><td>Monospace pour les libellés, une sans-serif système pour le texte courant. Pas de troisième famille.</td></tr>
</table>
<p>Le logo est repris du dépôt, publié sous licence MIT : tu peux le reproduire tel quel, y compris dans une miniature de vidéo. Aucune autorisation à demander.</p>

<h2>Captures et visuels</h2>
<p>Les visuels de l'interface — TUI, autocomplétion, overlay en split screen — sont rassemblés sur <a href="/screenshots/">Captures d'écran</a>. Ils sont reproduits en HTML et CSS à partir de l'interface réelle, donc nets à n'importe quelle taille, et libres de droits pour un article ou une vidéo.</p>
<p class="note">Merci de ne pas écrire qu'Unslop « génère des sites » ou « remplace un agent de code » : il produit le prompt, pas le code. Cette nuance évite les mauvaises surprises au premier essai.</p>

<h2>Fiche technique</h2>
<div class="table-scroll">
<table>
  <tr><th>Champ</th><th>Valeur</th></tr>
  <tr><td>Version</td><td>1.2.0 (7 décembre 2026)</td></tr>
  <tr><td>Licence</td><td>MIT</td></tr>
  <tr><td>Langage</td><td>Rust (binaire unique, sans runtime)</td></tr>
  <tr><td>Plateformes</td><td>Windows (installeur + Winget), Linux et macOS depuis les sources</td></tr>
  <tr><td>Dépôt</td><td><a href="https://github.com/Artleboss2/unslop-cli" rel="noopener noreferrer">github.com/Artleboss2/unslop-cli</a></td></tr>
  <tr><td>Prix</td><td>0 €, sans offre payante</td></tr>
</table>
</div>
`,
  },
];
