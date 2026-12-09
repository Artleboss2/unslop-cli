// Cas d'usage et publics.

export default [
  {
    slug: "use-cases",
    title: "Cas d'usage",
    group: "Cas d'usage",
    desc: "Sept situations concrètes où Unslop change le résultat : site vitrine, scène 3D, application de bureau, outil CLI, refonte, prototype client, migration.",
    lede: "Unslop sert quand le premier jet d'un agent de code est génériquement le même que celui de tout le monde. Voici des cas réels, avec la formule et l'effet attendu.",
    body: `
      <h2>Grille de lecture</h2>
      <p>Chaque cas tient en trois lignes : ce que tu tapes, ce que la formule ajoute, ce que tu obtiens de différent.</p>

      <h2>1. Site vitrine pour un métier de niche</h2>
      <pre><code>/web /godmode site vitrine pour un menuisier à Nantes, trois pages, formulaire de devis</code></pre>
      <p>Le bloc <code>/web</code> impose une échelle typographique, une grille irrégulière et des interdits visuels explicites. Résultat : pas de dégradé violet, pas de « Révolutionnez votre métier », mais une hiérarchie lisible et des textes spécifiques.</p>

      <h2>2. Page produit avec une scène 3D</h2>
      <pre><code>/3d_web /scroll_video page produit d'une bouteille en verre, défilement qui fait tourner l'objet</code></pre>
      <p>Le prompt décrit la pipeline entière : glTF + Draco, caméra sur spline, séquence de frames en fallback, budget de 6 Mo, 55 fps sur portable. L'agent ne peut plus répondre « voici un exemple simplifié avec un cube ».</p>

      <h2>3. Application de bureau légère</h2>
      <pre><code>/desktop_app /zero_deps lecteur de partitions PDF avec pédale USB</code></pre>
      <p><code>/desktop_app</code> interdit Electron et impose Tauri, egui/iced ou Fyne. Sur une vieille machine, c'est la différence entre une application de 4 Mo et une de 180 Mo.</p>

      <h2>4. Outil en ligne de commande</h2>
      <pre><code>/cli_tool /zero_deps outil qui renomme des photos par date EXIF, mode --dry-run</code></pre>
      <p>Entrées et sorties séparées, codes de sortie, <code>NO_COLOR</code> respecté, aucune bannière au démarrage. Le prompt impose aussi un mode de simulation, ce qu'un agent oublie presque toujours.</p>

      <h2>5. Refonte d'une interface existante</h2>
      <pre><code>/web /brutalist refonte de notre back-office : tableaux denses, formulaires longs, écran 1280 px</code></pre>
      <p>Le bloc impose des densités et des comportements (états vide, chargement, erreur, succès). Sur un back-office, c'est là que se joue l'utilité réelle.</p>

      <h2>6. Prototype client à montrer en 48 h</h2>
      <pre><code>/web /cinematic_ui /no_yapping landing pour un festival de jazz, ton sombre, sans texte creux</code></pre>
      <p><code>/no_yapping</code> retire les introductions et les conclusions de la réponse. <code>/cinematic_ui</code> apporte les transitions et la typographie cinétique. Tu récupères un livrable, pas un discours.</p>

      <h2>7. Reprise d'un projet généré il y a six mois</h2>
      <pre><code>/godmode audit et correction de ce dépôt : liste les TODO, remplace-les, garde l'API publique</code></pre>
      <p>Le bloc exige des cas limites et une vérification concrète par commande. Utile quand le code existant a été produit vite et mal.</p>

      <h2>Quand Unslop ne sert à rien</h2>
      <ul>
        <li>Une question factuelle : « quelle est la syntaxe de <code>match</code> en Rust ». Aucun besoin de cahier des charges.</li>
        <li>Un correctif d'une ligne, clairement identifié.</li>
        <li>Un projet où le client fournit déjà un cahier des charges complet : la valeur ajoutée serait nulle.</li>
      </ul>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger</a>
        <a class="btn" href="/demo/">Essayer les formules</a>
      </div>`,
  },

  {
    slug: "students",
    title: "Pour les étudiants et enseignants",
    group: "Cas d'usage",
    desc: "Utiliser Unslop dans un cadre scolaire : apprendre à écrire une spécification, comparer les prompts, travailler hors-ligne, sans compte ni données personnelles.",
    lede: "Unslop rend visible une compétence qu'on évalue mal : transformer un besoin flou en spécification exécutable. Et il fonctionne sans compte, ce qui règle la question des données personnelles.",
    body: `
      <h2>Pourquoi c'est utile en cours</h2>
      <p>Un étudiant qui colle « fais-moi un site » dans un assistant obtient un résultat correct en apparence et n'apprend rien. Avec Unslop, la note porte sur autre chose : les contraintes choisies, les interdits, les critères de vérification.</p>
      <ul class="check">
        <li><strong>Le prompt devient un livrable évaluable.</strong> Il est structuré, lisible, comparables entre étudiants.</li>
        <li><strong>Les contraintes sont explicites.</strong> « Interdits : dégradés violet/bleu, grille de trois cartes » est une décision de design, pas un hasard.</li>
        <li><strong>Le mode local fonctionne sans clé.</strong> Un poste de TD n'a pas besoin d'un compte NVIDIA.</li>
      </ul>

      <h2>Un exercice prêt à l'emploi</h2>
      <ol class="steps">
        <li><h3>Décrivez le même besoin deux fois</h3><p>Une fois en une phrase brute, une fois avec <code>/web</code>. Comparez les deux sorties d'un même agent.</p></li>
        <li><h3>Faites justifier les contraintes</h3><p>Chaque étudiant présente trois contraintes ajoutées et explique le problème qu'elles évitent.</p></li>
        <li><h3>Vérifiez par la mesure</h3><p>Les critères du prompt sont vérifiables : contraste, LCP, nombre de tailles de police, présence de TODO.</p></li>
      </ol>

      <h2>Installation sur un parc de machines</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Contexte</th><th>Méthode</th><th>Droits requis</th></tr></thead>
          <tbody>
            <tr><td>Postes Windows personnels</td><td>Installeur <code>Unslop-Setup-1.2.0.exe</code></td><td>Aucun (installation utilisateur)</td></tr>
            <tr><td>Salle de TD verrouillée</td><td><code>cargo install --path .</code> depuis les sources</td><td>Accès au compilateur Rust</td></tr>
            <tr><td>Serveur pédagogique Linux</td><td>Compilation depuis les sources, binaire unique</td><td>Aucun</td></tr>
            <tr><td>Machines sans réseau</td><td>Mode local, sans clé API</td><td>Aucun</td></tr>
          </tbody>
        </table>
      </div>
      <p class="note">L'installeur écrit dans <code>%LOCALAPPDATA%</code> et ajoute une entrée au <code>PATH</code> de l'utilisateur : il ne nécessite aucun droit administrateur, ce qui évite un passage par le service informatique.</p>

      <h2>Données personnelles et RGPD</h2>
      <p>Le logiciel n'envoie rien tant qu'aucune clé n'est configurée. Une clé est un choix explicite, et elle appartient à l'utilisateur. Si un établissement interdit l'envoi de texte à un service externe, le mode local suffit : les blocs de contraintes sont assemblés sur la machine.</p>
      <p>Détail complet : <a href="/privacy/">politique de confidentialité</a>.</p>

      <h2>Pour les enseignants</h2>
      <ul>
        <li>Le catalogue de formules (<code>shared/commands.json</code>) est un fichier lisible : vous pouvez en écrire un pour votre cours et le comparer à celui du dépôt.</li>
        <li>La licence MIT autorise la copie, la modification et la redistribution en cours, sans frais.</li>
        <li>Les prompts produits appartiennent aux étudiants : rien ne transite par un serveur Unslop.</li>
      </ul>

      <h2>Suivre les évolutions du cours</h2>
      <p>Une release par version, un <a href="/changelog/">journal détaillé</a> et une <a href="/roadmap/">feuille de route</a> publique. Les retours d'usage pédagogique sont utiles : ouvrez une issue en décrivant l'exercice et ce qui a manqué.</p>
      <div class="btn-row">
        <a class="btn primary" href="/quick-start/">Démarrage rapide</a>
        <a class="btn" href="/report/">Proposer un exercice</a>
      </div>`,
  },

  {
    slug: "creators",
    title: "Pour les créateurs et freelances",
    group: "Cas d'usage",
    desc: "Unslop pour les indépendants : livrer vite sans livrer générique, garder une direction artistique, produire des devis techniques et des prototypes clients.",
    lede: "Quand tu factures un site ou une application, le premier jet générique se voit tout de suite. Unslop sert à livrer quelque chose qui ressemble à un choix, pas à un gabarit.",
    body: `
      <h2>Le vrai coût du premier jet</h2>
      <p>Un agent de code produit un premier jet en trente secondes. Le corriger coûte deux jours. La plupart du temps, ces deux jours servent à retirer ce que personne n'a demandé : dégradé, trois cartes, témoignages inventés. Unslop déplace ce travail avant la génération.</p>

      <h2>Trois usages qui rapportent</h2>
      <div class="grid">
        <div class="card"><span class="tag">Devis</span><h3>Chiffrer une intention</h3><p>Le mega-prompt liste les livrables, les états à couvrir et les budgets. Il sert de base au devis, pas seulement au code.</p></div>
        <div class="card"><span class="tag">Prototype</span><h3>Montrer une direction</h3><p><code>/cinematic_ui</code> ou <code>/brutalist</code> imposent une direction artistique nette. Un client choisit entre deux propositions réelles.</p></div>
        <div class="card"><span class="tag">Handoff</span><h3>Passer la main proprement</h3><p>Le prompt reste un document lisible : un autre dev comprend les contraintes sans fouiller le code.</p></div>
        <div class="card"><span class="tag">Audit</span><h3>Reprendre un dépôt</h3><p><code>/godmode</code> transforme « corrige ce code » en liste de cas limites et de vérifications.</p></div>
      </div>

      <h2>Un flux de travail concret</h2>
      <ol class="steps">
        <li><h3>Cadrage client</h3><p>Note les trois phrases clés du client. Elles deviennent la fin de ton prompt, brute, sans reformulation marketing.</p></li>
        <li><h3>Formules</h3><p><code>/web</code> pour la structure, <code>/scroll_video</code> ou <code>/3d_web</code> si le projet a une dimension visuelle forte.</p></li>
        <li><h3>Compilation</h3><p><code>Entrée</code>, puis <code>Ctrl+C</code>. Le prompt est dans le presse-papier, prêt pour ton agent habituel.</p></li>
        <li><h3>Overlay</h3><p><code>Ctrl+Alt+U</code> ouvre Unslop à côté de l'éditeur ou du navigateur : tu compiles sans changer de fenêtre.</p></li>
      </ol>

      <h2>Rester dans le budget</h2>
      <ul>
        <li>Unslop ne coûte rien : pas d'abonnement, pas de siège, pas de limite de projets.</li>
        <li>La clé NVIDIA NIM est gratuite à son tarif d'entrée ; le mode local ne coûte rien du tout.</li>
        <li>Sur un portable modeste, le binaire reste léger et le terminal consomme peu : tu peux l'utiliser en clientèle.</li>
      </ul>

      <h2>Ce que tu gardes</h2>
      <p>Les prompts produits t'appartiennent. Rien n'est stocké sur un serveur Unslop : tout est local, dans le fichier de configuration et dans ton presse-papier. Tu peux travailler sur un projet sous NDA sans confier ton brief au hasard.</p>

      <h2>Passer de freelance à plusieurs</h2>
      <p>Pour un binôme ou une petite structure, le même dépôt se compile sur chaque machine et une formule maison peut être ajoutée dans <code>src/commands.rs</code> : vous partagez alors la même direction artistique, écrite une fois.</p>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger</a>
        <a class="btn" href="/teams/">Usage en équipe</a>
      </div>`,
  },

  {
    slug: "teams",
    title: "Pour les équipes et associations",
    group: "Cas d'usage",
    desc: "Déployer Unslop dans une petite équipe ou une association : formules partagées, aucun siège à payer, aucun serveur, licences MIT pour tous les postes.",
    lede: "Un outil gratuit change la question du déploiement : il ne s'agit plus de négocier des sièges, mais d'écrire une convention commune et de la partager.",
    body: `
      <h2>Aucun coût par personne</h2>
      <p>Une association qui gère son site, une petite agence de trois personnes, un collectif qui documente ses projets : le coût d'Unslop est nul, sur autant de postes que nécessaire. La licence MIT autorise l'installation sur toutes les machines de la structure, y compris des machines bénévoles.</p>

      <h2>Partager une convention, pas un compte</h2>
      <p>Ce qui se partage dans une équipe, c'est le catalogue de formules. Il vit dans un fichier texte du dépôt, versionné comme du code.</p>
      <ul class="check">
        <li>Une personne écrit la formule maison de l'équipe (<code>/asso</code>, <code>/chartegraphique</code>…).</li>
        <li>Le fichier est committé : la convention est datée, discutée, réversible.</li>
        <li>Chacun compile la même version : les livrables se ressemblent sans se copier.</li>
      </ul>
      <p class="note">La formule ajoutée n'est pas un réglage caché : c'est du texte relu en revue de code, comme une règle de style.</p>

      <h2>Déploiement</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Taille de structure</th><th>Méthode</th><th>Remarque</th></tr></thead>
          <tbody>
            <tr><td>1 à 5 postes</td><td>Installeur Windows par personne</td><td>Aucun droit admin, aucun inventaire à tenir</td></tr>
            <tr><td>Postes gérés</td><td>Distribution du même <code>Unslop-Setup-1.2.0.exe</code></td><td>Vérifier l'empreinte SHA256 avant déploiement</td></tr>
            <tr><td>Parc mixte Windows / Linux</td><td>Installeur sur Windows, compilation sur Linux</td><td>L'overlay est spécifique à Windows</td></tr>
            <tr><td>Bénévoles à distance</td><td>Lien vers /download/ et une formule partagée</td><td>Pas de gestion de licences à prévoir</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Sans serveur, sans administration</h2>
      <ul>
        <li>Pas de base de données à héberger, pas de compte à provisionner, pas de facture récurrente.</li>
        <li>La configuration est un fichier JSON par utilisateur, sauvegardable comme n'importe quel réglage local.</li>
        <li>Les connecteurs MCP se déclarent par personne : une équipe n'a pas besoin de partager ses accès.</li>
      </ul>

      <h2>Ce qui reste à décider en équipe</h2>
      <ol>
        <li><strong>Qui détient la clé NIM</strong> si vous en utilisez une : une clé par personne est plus simple à révoquer qu'une clé partagée.</li>
        <li><strong>Ce qui peut sortir de la structure</strong> : un brief client confidentiel sous NDA reste compatible avec le mode local.</li>
        <li><strong>La revue des formules</strong> : une formule maison se relit comme une règle de contribution.</li>
      </ol>

      <h2>Association, école, collectif</h2>
      <p>La licence MIT couvre l'usage associatif sans condition de revenus ni de taille. Si votre structure a besoin d'une mention dans la documentation, ouvrez une issue : les cas d'usage réels sont utiles pour la feuille de route.</p>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger</a>
        <a class="btn" href="/license/">Lire la licence</a>
      </div>`,
  },

  {
    slug: "compare",
    title: "Comparatif",
    group: "Cas d'usage",
    desc: "Unslop face à un chat IA brut, une bibliothèque de prompts, un IDE avec assistant et un outil de prompt payant : ce qui change vraiment.",
    lede: "Unslop ne remplace ni ton modèle ni ton éditeur. Il change la qualité de la demande. Voici la comparaison honnête, limites comprises.",
    body: `
      <h2>Le tableau</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th></th><th>Unslop</th><th>Chat IA brut</th><th>Bibliothèque de prompts</th><th>Outil de prompt payant</th></tr></thead>
          <tbody>
            <tr><td>Prix</td><td>0 €, MIT</td><td>Abonnement ou API</td><td>Variable</td><td>Souvent 10 à 30 € par mois</td></tr>
            <tr><td>Compte requis</td><td>Non</td><td>Oui</td><td>Souvent</td><td>Oui</td></tr>
            <tr><td>Formules structurées</td><td>13 blocs écrits et versionnés</td><td>Aucune</td><td>Textes à copier</td><td>Variables à remplir</td></tr>
            <tr><td>Autocomplétion au clavier</td><td>Oui, dans le terminal et l'overlay</td><td>Non</td><td>Non</td><td>Parfois</td></tr>
            <tr><td>Fonctionne hors-ligne</td><td>Oui, assemblage local</td><td>Non</td><td>Oui (copier-coller)</td><td>Non</td></tr>
            <tr><td>Overlay à côté de ton app</td><td>Oui, split screen Windows</td><td>Non</td><td>Non</td><td>Rarement</td></tr>
            <tr><td>Code ouvert</td><td>Oui</td><td>Non</td><td>Variable</td><td>Non</td></tr>
            <tr><td>Limite de prompts</td><td>Aucune</td><td>Selon l'offre</td><td>Aucune</td><td>Selon l'offre</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Face à un chat IA classique</h2>
      <p>Un chat répond à ce qu'on lui donne. La différence n'est pas le modèle : c'est la demande. Unslop écrit un cahier des charges avec des interdits et des critères de vérification, puis te rend ce texte. Tu le colles où tu veux, avec le modèle que tu paies déjà.</p>
      <p><strong>Limite :</strong> Unslop ne génère pas l'application. Il ne remplace pas un agent qui écrit les fichiers.</p>

      <h2>Face à une bibliothèque de prompts</h2>
      <p>Une bibliothèque propose des textes à copier et à adapter à la main. Unslop applique les mêmes idées, mais les blocs se combinent, se filtrent au clavier et se collent dans un prompt unique, ordonné. Les blocs sont aussi du code versionné : ils changent avec les releases, pas avec un article de blog.</p>

      <h2>Face à un IDE avec assistant intégré</h2>
      <p>Un IDE connaît ton fichier, pas ton intention de design. Unslop est complémentaire : il prépare la demande, l'IDE l'exécute. L'overlay existe justement pour poser Unslop à côté de l'IDE sans changer de fenêtre.</p>

      <h2>Face à un outil de prompt payant</h2>
      <p>Les outils payants vendent surtout une interface et une bibliothèque. Ici, l'interface est un terminal, la bibliothèque est un fichier JSON lisible, et il n'y a pas de compte. Le prix de cette sobriété : pas de synchronisation d'équipe, pas de tableau de bord, pas de support commercial.</p>

      <h2>Ce qu'Unslop fait moins bien</h2>
      <ul>
        <li>Pas de version web : il faut installer ou compiler.</li>
        <li>Pas de mobile.</li>
        <li>Pas de signature de code commerciale : SmartScreen peut avertir au premier lancement.</li>
        <li>Pas de traduction de l'interface : français uniquement pour l'instant.</li>
        <li>Un seul auteur : les délais de correction dépendent de son temps libre.</li>
      </ul>

      <h2>Ce qu'il fait et que les autres ne font pas</h2>
      <ul>
        <li>Compiler en local, sans réseau, avec les mêmes blocs que le mode en ligne.</li>
        <li>Vivre dans le terminal, sans fenêtre à charger.</li>
        <li>S'ancrer à côté d'une autre application sans la modifier.</li>
        <li>Rester inspectable : chaque contrainte est du texte dans le dépôt.</li>
      </ul>
      <div class="btn-row">
        <a class="btn primary" href="/download/">Télécharger et juger</a>
        <a class="btn" href="/why-free/">Pourquoi c'est gratuit</a>
      </div>`,
  },
];
