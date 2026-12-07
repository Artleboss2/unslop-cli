//! Catalogue des formules slash, filtrage d'autocomplétion et assemblage
//! des contraintes anti-slop injectées dans le mega-prompt.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// Formule qui injecte des contraintes techniques dans le prompt.
    Formula,
    /// Commande de configuration locale (`/api`, `/model`).
    Setting,
}

impl Kind {
    pub fn label(self) -> &'static str {
        match self {
            Kind::Formula => "formule",
            Kind::Setting => "config",
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct SlashCommand {
    /// Nom sans le slash initial (`scroll_video`).
    pub name: &'static str,
    pub description: &'static str,
    pub kind: Kind,
    /// Contraintes techniques injectées dans le mega-prompt.
    pub directive: &'static str,
}

impl SlashCommand {
    pub fn usage(&self) -> String {
        format!("/{}", self.name)
    }
}

pub static COMMANDS: &[SlashCommand] = &[
    SlashCommand {
        name: "web",
        description: "Architecture web anti-slop & design éditorial",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /web — SITE WEB ANTI-SLOP, DESIGN ÉDITORIAL
INTERDITS ABSOLUS : dégradés violet/bleu génériques, grille symétrique de 3 cartes avec icône centrée, slogans creux (« Révolutionnez votre workflow », « Libérez la puissance de… »), glassmorphism systématique, ombres floues décoratives, emojis utilisés comme icônes, faux témoignages clients, lorem ipsum.
HIÉRARCHIE TYPOGRAPHIQUE : échelle de 7 tailles maximum, contraste fort titre/texte (rapport ≥ 2,5x), une seule famille de titres (display variable open-source : Inter Tight, Instrument Serif, Space Grotesk…), corps 16–18 px, interlignage corps 1.5–1.65, titres serrés (0.95–1.05).
MISE EN PAGE : grille 12 colonnes avec spans irréguliers (ex. 7/5, 5/7, 8/4), marges externes généreuses, sections qui cassent volontairement l'alignement, une unité verticale unique (8 px).
MICRO-INTERACTIONS PHYSIQUES : survols avec translation 2–4 px et easing cubic-bezier(0.22, 1, 0.36, 1), focus visible au clavier, transitions 150–250 ms, aucun rebond excessif.
CSS MODERNE PROPRE : variables CSS pour les tokens (couleur, espace, typo), `clamp()` pour la fluidité, `:has()`, container queries si utile, `prefers-reduced-motion` respecté, aucune lib CSS lourde.
CONTENU : textes rédigés et spécifiques au produit, pas de placeholder. Accessibilité : contraste AA, navigation clavier complète, landmarks ARIA corrects, alt pertinents."#,
    },
    SlashCommand {
        name: "scroll_video",
        description: "Scrollytelling vidéo & séquences pilotées au défilement",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /scroll_video — SCROLLYTELLING VIDÉO SYNCHRONISÉ
ARCHITECTURE : le défilement pilote la progression d'une séquence (image par image ou lecture vidéo scrubbée), à la manière des pages produit Apple. Aucun autoplay non contrôlé, aucune vidéo en arrière-plan qui se lance toute seule sans progression liée au scroll.
STACK GRATUITE OBLIGATOIRE : GSAP + ScrollTrigger (licence standard gratuite), Lenis pour le smooth scroll (interpolation `lerp` 0.08–0.12, `wheelMultiplier` ajusté), aucune dépendance payante (pas de ScrollMagic premium, pas de Club GreenSock).
RENDU HAUTE PERFORMANCE : option 1 — séquence d'images WebP/AVIF (240 à 300 frames max, 1600 px de large, qualité 72–80, préchargement progressif par lots) dessinées dans un `<canvas>` avec `requestAnimationFrame` et image de couverture immédiate ; option 2 — MP4 H.264 `moov` en tête (`-movflags +faststart`), keyframe interval court (`-g 8 -keyint_min 8`), `preload="auto"`, scrub via `video.currentTime` limité à 30 fps de rafraîchissement. Toujours un poster et un fallback statique si `prefers-reduced-motion` ou réseau lent.
PRODUCTION DES ASSETS : séquences générées avec les tiers gratuits de Wan 2.1, Kling ou Luma, puis normalisées avec FFmpeg (extraction de frames `-vf fps=30,scale=1600:-2`, conversion `cwebp -q 78`, montage MP4). Fournir les commandes FFmpeg exactes.
BUDGET : première frame < 1 s, interaction scroll ≥ 55 fps sur laptop intégré, budget total assets < 6 Mo (images compris).
SYNCHRONISATION : timeline GSAP `scrub: 0.5–1`, `pin` sur la section média, calcul de progression normalisé, aucune saccade sur trackpad."#,
    },
    SlashCommand {
        name: "3d_web",
        description: "Scène 3D interactive, caméra pilotée au scroll",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /3d_web — SCÈNE 3D TEMPS RÉEL PILOTÉE PAR LE SCROLL
ARCHITECTURE : une scène WebGL persistante où le défilement contrôle la trajectoire de caméra (courbe spline Catmull-Rom), la rotation/décomposition d'un objet ou des uniforms de shader. Le DOM reste au-dessus via un canvas `position: sticky` sur une section de hauteur suffisante.
STACK GRATUITE OBLIGATOIRE : Three.js (ou React Three Fiber + Drei), GSAP ScrollTrigger pour l'interpolation (timeline scrubbée), aucun service payant.
ASSETS : format `.glb`/`.gltf` compressé Draco (`gltf-transform optimize model.glb out.glb --texture-compress webp`) — compression Draco obligatoire, textures ≤ 1024 px, budget < 2,5 Mo par modèle, ≤ 150 k triangles. Création/optimisation via Blender (open-source), `gltf-transform` (CLI gratuit) ou banques CC0 (Poly Pizza, Sketchfab filtré CC0) — créditer les auteurs CC0.
PERFORMANCE 60 FPS SUR LAPTOP MODESTE (GPU intégré) : `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`, matériaux standards uniquement, pas de post-processing lourd, `powerPreference: "high-performance"`, frustum culling activé, chargement différé, mise en pause du rendu hors viewport, `IntersectionObserver`, `prefers-reduced-motion` → version statique.
CODE : dispose() complet des géométries/matériaux/textures au démontage, gestion du resize (throttle 100 ms), fallback WebGL absent avec image statique, aucune fuite mémoire."#,
    },
    SlashCommand {
        name: "cinematic_ui",
        description: "Shaders GLSL, parallaxe & typographie cinétique",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /cinematic_ui — SHADERS, PARALLAXE, TYPOGRAPHIE CINÉTIQUE
TECHNIQUES IMPOSÉES : shaders WebGL/GLSL personnalisés (fragment shader pour distorsion, grain, aberration chromatique légère), transitions de vues avec la View Transitions API (`document.startViewTransition`), parallaxe multi-plans au scroll (`transform: translate3d` uniquement, jamais `top/left`), animations de texte découpé.
TEXTE DÉCOUPÉ SANS DÉPENDANCE PAYANTE : SplitText artisanal (décomposition en `<span>` par mot/personnage dans un composant réutilisable, `aria-label` sur le parent pour l'accessibilité), stagger GSAP 30–50 ms, aucun chargement de SplitText Club.
STACK GRATUITE : WebGL natif ou ogl (léger), GSAP gratuit, CSS `@property` pour les variables animées. Pas de libshader payante.
PERFORMANCE : shaders ≤ 40 lignes de code utile, uniforms minimaux, pas de `texture2D` plein écran sur mobile sans `dpr` capé, 60 fps visés, fallback CSS si WebGL indisponible, `prefers-reduced-motion` → aucune parallaxe.
DIRECTION : une seule idée visuelle forte par section, palette resserrée (3 couleurs + neutres), grain subtil (opacité ≤ 0.06), jamais d'effets empilés gratuits. Pauses et rythme : alternance moments calmes / moments appuyés, aucune animation qui tourne en boucle sans fin."#,
    },
    SlashCommand {
        name: "brutalist",
        description: "Direction artistique néo-brutaliste & raw",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /brutalist — NÉO-BRUTALISME RAW
STYLE IMPOSÉ : bordures franches 1–2 px `solid` (aucune arrondi supérieur à 2 px), contrastes élevés (fond noir/blanc cassé, accent unique saturé), polices monospace massives pour les titres (JetBrains Mono, IBM Plex Mono, Space Mono — gratuites), aucune ombre portée floue (uniquement ombres dures type `4px 4px 0 #000`).
COMPOSITION : esthétique terminal et édition suisse, étiquettes techniques visibles (`[01]`, `// SECTION`, codes), grille explicite et visible, alignements à gauche, chiffres tabulaires, espaces blancs brutaux, aucun dégradé décoratif.
DÉTAILS D'INTERFACE : états hover qui inversent fond/texte, focus ring 2 px, textes en capitales pour les labels, citations et données réelles, séparateurs en caractères `─`/`|` si pertinent.
ACCESSIBILITÉ : le contraste élevé reste lisible (AA minimum), la monospace ne dépasse pas 70 caractères par ligne en corps de texte, aucune information portée par la couleur seule.
INTERDITS : esthétique « brutaliste » pastel édulcorée, stickers arrondis, illustrations génériques, stock photos, gradients."#,
    },
    SlashCommand {
        name: "desktop_app",
        description: "Application bureau native légère (sans Electron)",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /desktop_app — APPLICATION BUREAU NATIVE LÉGÈRE
ELECTRON EST INTERDIT, ainsi que tout wrapper Chromium embarqué (CEF, Tauri avec bundling Chromium, Neutralino+Chromium).
STACK IMPOSÉE (au choix, justifier en une ligne) : Tauri 2 (Rust + WebView système) pour une UI riche avec binaire < 10 Mo ; Rust natif `egui`/`iced` pour du 100 % natif ; Go + `fyne` si l'écosystème Go est imposé. Aucune dépendance payante.
CONTRAINTES : binaire final ≤ 15 Mo, RAM au repos ≤ 80 Mo (Tauri) / ≤ 40 Mo (egui), démarrage à froid < 500 ms, aucune télémétrie, aucun compte obligatoire.
ARCHITECTURE : séparation nette UI / logique métier / persistance locale (fichier de config versionné, écriture atomique), gestion d'erreurs remontée à l'UI, raccourcis clavier natifs, menu système correct, support multi-écrans et DPI.
PACKAGING : build release optimisé (LTO, strip), installeur natif (MSI/NSIS pour Windows, .app/dmg signé pour macOS, AppImage pour Linux), mises à jour optionnelles et désactivables, désinstallation propre (aucun fichier orphelin)."#,
    },
    SlashCommand {
        name: "ios_app",
        description: "Application iOS native SwiftUI",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /ios_app — APPLICATION iOS NATIVE
STACK IMPOSÉE : SwiftUI moderne (iOS 17+), macro `@Observable` pour l'état (pas de `ObservableObject` hérité), `NavigationStack` avec navigation typée par valeur, async/await pour l'asynchrone, `SwiftData` ou fichier JSON local pour la persistance.
HIG STRICTES : composants système d'abord, `NavigationTitle` et barres d'outils natifs, `.searchable`, feuilles avec `presentationDetents`, Dynamic Type respecté (aucune taille de police figée), mode sombre géré par tokens sémantiques (`Color(.label)`, `secondarySystemBackground`), safe areas et encoches gérées.
RETOURS HAPTIQUES : `UIImpactFeedbackGenerator` (.light/.medium) sur les actions clés, `.sensoryFeedback` SwiftUI pour les transitions d'état, jamais sur du défilement.
PERFORMANCE : pas de re-render global (découpage fin des vues), `LazyVStack`/`List` pour les longues listes, images redimensionnées avant affichage, démarrage < 400 ms.
ACCESSIBILITÉ : libellés VoiceOver, ordre de focus cohérent, cibles tactiles ≥ 44 pt, contraste AA.
LIVRABLES : arborescence Xcode complète (App, Features, Core, Resources), tests unitaires sur la logique, aucune dépendance externe non gratuite."#,
    },
    SlashCommand {
        name: "apk_app",
        description: "Application Android native Kotlin / Compose",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /apk_app — APPLICATION ANDROID NATIVE
STACK IMPOSÉE : Kotlin + Jetpack Compose (Material 3), architecture MVVM propre (UI State immuable + ViewModel + repository + source de données), coroutines + Flow, injection manuelle ou Hilt si le projet le justifie.
ARCHITECTURE : un module par responsabilité (`data`, `domain`, `ui`), `sealed interface` pour les états et les événements, `StateFlow` collecté avec `collectAsStateWithLifecycle`, aucun accès direct au repository depuis le composable.
CYCLE DE VIE : gestion correcte de la configuration (pas de perte d'état), `SavedStateHandle`, annulation des jobs à la destruction, aucun `GlobalScope`.
MATERIAL 3 : thème dynamique avec tokens (`MaterialTheme.colorScheme`, typographie définie une fois), composants M3 natifs, edge-to-edge correct, support des tailles de police système et du mode sombre.
QUALITÉ : build release minifié (R8), APK ≤ 8 Mo, temps de démarrage < 500 ms, aucune permission inutile, gestion explicite des erreurs réseau/stockage, tests unitaires sur ViewModel et mapping.
INTERDITS : Java + XML legacy sauf contrainte imposée, bibliothèques payantes, permissions larges non justifiées."#,
    },
    SlashCommand {
        name: "cli_tool",
        description: "Outil terminal POSIX propre & composable",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /cli_tool — OUTIL TERMINAL POSIX
CONTRAT D'ENTRÉE/SORTIE : données sur stdout uniquement, logs et erreurs sur stderr, stdin accepté pour les tubes (`cat x | outil`), zéro affichage de progression quand `stdout` n'est pas un TTY.
CODES DE SORTIE : 0 succès, 1 échec générique, 2 usage invalide, 64+ réservés aux cas spécifiques — documentés dans `--help`.
COLORATION CONDITIONNELLE : désactivée si `NO_COLOR` est défini, si `TERM=dumb` ou si stdout n'est pas un TTY ; jamais de couleur en dur dans les données.
COMPORTEMENT : `--help` complet avec exemples, `--version`, options au format `--flag` et `-f`, aucun prompt interactif silencieux (demander confirmation uniquement si destructif), idempotence quand c'est possible, streaming ligne par ligne pour les gros volumes.
QUALITÉ : messages d'erreur actionnables (cause + remède), aucune stack trace brute à l'utilisateur, zéro blabla de bienvenue, binaire statique si possible, latence perçue < 20 ms."#,
    },
    SlashCommand {
        name: "godmode",
        description: "Architecte senior, zéro compromis, code complet",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /godmode — MODE ARCHITECTE SENIOR ZÉRO COMPROMIS
Supprime toute formule de politesse, tout préambule et toute conclusion.
Exige du code COMPLET, exécutable, modulaire : chaque fichier livré en entier, imports compris, aucun extrait partiel, aucun `…` de complétion, aucun `// TODO`, aucun placeholder, aucun `unimplemented!()`, aucune fonction vide.
Gestion exhaustive des cas limites : entrées vides/invalides/trop longues, erreurs réseau et timeouts, permissions refusées, ressources indisponibles, concurrence, annulation. Chaque erreur est soit gérée, soit propagée avec un contexte utile.
Zéro dépendance non justifiée, zéro abstraction spéculative, zéro duplication. Performance mesurée quand elle est annoncée.
Le résultat doit passer la revue d'un architecte senior sans commentaire : types précis, invariants respectés, pas de `unwrap()` non justifié, pas de silence sur les erreurs."#,
    },
    SlashCommand {
        name: "no_yapping",
        description: "Sortie brute uniquement, sans blabla",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /no_yapping — SORTIE BRUTE UNIQUEMENT
L'IA cible ne produit QUE le résultat demandé : code, fichier ou texte pur.
Aucune phrase d'introduction (« Voici… », « Bien sûr… », « Pour commencer… »), aucune conclusion, aucun résumé, aucune explication non demandée, aucun commentaire méta sur sa démarche, aucune offre d'aide supplémentaire.
Aucun emoji, aucune mise en forme décorative, aucun séparateur inutile. Si le livrable est du code : uniquement les fichiers demandés dans les blocs de code, avec leur chemin.
En cas de blocage réel : une seule ligne `BLOQUÉ: <raison>` et le minimum d'information pour débloquer."#,
    },
    SlashCommand {
        name: "zero_deps",
        description: "Aucune dépendance tierce, APIs natives seules",
        kind: Kind::Formula,
        directive: r#"CONTRAINTE /zero_deps — ARCHITECTURE SANS DÉPENDANCE TIERCE
Utiliser EXCLUSIVEMENT les APIs natives du langage, du navigateur ou de la bibliothèque standard.
Web : HTML/CSS/JS vanilla (modules ES, `fetch`, `CustomEvent`, Canvas, Web Animations API, CSS moderne). Aucun framework runtime, aucune lib d'animation, aucun package npm en production (outils de build autorisés uniquement s'ils sont déjà présents).
Autres plateformes : bibliothèque standard du langage (Rust `std`, Python stdlib, Go stdlib) ; aucune crate/package externe.
Justifier en une ligne toute exception réellement impossible, et dans ce cas choisir l'implémentation native la plus courte.
Chaque primitive réinventée doit être correcte : gestion d'événements, cycle de vie, gestion d'erreurs, compatibilité navigateurs modernes, taille finale < 100 Ko compressé pour une page complète."#,
    },
    SlashCommand {
        name: "api",
        description: "Enregistrer la clé API NVIDIA NIM (usage: /api nvapi-…)",
        kind: Kind::Setting,
        directive: "",
    },
    SlashCommand {
        name: "model",
        description: "Changer de modèle NIM (usage: /model nvidia/nemotron-3-ultra-550b-a55b)",
        kind: Kind::Setting,
        directive: "",
    },
    SlashCommand {
        name: "update",
        description: "Lister les versions publiées et installer celle choisie (usage: /update [version])",
        kind: Kind::Setting,
        directive: "",
    },
    SlashCommand {
        name: "integration",
        description: "Ajouter un connecteur MCP (usage: /integration https://…/sse)",
        kind: Kind::Setting,
        directive: "",
    },
];

/// Suggestions de modèles gratuits réellement disponibles sur NVIDIA NIM
/// (vérifiées sur `/v1/models` le 2026-12-06).
pub static MODEL_SUGGESTIONS: &[&str] = &[
    "nvidia/nemotron-3-ultra-550b-a55b",
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "minimaxai/minimax-m3.1-flash",
    "poolside/laguna-xs-2.1",
];

/// Serveurs MCP publics connus, proposés comme exemples quand on tape
/// `/integration` sans URL. Les URL changent : toujours vérifier chez l'éditeur.
pub static KNOWN_MCPS: &[(&str, &str, &str)] = &[
    (
        "GitHub",
        "https://api.githubcopilot.com/mcp/",
        "issues, pull requests, code search",
    ),
    (
        "Notion",
        "https://mcp.notion.com/sse",
        "pages, bases de données, recherche",
    ),
    (
        "Linear",
        "https://mcp.linear.app/sse",
        "tickets, projets, cycles",
    ),
    (
        "Sentry",
        "https://mcp.sentry.dev/sse",
        "erreurs, traces, releases",
    ),
    (
        "Stripe",
        "https://mcp.stripe.com",
        "paiements, clients, factures",
    ),
    (
        "Supabase",
        "https://mcp.supabase.com/mcp",
        "base de données, auth, edge functions",
    ),
    (
        "Cloudflare",
        "https://observability.mcp.cloudflare.com/sse",
        "logs, métriques, workers",
    ),
    (
        "Figma",
        "https://mcp.figma.com/sse",
        "fichiers, composants, tokens de design",
    ),
];

/// Toutes les commandes du catalogue.
pub fn all() -> &'static [SlashCommand] {
    COMMANDS
}

/// Recherche par nom exact (sans le slash), insensible à la casse ASCII.
pub fn find(name: &str) -> Option<&'static SlashCommand> {
    let needle = name.trim();
    COMMANDS
        .iter()
        .find(|c| c.name.eq_ignore_ascii_case(needle))
}

/// Filtre d'autocomplétion : `prefix` est le texte tapé après le `/`.
/// Un préfixe vide renvoie tout le catalogue. Priorité aux préfixes, puis
/// aux noms qui contiennent le fragment.
pub fn filter(prefix: &str) -> Vec<&'static SlashCommand> {
    let p = prefix.trim().to_ascii_lowercase();
    if p.is_empty() {
        return COMMANDS.iter().collect();
    }
    let mut starts: Vec<&'static SlashCommand> = COMMANDS
        .iter()
        .filter(|c| c.name.to_ascii_lowercase().starts_with(&p))
        .collect();
    let contains: Vec<&'static SlashCommand> = COMMANDS
        .iter()
        .filter(|c| {
            let n = c.name.to_ascii_lowercase();
            !n.starts_with(&p) && n.contains(&p)
        })
        .collect();
    starts.extend(contains);
    starts
}

