// Pages légales : licence, confidentialité, mentions, conditions, plan du site.

export default [
  {
    slug: "license",
    title: "Licence logicielle",
    group: "Légal",
    desc: "Unslop est publié sous licence MIT : usage, modification et redistribution libres, avec conservation de la notice. Résumé clair des droits et des limites.",
    lede: "MIT, en clair : tu peux utiliser, modifier et redistribuer Unslop, y compris dans un cadre commercial, à une condition et une seule.",
    body: `      <h2>Ce que la licence MIT permet</h2>
      <p>Unslop est distribué sous <a href="https://opensource.org/license/mit" rel="noopener noreferrer">licence MIT</a>. Cette licence est courte et permissive. Elle ne demande aucun accord, aucun compte, aucun paiement.</p>
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Action</th><th>Autorisée ?</th><th>Détail</th></tr>
          </thead>
          <tbody>
            <tr><td>Utiliser le logiciel, chez toi ou au travail</td><td>Oui</td><td>Aucune restriction d'usage, aucune limitation de sièges.</td></tr>
            <tr><td>Modifier le code source</td><td>Oui</td><td>Fork, patch, suppression de modules : tout est permis.</td></tr>
            <tr><td>Redistribuer une version modifiée</td><td>Oui</td><td>Tu dois conserver la notice de licence et le texte MIT.</td></tr>
            <tr><td>Vendre un produit construit avec Unslop</td><td>Oui</td><td>Les prompts et livrables produits t appartiennent.</td></tr>
            <tr><td>Vendre le logiciel lui-même</td><td>Oui</td><td>La licence n'interdit pas la revente, mais le code doit rester accompagné de sa notice.</td></tr>
            <tr><td>Utiliser le nom « Unslop » pour ton propre produit</td><td>Non</td><td>La licence ne cède aucun droit sur le nom ou le logo.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Ce qu'elle demande en échange</h2>
      <p>Une seule obligation réelle, et elle est simple : garder la notice de copyright et le texte de la licence dans toute copie du logiciel ou d'une partie importante du logiciel.</p>
      <ul class="check">
        <li>Conserve le fichier <code>LICENSE</code> dans ton fork et dans toute redistribution.</li>
        <li>Indique clairement les modifications si tu redistribues une version modifiée.</li>
        <li>Ne laisse pas croire que l'auteur d'origine garantit ta version modifiée.</li>
      </ul>

      <h2>Aucune garantie</h2>
      <p>Le logiciel est fourni « en l'état », sans garantie d'aucune sorte. L'auteur n'est pas responsable d'un dommage lié à son usage. C'est la formulation standard de la MIT, et elle s'applique ici comme ailleurs.</p>
      <p class="note">Tu cherches des empreintes de sécurité ou la provenance d'un binaire ? Va à la page <a href="/security/">Sécurité</a> : SHA256 de l'installeur, source du build et vérifications.</p>

      <h2>Le texte qui fait foi</h2>
      <p>Le résumé de cette page est écrit pour être lisible. En cas de doute ou de désaccord, seul le texte anglais de la licence fait foi : <a href="https://github.com/Artleboss2/unslop-cli/blob/main/LICENSE" rel="noopener noreferrer">LICENSE</a> dans le dépôt.</p>
      <p>Le dépôt, le code Rust, l'overlay Tauri, l'installeur Inno Setup et le site que tu lis sont publiés sous la même licence, sauf mention contraire dans un fichier.</p>

      <h2>Dépendances tierces</h2>
      <p>Le binaire embarque quelques bibliothèques Rust open source (<code>ratatui</code>, <code>crossterm</code>, <code>ureq</code>, <code>serde</code>, <code>dirs</code>, <code>arboard</code>). Chacune garde sa propre licence, toutes permissives. Elles sont listées dans <code>Cargo.lock</code> et dans la page <a href="/credits/">Remerciements</a>.</p>
      <p>L'API NVIDIA NIM a ses propres conditions d'utilisation, indépendantes de la licence d'Unslop. Une clé obtenue sur <a href="https://build.nvidia.com" rel="noopener noreferrer">build.nvidia.com</a> reste soumise au contrat de NVIDIA.</p>`,
  },

  {
    slug: "privacy",
    title: "Politique de confidentialité",
    group: "Légal",
    desc: "Ce que le site mesure (rien) et ce que le logiciel envoie (l'API NVIDIA NIM si tu configures une clé). Zéro télémétrie, zéro compte, zéro cookie.",
    lede: "Le site n'a ni mesure d'audience, ni cookie, ni formulaire caché. Le logiciel n'envoie que ce que tu lui demandes d'envoyer.",
    body: `      <h2>Résumé en trois lignes</h2>
      <ul class="check">
        <li>Ce site ne pose aucun cookie et ne mesure aucune visite.</li>
        <li>Unslop ne crée aucun compte et n'envoie aucune télémétrie.</li>
        <li>Tes prompts partent vers l'API NVIDIA NIM seulement si tu enregistres une clé, et vers GitHub seulement quand tu demandes une mise à jour.</li>
      </ul>

      <h2>Ce que le site collecte</h2>
      <p>Rien côté site. Les pages sont statiques : pas de script d'analyse, pas de pixel, pas de bouton social qui charge un traceur, pas de bannière de consentement, parce qu'il n'y a rien à consentir.</p>
      <p>Le site est hébergé par <a href="https://vercel.com" rel="noopener noreferrer">Vercel Inc.</a> Comme tout hébergeur, Vercel tient des journaux de connexion standard (adresse IP, date, page demandée, agent utilisateur) pour servir les pages et se protéger des abus. Ces journaux appartiennent à l'hébergeur et ne sont pas exploités par l'auteur du site pour du suivi individuel.</p>

      <h2>Ce que le logiciel envoie</h2>
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Destination</th><th>Quand</th><th>Ce qui part</th></tr>
          </thead>
          <tbody>
            <tr><td>API NVIDIA NIM</td><td>Seulement si une clé <code>nvapi-…</code> est enregistrée et qu'un prompt est compilé</td><td>Le texte de ta demande, les formules choisies, le modèle actif et ta clé, en en-tête HTTP.</td></tr>
            <tr><td>API GitHub Releases</td><td>Seulement quand tu tapes <code>/update</code></td><td>Une requête de liste des versions publiées, puis le téléchargement de l'installeur choisi.</td></tr>
            <tr><td>Nulle part ailleurs</td><td>—</td><td>Aucun serveur Unslop n'existe : pas de compte, pas de licence à vérifier, pas de statistique d'usage.</td></tr>
          </tbody>
        </table>
      </div>
      <p>Si tu n'enregistres pas de clé, Unslop assemble le mega-prompt localement et ne fait aucun appel réseau. Le mode hors-ligne est le comportement par défaut d'une installation neuve.</p>

      <h2>Données stockées sur ta machine</h2>
      <p>La configuration vit dans un seul fichier, chez toi :</p>
      <pre><code>Windows : %APPDATA%\\unslop\\config.json
Linux   : ~/.config/unslop/config.json
macOS   : ~/.config/unslop/config.json</code></pre>
      <p>Il contient ta clé API, le modèle choisi, le point d'entrée HTTP, des paramètres d'échantillonnage et la liste de tes connecteurs MCP. Rien d'autre. Aucune copie n'est envoyée ailleurs.</p>
      <p>Supprimer le fichier efface ces données. Désinstaller le logiciel ne le supprime pas automatiquement : tu peux le retirer à la main, c'est le seul endroit où quelque chose est écrit.</p>

      <h2>Ce que tu ne trouveras pas ici</h2>
      <ul>
        <li>Aucun formulaire de contact : les messages passent par les <a href="https://github.com/Artleboss2/unslop-cli/issues" rel="noopener noreferrer">issues GitHub</a>, qui sont publiques par nature.</li>
        <li>Aucun compte utilisateur, aucun mot de passe, aucune base de données.</li>
        <li>Aucune publicité, aucun partenaire, aucun revendeur de données.</li>
      </ul>
      <p class="note">Une issue GitHub est publique et indexable. N'y colle jamais ta clé API ni un prompt confidentiel : remplace-les par un extrait neutralisé.</p>

      <h2>Modifications de cette page</h2>
      <p>Si le site ajoute un jour une mesure d'audience ou un formulaire, cette page changera avant la mise en ligne, avec la date de révision. La version en vigueur est celle publiée ici. Voir aussi les <a href="/terms/">conditions du site</a> et les <a href="/legal/">mentions légales</a>.</p>`,
  },

  {
    slug: "legal",
    title: "Mentions légales",
    group: "Légal",
    desc: "Éditeur, hébergeur et responsabilité : les informations légales du site Unslop. Projet individuel open source, contact par les issues GitHub.",
    lede: "Unslop est un projet individuel, pas une société. Cette page dit qui édite le site, qui l'héberge et comment joindre l'auteur.",
    body: `      <h2>Éditeur du site</h2>
      <p>Le site et le logiciel Unslop sont édités par <strong>Artleboss2</strong>, développeur individuel. Il n'existe ni société, ni collectif déclaré, ni structure commerciale derrière le projet.</p>
      <ul>
        <li>Nom d'éditeur : Artleboss2</li>
        <li>Nature : personne physique, projet open source non commercial</li>
        <li>Contact : <a href="https://github.com/Artleboss2/unslop-cli/issues" rel="noopener noreferrer">issues du dépôt GitHub</a></li>
        <li>Dépôt du code : <a href="https://github.com/Artleboss2/unslop-cli" rel="noopener noreferrer">github.com/Artleboss2/unslop-cli</a></li>
      </ul>
      <p class="note">Informations à compléter si le projet devient une structure déclarée : raison sociale, adresse postale, numéro d'immatriculation, TVA intracommunautaire et adresse électronique dédiée. Aucune de ces informations n'existe aujourd'hui, et en inventer une serait pire que de l'annoncer.</p>

      <h2>Hébergeur</h2>
      <p>Le site est un ensemble de fichiers statiques hébergés par <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — <a href="https://vercel.com" rel="noopener noreferrer">vercel.com</a>. Vercel fournit la diffusion des pages et la terminaison HTTPS. Aucune donnée applicative n'est stockée côté serveur : il n'y a pas de base de données.</p>

      <h2>Propriété intellectuelle</h2>
      <p>Le code source, l'interface et la documentation sont publiés sous licence MIT. Le nom « Unslop », le logo et les visuels du site restent la propriété de l'éditeur : la licence MIT couvre le logiciel, pas l'identité visuelle.</p>
      <p>Les marques citées sur ce site (NVIDIA, GitHub, Windows, macOS, Linux, Vercel) appartiennent à leurs détenteurs respectifs. Elles sont mentionnées pour décrire la compatibilité, sans affiliation ni parrainage.</p>

      <h2>Responsabilité</h2>
      <p>Le site et le logiciel sont fournis en l'état, sans garantie. L'éditeur ne répond pas des conséquences d'un usage du logiciel, ni du contenu produit par les modèles d'IA interrogés avec ta clé. Les prompts générés sont des propositions techniques : tu restes responsable de ce que tu en fais.</p>
      <p>Les liens externes mènent vers des sites que l'éditeur ne contrôle pas.</p>

      <h2>Signalement</h2>
      <p>Un contenu inexact, un lien mort, un problème de sécurité : ouvre une <a href="https://github.com/Artleboss2/unslop-cli/issues" rel="noopener noreferrer">issue</a>. Pour un problème de sécurité sensible, décris-le sans publier d'exploit et demande un canal privé dans l'issue. Voir la page <a href="/security/">Sécurité</a>.</p>`,
  },

  {
    slug: "terms",
    title: "Conditions d'utilisation du site",
    group: "Légal",
    desc: "Règles d'accès au site et aux téléchargements Unslop : usage autorisé, absence de garantie, liens externes et propriété du contenu publié.",
    lede: "Le site est libre d'accès. Ces quelques règles disent ce que tu peux en faire et ce que l'éditeur ne promet pas.",
    body: `      <h2>Accès au site</h2>
      <p>Ce site est public et gratuit. Aucune inscription n'est nécessaire. L'éditeur peut le modifier, le suspendre ou le retirer sans préavis : c'est un projet individuel, pas un service sous contrat.</p>
      <p>L'usage normal est libre : lire les pages, télécharger l'installeur, copier les extraits de documentation dans tes propres notes ou dans un dépôt.</p>

      <h2>Téléchargements</h2>
      <ul class="check">
        <li>Les installeurs sont publiés sur les <a href="https://github.com/Artleboss2/unslop-cli/releases" rel="noopener noreferrer">releases GitHub</a>. GitHub applique ses propres conditions de service.</li>
        <li>Vérifie l'empreinte SHA256 avant de lancer un binaire : la page <a href="/security/">Sécurité</a> donne la valeur officielle de chaque version.</li>
        <li>Un mirroir ou un site tiers qui redistribue Unslop n'engage pas l'éditeur.</li>
      </ul>

      <h2>Usage interdit</h2>
      <ul>
        <li>Présenter une version modifiée comme la version officielle, ou retirer la notice de licence.</li>
        <li>Faire passer le site ou le logiciel pour un service payant, une garantie ou un support commercial.</li>
        <li>Saturer le site par un robot, un scraper agressif ou une attaque. Le site est statique et n'héberge aucune donnée à extraire.</li>
        <li>Utiliser le nom ou le logo Unslop pour un produit dérivé sans accord.</li>
      </ul>

      <h2>Contenu produit avec le logiciel</h2>
      <p>Les mega-prompts que tu compiles t'appartiennent. L'éditeur ne les voit pas, ne les stocke pas et n'a aucun droit dessus. Le code que tu produis à partir de ces prompts t'appartient aussi, sous réserve des conditions du modèle d'IA que tu interroges.</p>

      <h2>Absence de garantie</h2>
      <p>Le site et le logiciel sont fournis « en l'état ». Aucune garantie de disponibilité, d'exactitude ou d'absence d'erreur n'est donnée. Les textes du site décrivent un comportement observé à la date de publication, pas un engagement contractuel.</p>
      <p class="note">Droit applicable : à préciser dans une version définitive. L'éditeur résidant en France, le droit français s'applique par défaut, sans priver un consommateur des protections de son pays de résidence.</p>

      <h2>Modifications</h2>
      <p>Ces conditions peuvent évoluer avec le site. La version publiée ici est la seule opposable. Les changements notables sont annoncés dans les <a href="/changelog/">notes de version</a> et sur le <a href="/blog/">blog</a>.</p>`,
  },

  {
    slug: "sitemap",
    title: "Plan du site",
    group: "Légal",
    desc: "Toutes les pages du site Unslop, classées par thème : produit, cas d'usage, documentation, technique, communauté et informations légales.",
    lede: "Quarante pages, six familles. Si tu cherches quelque chose, le raccourci Ctrl+K ouvre la recherche du site.",
    body: `      <p>Le site tient en quarante pages, plus l'erreur 404. Voici la carte complète. Le bouton « Chercher » de l'entête, ou <code>Ctrl+K</code>, filtre ces mêmes pages par titre et par description.</p>

      <h2>Produit</h2>
      <ul>
        <li><a href="/">Accueil</a> — ce que fait Unslop en une page.</li>
        <li><a href="/features/">Fonctionnalités</a> — toutes les formules, tous les réglages.</li>
        <li><a href="/demo/">Démo en direct</a> — assemble un mega-prompt dans le navigateur, sans clé.</li>
        <li><a href="/screenshots/">Captures d'écran</a> — la TUI, l'overlay, les écrans clés.</li>
        <li><a href="/download/">Télécharger</a> — Windows, macOS, Linux, mobile.</li>
        <li><a href="/why-free/">Pourquoi c'est gratuit</a> — le modèle économique, ou son absence.</li>
        <li><a href="/compare/">Comparatif</a> — face aux générateurs de prompts payants.</li>
      </ul>

      <h2>Cas d'usage</h2>
      <ul>
        <li><a href="/use-cases/">Cas d'usage</a> — situations concrètes, du site vitrine au projet scolaire.</li>
        <li><a href="/students/">Étudiants et enseignants</a> — usage en cours, en TP, en mémoire.</li>
        <li><a href="/creators/">Créateurs et freelances</a> — livrer vite sans livrer générique.</li>
        <li><a href="/teams/">Équipes et associations</a> — travailler à plusieurs sans budget.</li>
      </ul>

      <h2>Documentation</h2>
      <ul>
        <li><a href="/quick-start/">Démarrage rapide</a> — de zéro à un premier mega-prompt.</li>
        <li><a href="/docs/">Documentation</a> — manuel des commandes, de la config et du comportement réseau.</li>
        <li><a href="/tutorials/">Tutoriels</a> — pas-à-pas pour des tâches précises.</li>
        <li><a href="/shortcuts/">Raccourcis et astuces</a> — les touches, et ce qu'elles changent.</li>
        <li><a href="/requirements/">Configuration requise</a> — OS, matériel, dépendances.</li>
        <li><a href="/faq/">FAQ</a> — gratuité, bugs courants, données, installation.</li>
      </ul>

      <h2>Technique et transparence</h2>
      <ul>
        <li><a href="/changelog/">Notes de version</a> — historique des releases.</li>
        <li><a href="/roadmap/">Feuille de route</a> — ce qui est prévu, ce qui est écarté.</li>
        <li><a href="/old-versions/">Versions archivées</a> — anciens installeurs, vieux systèmes.</li>
        <li><a href="/security/">Sécurité et empreintes</a> — SHA256, scans, ce qui est signé ou non.</li>
        <li><a href="/source/">Code source</a> — dépôt, architecture, pile technique.</li>
        <li><a href="/api/">API, plugins, extensions</a> — config, MCP, catalogue de formules.</li>
        <li><a href="/status/">État des services</a> — ce qui dépend d'un serveur, et ce qui n'en dépend pas.</li>
      </ul>

      <h2>Communauté</h2>
      <ul>
        <li><a href="/community/">Communauté</a> — où se parler, avec des canaux qui existent vraiment.</li>
        <li><a href="/contribute/">Contribuer</a> — coder, tester, traduire, documenter.</li>
        <li><a href="/translations/">Traductions</a> — langues disponibles et procédure.</li>
        <li><a href="/showcase/">Vitrine</a> — ce que d'autres ont construit.</li>
        <li><a href="/donate/">Soutenir le projet</a> — sans lien de paiement obligatoire.</li>
        <li><a href="/credits/">Remerciements</a> — personnes et bibliothèques citées.</li>
      </ul>

      <h2>Projet et contact</h2>
      <ul>
        <li><a href="/about/">À propos</a> — l'histoire du projet.</li>
        <li><a href="/blog/">Blog</a> — nouveautés et coulisses.</li>
        <li><a href="/contact/">Contact</a> — le canal unique et public.</li>
        <li><a href="/report/">Signaler un bug</a> — la marche à suivre.</li>
        <li><a href="/press/">Kit presse</a> — logo, captures, description courte.</li>
      </ul>

      <h2>Légal</h2>
      <ul>
        <li><a href="/license/">Licence MIT</a> — ce que tu peux faire du logiciel.</li>
        <li><a href="/privacy/">Confidentialité</a> — ce qui est collecté, ou pas.</li>
        <li><a href="/legal/">Mentions légales</a> — éditeur et hébergeur.</li>
        <li><a href="/terms/">Conditions du site</a> — règles d'accès et de téléchargement.</li>
        <li><a href="/sitemap/">Plan du site</a> — cette page.</li>
      </ul>

      <h2>Fichiers techniques</h2>
      <ul>
        <li><a href="/sitemap.xml">sitemap.xml</a> — index destiné aux moteurs de recherche.</li>
        <li><a href="/robots.txt">robots.txt</a> — autorisation de parcours.</li>
      </ul>
      <p class="note">Un lien du site mène à une page absente ? Ouvre une <a href="/report/">issue</a> : c'est corrigé au prochain passage.</p>`,
  },
];