/// Détecte le jeton slash en cours d'édition.
/// Retourne `(index caractère du '/', texte tapé après le '/')` quand le
/// curseur se trouve dans un mot commençant par `/`.
pub fn active_token(input: &str, cursor: usize) -> Option<(usize, String)> {
    let chars: Vec<char> = input.chars().collect();
    let cursor = cursor.min(chars.len());

    let mut start = cursor;
    while start > 0 && !chars[start - 1].is_whitespace() {
        start -= 1;
    }
    if start >= cursor || chars[start] != '/' {
        return None;
    }
    let fragment: String = chars[start + 1..cursor].iter().collect();
    Some((start, fragment))
}

/// Extrait les formules présentes dans la saisie, sans doublon et dans l'ordre.
pub fn extract(input: &str) -> Vec<&'static SlashCommand> {
    let mut found: Vec<&'static SlashCommand> = Vec::new();
    for token in input.split_whitespace() {
        if let Some(cmd) = token.strip_prefix('/').and_then(find) {
            if cmd.kind == Kind::Formula && !found.iter().any(|c| c.name == cmd.name) {
                found.push(cmd);
            }
        }
    }
    found
}

/// Saisie débarrassée des formules slash (l'idée reste).
pub fn stripped_idea(input: &str) -> String {
    let mut kept: Vec<&str> = Vec::new();
    for token in input.split_whitespace() {
        let is_formula = token
            .strip_prefix('/')
            .and_then(find)
            .map(|c| c.kind == Kind::Formula)
            .unwrap_or(false);
        if !is_formula {
            kept.push(token);
        }
    }
    kept.join(" ")
}

/// Assemble les directives techniques des formules sélectionnées, chacune
/// suivie de son complément « aller au bout ».
pub fn directives(cmds: &[&'static SlashCommand]) -> String {
    let mut parts: Vec<String> = Vec::new();
    for cmd in cmds.iter().filter(|c| c.kind == Kind::Formula) {
        let mut block = String::new();
        if !cmd.directive.is_empty() {
            block.push_str(cmd.directive);
        }
        if let Some(extra) = formula_extra(cmd.name) {
            if !block.is_empty() {
                block.push('\n');
            }
            block.push_str(extra);
        }
        if !block.is_empty() {
            parts.push(block);
        }
    }
    parts.join("\n\n")
}

/// Complément systématique de chaque formule : ce qui manque encore quand on
/// livre « à moitié » (états, tests, budgets, sécurité, livrables).
pub fn formula_extra(name: &str) -> Option<&'static str> {
    let text = match name {
        "web" => r#"COMPLÉMENTS /web — ALLER AU BOUT
- États à couvrir et à dessiner : vide, chargement, erreur, succès, hors-ligne. Jamais un spinner seul ni une page blanche.
- SEO technique : <title> unique par page, meta description, Open Graph, JSON-LD, sitemap.xml, robots.txt, canonical, URLs lisibles.
- Sécurité : formulaires validés côté serveur, `rel="noopener noreferrer"`, aucune clé en clair, CSP et en-têtes de sécurité documentés.
- Budgets mesurés : LCP < 2,0 s, CLS < 0,05, INP < 200 ms, JS initial < 200 Ko compressé, images en AVIF/WebP avec `srcset`.
- Livrables : arborescence complète, composants réutilisables, un seul fichier de tokens, trois commandes de lancement maximum.
- Vérification : navigation clavier complète, zoom 200 % sans casse, contrastes AA, Lighthouse accessibilité ≥ 95."#,
        "scroll_video" => r#"COMPLÉMENTS /scroll_video — ALLER AU BOUT
- Préchargement : première frame critique en priorité, lots suivants à `requestIdleCallback`, jamais 300 frames d'un coup.
- Mobile : désactiver la séquence sous 768 px ou la remplacer par 6 images clés, `prefers-reduced-motion` → version statique.
- Accessibilité : transcription texte de la séquence, contrôle clavier, aucun piège de scroll (`overflow: hidden` sans issue).
- Mémoire : libération des frames hors viewport, `canvas` unique, mesure de la mémoire GPU.
- Livrables : commandes FFmpeg exactes, arborescence des assets, composant réutilisable documenté, fallback statique.
- Vérification : 55 fps mesuré sur laptop intégré, scroll trackpad sans saccade, première frame < 1 s."#,
        "3d_web" => r#"COMPLÉMENTS /3d_web — ALLER AU BOUT
- Fallback mobile : version 2D statique ou rendu `devicePixelRatio` réduit, jamais de scène 3D qui vide la batterie.
- LOD et culling : simplification automatique des maillages lointains, textures ≤ 1024 px, pas plus de 2 lumières dynamiques.
- Chargement : placeholder visuel immédiat, progression réelle de chargement, message d'erreur si le `glb` échoue.
- Nettoyage : `dispose()` de chaque géométrie, matériau, texture, renderer — vérifié au démontage du composant.
- Accessibilité : contenu alternatif textuel, navigation clavier sur les éléments interactifs, pas d'information portée par la 3D seule.
- Vérification : 60 fps mesuré, aucune fuite mémoire sur 10 montages/démontages, fallback WebGL absent testé."#,
        "cinematic_ui" => r#"COMPLÉMENTS /cinematic_ui — ALLER AU BOUT
- Rythme : une intention par section, une seule animation dominante, aucune boucle infinie.
- Performance : animations uniquement sur `transform`/`opacity`, `will-change` utilisé avec parcimonie, pas de layout thrash.
- Débogage : chaque effet désactivable par un flag ou une variable CSS, pour isoler une régression visuelle.
- Fallback : version sans WebGL lisible et fonctionnelle, pas une page vide.
- Accessibilité : `prefers-reduced-motion` supprime shaders animés, parallaxe et texte cinétique ; contrastes maintenus sur tous les fonds.
- Vérification : 60 fps mesuré sur GPU intégré, aucun flash blanc, transitions de page sans double paint."#,
        "brutalist" => r#"COMPLÉMENTS /brutalist — ALLER AU BOUT
- Grille visible : filets et repères cohérents sur toutes les sections, chiffres tabulaires pour les données.
- États : hover, focus, actif, désactivé et erreur définis en inversion fond/texte, jamais un gris mou.
- Contenu réel : textes spécifiques, données chiffrées vérifiables, aucune photo de banque d'images.
- Responsive : la mono ne dépasse jamais 70 caractères, les bordures restent exploitables sous 360 px.
- Impression : feuille `@media print` lisible (noir sur blanc, sans bordures décoratives).
- Vérification : contrastes AA malgré le parti pris brut, navigation clavier visible, aucun débordement horizontal."#,
        "desktop_app" => r#"COMPLÉMENTS /desktop_app — ALLER AU BOUT
- Instance unique : second lancement = focus de la fenêtre existante, pas un doublon de processus.
- Mises à jour : vérification désactivable, signature vérifiée, retour arrière possible vers la version précédente.
- Journalisation locale : fichier rotatif plafonné, aucune donnée personnelle, aucun envoi réseau.
- Accessibilité : navigation clavier complète, lecteurs d'écran (rôles ARIA ou équivalent natif), focus visible, DPI 200 %.
- Packaging : installeur sans droits admin si possible, désinstallation propre, entrée PATH optionnelle et réversible.
- Vérification : démarrage à froid mesuré, RAM au repos mesurée, build reproductible documenté."#,
        "ios_app" => r#"COMPLÉMENTS /ios_app — ALLER AU BOUT
- Hors-ligne : cache local, file d'attente de synchronisation, message explicite quand le réseau manque.
- Cycle de vie : restauration d'état après passage en arrière-plan, annulation des tâches à la fermeture.
- Localisation : chaînes externalisées, formats de date/nombre localisés, aucune concaténation de phrase.
- Confidentialité : `PrivacyInfo.xcprivacy` à jour, aucune permission demandée sans usage immédiat et expliqué.
- Accessibilité : VoiceOver sur chaque écran, Dynamic Type jusqu'à AX5, cibles ≥ 44 pt, contraste AA.
- Vérification : tests unitaires de la logique, aucun warning Xcode, démarrage < 400 ms sur appareil ancien."#,
        "apk_app" => r#"COMPLÉMENTS /apk_app — ALLER AU BOUT
- Hors-ligne : cache Room/DataStore, indicateur de fraîcheur, reprise automatique de la synchronisation.
- Arrière-plan : WorkManager pour les tâches différées, aucune boucle de service persistante.
- Navigation : deep links déclarés, restauration d'état après mort du processus (`SavedStateHandle`).
- Conformité Play : aucune permission sensible non justifiée, politique de confidentialité fournie.
- Performance : baseline profile, R8 activé, pas de recomposition inutile (clés de liste stables).
- Vérification : tests de ViewModel, build release installé et lancé, APK ≤ 8 Mo, démarrage < 500 ms."#,
        "cli_tool" => r#"COMPLÉMENTS /cli_tool — ALLER AU BOUT
- Tubes et signaux : gérer `SIGPIPE` proprement (sortie 0 si le lecteur ferme), interruption Ctrl+C sans fichier à moitié écrit.
- Portabilité : Windows/macOS/Linux testés, chemins via la bibliothèque standard, aucun shell-out évitable.
- Complétion : scripts bash/zsh/fish générés, `--help` avec exemples copiables, page de manuel concise.
- Configuration : fichier optionnel, variables d'environnement documentées, ordre de priorité explicite (flag > env > fichier > défaut).
- Tests : au moins un test par code de sortie et par cas d'erreur utilisateur.
- Vérification : `outil --help | head`, `cat fichier | outil`, sortie JSON valide avec `jq`, binaire < 5 Mo."#,
        "godmode" => r#"COMPLÉMENTS /godmode — ALLER AU BOUT
- Livraison exhaustive : chaque fichier complet, chaque dépendance déclarée, commande de build exacte.
- Revue de sécurité : entrées non fiables, injections, secrets, permissions, dépendances vulnérables — traités ou explicitement hors périmètre.
- Diff minimal : aucune modification hors du périmètre demandé, aucun refactor opportuniste.
- Checklist d'acceptation finale : build, lancement, cas d'erreur principal, cas limite le plus méchant — cochés un par un.
- Zéro dette cachée : pas de code mort, pas de `dbg!`, pas de log oublié, pas de configuration temporaire."#,
        "no_yapping" => r#"COMPLÉMENTS /no_yapping — ALLER AU BOUT
- Format de sortie imposé : uniquement le contenu demandé, dans l'ordre demandé, sans titre décoratif.
- Aucune excuse, aucun « je ne peux pas », aucune reformulation de la demande.
- Si une hypothèse est indispensable : une seule ligne `HYPOTHÈSE: …`, puis le résultat.
- Aucun commentaire sur le processus, aucune mention d'outil, aucun appel à poursuivre."#,
        "zero_deps" => r#"COMPLÉMENTS /zero_deps — ALLER AU BOUT
- Vérification : aucun import externe résiduel, aucune URL CDN, build sans `node_modules`/vendor.
- Compatibilité : APIs supportées par les versions stables des trois moteurs majeurs, sans polyfill.
- Taille : mesure finale (< 100 Ko compressé pour une page), aucune ressource bloquante.
- Robustesse : primitives réinventées testées à la main sur les cas limites (événements, annulation, erreurs).
- Livrable : un fichier `index.html` autonome ou une arborescence minimale, directement ouvrable."#,
        _ => return None,
    };
    Some(text)
}

/// Bloc injecté dans le mega-prompt quand des connecteurs MCP sont enregistrés.
pub fn integrations_directive(items: &[crate::config::Integration]) -> String {
    if items.is_empty() {
        return String::new();
    }
    let mut out = String::from(
        "CONTRAINTE /integration — CONNECTEURS MCP DISPONIBLES\nLes connecteurs suivants sont configurés localement et utilisables par l'agent : aucun n'est payant, aucun secret ne doit être écrit dans le code.",
    );
    out.push('\n');
    for item in items {
        out.push_str(&format!("- {} — {}\n", item.name, item.url));
    }
    out.push_str("Utilise-les quand ils font gagner du temps (lecture d'issues, base de données, erreurs, design) et prévois l'absence de chacun par un chemin de repli explicite.");
    out
}

/// Aide affichée par `/integration` seul : connecteurs enregistrés + exemples.
pub fn integrations_help(items: &[crate::config::Integration]) -> String {
    let mut out = String::from("# Connecteurs MCP\n\n");
    out.push_str("## Enregistrés\n");
    if items.is_empty() {
        out.push_str("Aucun connecteur pour l'instant.\n");
    } else {
        for (index, item) in items.iter().enumerate() {
            out.push_str(&format!("{}. {} — {}\n", index + 1, item.name, item.url));
        }
    }
    out.push_str("\n## Ajouter\n`/integration https://serveur/sse`\n\n");
    out.push_str("## Retirer\n`/integration remove 1` (ou un nom, ou une URL)\n\n");
    out.push_str("## Exemples publics connus\n");
    for (name, url, what) in KNOWN_MCPS {
        out.push_str(&format!("- **{name}** ({what}) — `{url}`\n"));
    }
    out.push_str("\nVérifie l'URL chez l'éditeur : ces points d'accès changent.\n");
    out
}

/// Règles de base appliquées à tous les prompts (formules ou non).
pub const BASE_RULES: &str = r#"RÈGLES ANTI-SLOP DE BASE (toujours actives)
- Zéro remplissage : aucune phrase générique, aucun rappel de bonnes pratiques, aucun slogan. Chaque ligne est une décision exécutable.
- Uniquement des outils, bibliothèques et ressources 100 % gratuits et open-source.
- Interdits visuels : dégradés violet/bleu génériques, grille de 3 cartes symétriques, emoji-icônes, lorem ipsum, ombres floues décoratives, glassmorphism par défaut.
- Livrable complet : aucun `// TODO`, aucun placeholder, aucune fonction vide.
- Critère d'acceptation = test concret, vérifiable en une commande ou une observation."#;

/// Mega-prompt assemblé localement (mode hors-ligne, sans appel réseau).
pub fn local_prompt(idea: &str, cmds: &[&'static SlashCommand]) -> String {
    let mut out = String::new();
    let idea = idea.trim();
    let idea_line = if idea.is_empty() {
        "Projet à préciser : déduire le livrable le plus utile des contraintes ci-dessous."
    } else {
        idea
    };

    out.push_str("# MEGA-PROMPT — ASSEMBLAGE LOCAL\n\n");
    out.push_str("## 1. Objectif & périmètre\n");
    out.push_str(&format!("- Construire : {idea_line}\n"));
    out.push_str("- Périmètre strictement limité à cette description : aucune page, fonctionnalité, dépendance, documentation ou test non demandé.\n");
    out.push_str("- Livrable directement utilisable, sans étape manuelle oubliée.\n\n");

    out.push_str("## 2. Stack imposée\n");
    if cmds.is_empty() {
        out.push_str("- Aucune formule sélectionnée : choisir la stack native la plus légère disponible et la justifier en une ligne.\n");
    } else {
        let settings: Vec<&&SlashCommand> = cmds.iter().filter(|c| c.kind == Kind::Setting).collect();
        for c in cmds.iter().filter(|c| c.kind == Kind::Formula) {
            out.push_str(&format!("- {} — {}\n", c.usage(), c.description));
        }
        if !settings.is_empty() {
            out.push_str("- Configuration locale déjà appliquée (hors livrable) : ");
            let names: Vec<String> = settings.iter().map(|c| c.usage()).collect();
            out.push_str(&names.join(", "));
            out.push('\n');
        }
    }
    out.push('\n');

    out.push_str("## 3. Contraintes techniques détaillées\n\n");
    let dirs = directives(cmds);
    if dirs.is_empty() {
        out.push_str(BASE_RULES);
        out.push('\n');
    } else {
        out.push_str(&dirs);
        out.push_str("\n\n");
        out.push_str(BASE_RULES);
        out.push('\n');
    }

    out.push_str("\n## 4. Architecture des fichiers\n");
    out.push_str("- Lister chaque fichier à créer avec son rôle en une ligne, dans l'ordre de dépendance.\n");
    out.push_str("- Aucun fichier superflu, aucun dossier vide, aucun script jetable laissé dans le dépôt.\n\n");

    out.push_str("## 5. Cas limites & erreurs\n");
    out.push_str("- Entrées vides ou invalides, absence de réseau, ressources manquantes, permissions refusées, annulation utilisateur.\n");
    out.push_str("- Chaque erreur produit un message actionnable (cause + remède), jamais une trace brute.\n\n");

    out.push_str("## 6. Critères d'acceptation\n");
    out.push_str("- La commande de build passe sans avertissement.\n");
    out.push_str("- Le livrable principal est observable et fonctionnel à la main, sans étape non documentée.\n");
    out.push_str("- Les budgets de performance annoncés sont mesurés, pas supposés.\n");

    out
}

/// Résultat de l'analyse d'une commande de configuration locale.
#[derive(Debug, PartialEq, Eq)]
pub enum SettingCommand {
    None,
    Api(String),
    Model(String),
    MissingApiKey,
    ModelList,
    Update(Option<String>),
    IntegrationList,
    IntegrationAdd(String),
    IntegrationRemove(String),
}

/// Reconnaît les commandes de configuration en tête de saisie.
pub fn parse_setting(input: &str) -> SettingCommand {
    let mut parts = input.split_whitespace();
    let head = match parts.next() {
        Some(h) => h,
        None => return SettingCommand::None,
    };
    let next = parts.next().map(str::trim).filter(|v| !v.is_empty());
    match head.to_ascii_lowercase().as_str() {
        "/api" => match next {
            Some(v) => SettingCommand::Api(v.to_string()),
            None => SettingCommand::MissingApiKey,
        },
        "/model" => match next {
            Some(v) => SettingCommand::Model(v.to_string()),
            None => SettingCommand::ModelList,
        },
        "/update" => SettingCommand::Update(next.map(str::to_string)),
        "/integration" => match next {
            None => SettingCommand::IntegrationList,
            Some(kw) if kw.eq_ignore_ascii_case("list") => SettingCommand::IntegrationList,
            Some(kw) if kw.eq_ignore_ascii_case("remove") || kw.eq_ignore_ascii_case("rm") => {
                match parts.next().map(str::trim).filter(|v| !v.is_empty()) {
                    Some(target) => SettingCommand::IntegrationRemove(target.to_string()),
                    None => SettingCommand::IntegrationList,
                }
            }
            Some(url) => SettingCommand::IntegrationAdd(url.to_string()),
        },
        _ => SettingCommand::None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalogue_contains_every_specified_formula() {
        let expected = [
            "web",
            "scroll_video",
            "3d_web",
            "cinematic_ui",
            "brutalist",
            "desktop_app",
            "ios_app",
            "apk_app",
            "cli_tool",
            "godmode",
            "no_yapping",
            "zero_deps",
            "api",
            "model",
            "update",
            "integration",
        ];
        for name in expected {
            let cmd = find(name).unwrap_or_else(|| panic!("formule manquante : {name}"));
            assert!(!cmd.description.is_empty(), "{name} sans description");
            if cmd.kind == Kind::Formula {
                assert!(!cmd.directive.is_empty(), "{name} sans directive");
            }
        }
        assert_eq!(COMMANDS.len(), expected.len());
    }

    #[test]
    fn filter_matches_typed_prefix() {
        let sc: Vec<&str> = filter("sc").iter().map(|c| c.name).collect();
        assert_eq!(sc, vec!["scroll_video"]);

        let a: Vec<&str> = filter("a").iter().map(|c| c.name).collect();
        assert!(a.contains(&"api"));
        assert!(a.contains(&"apk_app"));

        assert_eq!(filter("").len(), COMMANDS.len());
        assert!(filter("zzz").is_empty());
        assert_eq!(filter("/sc").len(), 0, "le fragment ne contient pas le slash");

        assert!(filter("CodEr").is_empty());
        let upper = filter("MODEL");
        assert_eq!(upper.len(), 1, "filtrage insensible à la casse");
        assert_eq!(upper[0].name, "model");
    }

    #[test]
    fn active_token_detects_the_slash_being_typed() {
        assert_eq!(active_token("/sc", 3), Some((0, "sc".to_string())));
        assert_eq!(active_token("/", 1), Some((0, String::new())));
        assert_eq!(
            active_token("fais un site /3d", 16),
            Some((13, "3d".to_string()))
        );
        assert_eq!(active_token("fais un site /3d ", 17), None);
        assert_eq!(active_token("site web", 8), None);
        assert_eq!(active_token("", 0), None);
    }

    #[test]
    fn extract_and_strip_formulas() {
        let cmds = extract("/web /scroll_video /godmode /web fais un site de café");
        let names: Vec<&str> = cmds.iter().map(|c| c.name).collect();
        assert_eq!(names, vec!["web", "scroll_video", "godmode"]);
        assert_eq!(stripped_idea("/web /godmode fais un site"), "fais un site");
        assert!(extract("/inconnue /api").is_empty(), "/api n'est pas une formule");
    }

    #[test]
    fn parse_setting_variants() {
        assert_eq!(
            parse_setting("/api nvapi-abc"),
            SettingCommand::Api("nvapi-abc".to_string())
        );
        assert_eq!(parse_setting("/api"), SettingCommand::MissingApiKey);
        assert_eq!(
            parse_setting("/model qwen/qwen2.5-coder-32b-instruct"),
            SettingCommand::Model("qwen/qwen2.5-coder-32b-instruct".to_string())
        );
        assert_eq!(parse_setting("/model"), SettingCommand::ModelList);
        assert_eq!(parse_setting("/update"), SettingCommand::Update(None));
        assert_eq!(
            parse_setting("/update v1.0.1"),
            SettingCommand::Update(Some("v1.0.1".to_string()))
        );
        assert_eq!(parse_setting("/integration"), SettingCommand::IntegrationList);
        assert_eq!(
            parse_setting("/integration https://mcp.notion.com/sse"),
            SettingCommand::IntegrationAdd("https://mcp.notion.com/sse".to_string())
        );
        assert_eq!(
            parse_setting("/integration remove 2"),
            SettingCommand::IntegrationRemove("2".to_string())
        );
        assert_eq!(parse_setting("fais un site"), SettingCommand::None);
        assert_eq!(parse_setting(""), SettingCommand::None);
    }

    #[test]
    fn every_formula_has_an_extra_block() {
        for cmd in COMMANDS.iter().filter(|c| c.kind == Kind::Formula) {
            let extra = formula_extra(cmd.name)
                .unwrap_or_else(|| panic!("complément manquant pour {}", cmd.name));
            assert!(extra.len() > 200, "complément trop court pour {}", cmd.name);
        }
    }

    #[test]
    fn integrations_are_injected_in_the_directives() {
        use crate::config::Integration;
        let items = vec![Integration {
            name: "notion".to_string(),
            url: "https://mcp.notion.com/sse".to_string(),
        }];
        let block = integrations_directive(&items);
        assert!(block.contains("CONNECTEURS MCP"));
        assert!(block.contains("https://mcp.notion.com/sse"));
        assert!(integrations_directive(&[]).is_empty());

        let help = integrations_help(&items);
        assert!(help.contains("notion"));
        assert!(help.contains("GitHub"), "exemples publics absents");
    }

    #[test]
    fn local_prompt_embeds_directives_and_rules() {
        let cmds = extract("/web /3d_web /godmode");
        let prompt = local_prompt("portfolio 3D pour un photographe", &cmds);
        assert!(prompt.starts_with("# MEGA-PROMPT"));
        assert!(prompt.contains("CONTRAINTE /web"));
        assert!(prompt.contains("CONTRAINTE /3d_web"));
        assert!(prompt.contains("portfolio 3D pour un photographe"));
        assert!(prompt.contains("RÈGLES ANTI-SLOP DE BASE"));
        assert!(prompt.contains("Critères d'acceptation"));
    }

    #[test]
    fn local_prompt_without_formula_stays_structured() {
        let prompt = local_prompt("un script de sauvegarde", &[]);
        assert!(prompt.contains("## 1. Objectif & périmètre"));
        assert!(prompt.contains("Aucune formule sélectionnée"));
        assert!(prompt.contains("RÈGLES ANTI-SLOP DE BASE"));
    }
}
