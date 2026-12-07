# Unslop

**Compilateur de prompts anti-slop, ultra-rapide et léger, écrit en Rust.**

Unslop transforme une idée vague en **mega-prompt chirurgical** — cahier des charges structuré, prêt à coller dans n'importe quel agent de code — en éliminant tout le remplissage générique (« AI slop »). Interface terminal complète, aucune dépendance lourde, aucun runtime async.

Propulsé par l'API gratuite **NVIDIA NIM** (optionnelle : un mode hors-ligne assemble le prompt localement).

```
 _   _              _              _
| | | |_ __   ___  | | ___  _ __  | |
| | | | '_ \ / __| | |/ _ \| '_ \ | |
| |_| | | | |\__ \ | | (_) | |_) ||_|
 \___/|_| |_||___/ |_|\___/| .__/ (_)
                           |_|
```

---

## Pourquoi

Les LLM produisent du code « générique » : dégradés violet/bleu, grilles de trois cartes, slogans creux, `// TODO`. Unslop résout ça en amont : il encode dans le prompt les contraintes techniques et esthétiques exactes que tu veux, sous forme de **formules slash** (`/web`, `/3d_web`, `/godmode`…), puis laisse NVIDIA NIM rédiger le cahier des charges complet.

## Installation

### Installeur Windows (recommandé)

Télécharge `Unslop-Setup-1.2.0.exe` depuis les [releases](https://github.com/Artleboss2/unslop-cli/releases), lance-le.

Une seule fenêtre noire, uniforme, à l'horizontale : « Unslop » s'écrit en ASCII lettre par lettre avec des clics de switch mécanique, puis chaque lettre passe du gris au blanc au rythme de la progression (barre en blocs ASCII, elle aussi monochrome).

`unslop.exe` est installé dans `%LOCALAPPDATA%\Programs\Unslop` et **ajouté au PATH utilisateur** : `unslop` fonctionne ensuite dans n'importe quel terminal. Aucun droit administrateur requis ; la désinstallation retire aussi l'entrée du PATH.

### Winget (Windows)

Le manifeste est prêt dans le dépôt (`winget/manifests/a/Artleboss2/Unslop/1.2.0`) :

```bash
winget install --manifest winget/manifests/a/Artleboss2/Unslop/1.2.0
```

Une fois le paquet accepté dans [microsoft/winget-pkgs](https://github.com/microsoft/winget-pkgs) :

```bash
winget install Artleboss2.Unslop
winget upgrade Artleboss2.Unslop
```

L'installeur Inno est déclaré `InstallerType: inno`, `Scope: user` (aucun droit administrateur) et expose la commande `unslop`.

### Depuis les sources

```bash
git clone https://github.com/Artleboss2/unslop-cli
cd unslop-cli
cargo build --release
# binaire : target/release/unslop.exe (Windows) / target/release/unslop
```

### Avec Cargo

```bash
cargo install --path .
```

`unslop --version` et `unslop --help` répondent sans ouvrir l'interface ; lancé sans terminal interactif, Unslop affiche son aide et sort immédiatement (scripts, CI, validation winget).

## Démarrage rapide

```bash
unslop
```

1. `/api nvapi-…` — colle ta clé NVIDIA NIM ([build.nvidia.com](https://build.nvidia.com), gratuit). Elle est sauvegardée immédiatement dans `config.json`.
2. `/model` — liste **tout** le catalogue accessible avec ta clé (`/v1/models`, 32 entrées au dernier relevé), puis `/model <nom>` pour changer et le persister.
3. Tape ton idée, ajoute des formules avec `/`, puis **Entrée**.
4. **Ctrl+C** copie le mega-prompt, **Ctrl+Q** quitte.

Exemple :

```
/web /scroll_video /3d_web /godmode  site vitrine pour un studio d'architecture à Lyon
```

Sans clé API, Unslop ne plante pas : il assemble localement un mega-prompt structuré à partir des mêmes templates et affiche un bandeau de rappel.

### Modèles NVIDIA NIM

Le catalogue NIM bouge : des modèles sont régulièrement retirés. Unslop migre automatiquement une configuration qui pointe vers un modèle retiré et affiche un avertissement. Modèles gratuits vérifiés le 2026-12-06 :

| Modèle | Usage |
| --- | --- |
| `nvidia/nemotron-3-ultra-550b-a55b` | défaut, le plus solide |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` | rapide, modèle de raisonnement |
| `minimaxai/minimax-m3.1-flash` | rapide, contexte large |
| `poolside/laguna-xs-2.1` | très rapide, orienté code |

Liste complète : `curl https://integrate.api.nvidia.com/v1/models -H "Authorization: Bearer nvapi-…"`.

### Mises à jour — `/update`

| Saisie | Effet |
| --- | --- |
| `/update` | Tableau Markdown de **toutes** les versions publiées : tag, date, installeur, état (`installée`, `disponible`, `préversion`) |
| `/update v1.0.1` | Télécharge l'installeur de **cette** version et relance l'installation — utile après plusieurs mises à jour manquées, ou pour revenir en arrière |
| `/update latest` | La version stable la plus récente |

Le téléchargement se fait dans `%TEMP%\unslop-updates\`, puis Unslop restaure le terminal, se ferme et lance l'installeur. L'installeur Inno porte le **même AppId** : il met à jour l'installation existante en place (`%LOCALAPPDATA%\Programs\Unslop` + entrée PATH), il n'installe jamais une deuxième copie.

### Connecteurs MCP — `/integration`

| Saisie | Effet |
| --- | --- |
| `/integration` | Connecteurs enregistrés + exemples publics connus (GitHub, Notion, Linear, Sentry, Stripe, Supabase, Cloudflare, Figma) |
| `/integration https://…/sse` | Valide l'URL, en déduit un nom, persiste le connecteur dans `config.json` |
| `/integration remove 1` | Retire un connecteur par numéro, nom ou URL |

Les connecteurs actifs sont injectés dans **chaque** mega-prompt (bloc `CONTRAINTE /integration`), avec obligation de prévoir un chemin de repli quand l'un d'eux est absent.

## Unslop Overlay (GUI)

`unslop.exe` reste la TUI, inchangée. À côté, l'installeur Windows pose `unslop-gui.exe` : un side chat anti-slop qui s'ouvre **en split screen** à côté de n'importe quelle app — ChatGPT, Claude, Cursor, un éditeur, un navigateur.

Aucune app tierce n'est modifiée, patchée ni injectée : l'overlay flotte au-dessus et réorganise l'écran, il ne touche pas au contenu des autres logiciels.

| Élément | Comportement |
| --- | --- |
| Raccourci global | `Ctrl+Alt+U` affiche, ramène au premier plan ou masque la fenêtre |
| Split screen | à l'affichage, la fenêtre au premier plan est réduite à gauche et Unslop s'ancre à droite sur ~34 % de la largeur (380–640 px) ; au masquage, la fenêtre déplacée retrouve sa taille et sa position |
| Compilation | `Entrée` envoie, `Maj+Entrée` passe à la ligne ; la réponse s'écrit comme dans un chat, sans encadré |
| Formules | l'autocomplétion des commandes est identique au CLI : `/` ouvre la liste, `↑↓` navigue, `Tab` (ou `Entrée` quand la liste est ouverte) complète |
| Clé NIM | relit `%APPDATA%\unslop\config.json` : une clé posée avec `/api` dans le CLI est immédiatement utilisable |
| Masquer | `Échap` ou la croix — la fenêtre se masque, elle ne se ferme pas |
| Démarrage | lancé à l'ouverture de session (`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`, valeur `UnslopOverlay`), **fenêtre masquée** tant qu'on n'appelle pas le raccourci ; retiré à la désinstallation |

Le persona (`shared/persona.md`) et le catalogue de formules (`shared/commands.json`) sont partagés avec le CLI : même saisie, même mega-prompt. `shared/commands.json` est **généré** depuis `src/commands.rs`, jamais recopié : après une modification du catalogue,

```bash
rustc --edition 2021 -O -o /tmp/dump tools/dump_commands.rs && /tmp/dump > shared/commands.json
```

Le CLI n'est pas concerné : `cargo install --path .` ne construit que `unslop.exe`, et `unslop` en terminal se comporte exactement comme avant.

## Interface

Palette strictement monochrome : noir, blanc, nuances de gris (le logo est en dégradé de gris graphite → blanc).

| Zone | Rôle |
| --- | --- |
| En-tête | Logo ASCII « Unslop » en dégradé de gris, état de la clé API (`CONNECTÉE` / `MANQUANTE`), modèle actif, raccourcis |
| Viewport | Mega-prompt **rendu en Markdown** : titres sans dièses, gras/italique/code/barré/liens stylés, listes à puces et numérotées, tables alignées, citations, blocs de code sur fond gris, défilement fluide et spinner pendant l'appel réseau |
| Popup | Autocomplétion temps réel au-dessus de la barre de saisie : `↑↓` naviguer, `Tab`/`Entrée` compléter, `Échap` fermer |
| Barre de saisie | Curseur visible, édition complète, historique de session |

### Raccourcis

| Touche | Action |
| --- | --- |
| `Entrée` | Compile le prompt (popup fermé) |
| `↑` `↓` | Naviguer dans le popup |
| `Tab` | Compléter la commande sélectionnée |
| `Échap` | Fermer le popup, ou quitter s'il est fermé |
| `Ctrl+C` / `F2` | Copier le prompt généré (toast de confirmation) |
| `Ctrl+Q` | Quitter proprement et restaurer le terminal |
| `Ctrl+P` / `Ctrl+N` | Historique des prompts |
| `Ctrl+U` | Effacer la ligne |
| `PgUp` / `PgDn` / molette | Défiler le prompt |

## Formules disponibles

### Web, motion design & 3D

| Commande | Effet |
| --- | --- |
| `/web` | Architecture web anti-slop, hiérarchie typographique, grilles asymétriques, micro-interactions physiques |
| `/scroll_video` | Scrollytelling vidéo : GSAP + ScrollTrigger, Lenis, séquences WebP/AVIF sur `<canvas>` ou MP4 scrubbé, pipeline FFmpeg |
| `/3d_web` | Scène 3D temps réel pilotée au scroll : Three.js / R3F + Drei, glTF + Draco, Blender, banques CC0 |
| `/cinematic_ui` | Shaders GLSL, View Transitions API, parallaxe, typographie cinétique découpée sans dépendance payante |
| `/brutalist` | Direction artistique néo-brutaliste : bordures franches, monospace massive, zéro ombre floue |

### Applications natives

| Commande | Effet |
| --- | --- |
| `/desktop_app` | Bureau natif léger — Electron interdit (Tauri 2, egui/iced, Fyne) |
| `/ios_app` | SwiftUI iOS 17+, `@Observable`, HIG, retours haptiques |
| `/apk_app` | Kotlin + Jetpack Compose, MVVM, Material 3, cycle de vie propre |
| `/cli_tool` | Outil terminal POSIX : stdin/stdout/stderr, codes de sortie, `NO_COLOR`, zéro blabla |

### Modificateurs & configuration

| Commande | Effet |
| --- | --- |
| `/godmode` | Architecte senior zéro compromis : code complet, cas limites exhaustifs, zéro TODO |
| `/no_yapping` | L'IA cible ne produit que le résultat, sans introduction ni conclusion |
| `/zero_deps` | APIs natives uniquement, aucune dépendance tierce |
| `/api <clé>` | Enregistre la clé NVIDIA NIM dans `config.json` |
| `/model` | Liste tout le catalogue NIM accessible avec la clé |
| `/model <nom>` | Change le modèle NIM et le persiste |
| `/update` | Liste toutes les versions publiées et leur état |
| `/update <version>` | Télécharge et installe la version choisie (`latest` accepté) |
| `/integration` | Liste les connecteurs MCP et des exemples publics |
| `/integration <url>` | Ajoute un connecteur MCP validé et le persiste |

## Configuration

`config.json` est créé automatiquement au premier lancement :

- Windows : `%APPDATA%\unslop\config.json`
- Linux / macOS : `~/.config/unslop/config.json`

```json
{
  "api_key": "nvapi-…",
  "model": "nvidia/nemotron-3-ultra-550b-a55b",
  "endpoint": "https://integrate.api.nvidia.com/v1/chat/completions",
  "temperature": 0.4,
  "max_tokens": 4096,
  "integrations": [
    { "name": "mcp.notion.com", "url": "https://mcp.notion.com/sse" }
  ]
}
```

Écriture **atomique** (fichier temporaire + `rename`) : aucune configuration partielle sur le disque, aucun `unwrap()` capable de faire tomber l'application. Un JSON corrompu est réinitialisé proprement avec un avertissement dans l'interface.

## Architecture

```
src/
├── main.rs        boucle d'événements crossterm, threads natifs, historique, presse-papier
├── ui.rs          rendu ratatui monochrome : logo en gris, viewport, popup, spinner, toasts
├── commands.rs    catalogue des formules, filtrage d'autocomplétion, assemblage anti-slop
├── nim_client.rs  client HTTP synchrone ureq, persona d'architecte, catalogue de modèles, erreurs explicites
├── update.rs      client GitHub Releases : /update, téléchargement de n'importe quelle version
└── config.rs      config.json : chargement, connecteurs MCP, migration des modèles retirés, écriture atomique
winget/            manifeste Winget prêt à soumettre (version, installer, locale)
gui/               Unslop Overlay : fenêtre flottante Tauri 2 (src/main.rs back, ui/ front)
shared/persona.md  persona anti-slop partagé par le CLI et l'overlay
shared/commands.json catalogue de formules exporté depuis src/commands.rs
tools/dump_commands.rs générateur de shared/commands.json
installer/
├── unslop.iss     installeur Inno Setup : fenêtre noire uniforme, intro ASCII + sons
├── gen_assets.py  génération des clics de switch, de l'icône et des bitmaps noirs
└── assets/        assets générés
```

## Robustesse réseau

- Paramètres d'échantillonnage optionnels : certains modèles NIM refusent `temperature`/`top_p` (« fixed at 0.95 ») ; Unslop réessaie automatiquement sans eux.
- Erreurs explicites par code HTTP : 400 (paramètre refusé), 401/403 (clé), 404 (modèle inconnu), **410 (modèle retiré)**, 429 (quota), 5xx (service).
- Réponses `content: null` (modèles de raisonnement) : le raisonnement interne n'est **jamais** affiché à la place du mega-prompt, Unslop explique le problème et propose `/model`.

## Performance

Conçue pour un Lenovo ThinkPad X250 (Core 5ᵉ génération, RAM limitée) :

- **Zéro runtime async** : pas de `tokio`, uniquement `std::thread::spawn` + `mpsc::channel`.
- Un seul thread réseau à la demande, l'UI ne gèle jamais (spinner animé à 70 ms).
- Profil release agressif : `opt-level = "z"`, `lto = true`, `codegen-units = 1`, `strip = true`, `panic = "abort"`.
- Dépendances volontairement minimalistes : `ratatui`, `crossterm`, `ureq`, `serde`, `serde_json`, `dirs`, `arboard`.

## Développement

```bash
cargo check          # compilation rapide
cargo test           # tests unitaires (commandes, config, persona, client NIM, rendu)
cargo build --release
```

### Installeur

```bash
python installer/gen_assets.py                      # clics WAV, icône, bitmaps noirs
cargo build --release                               # unslop.exe (CLI)
cargo build --release --manifest-path gui/Cargo.toml # unslop-gui.exe (overlay)
iscc installer/unslop.iss                           # → dist/Unslop-Setup-1.1.0.exe
```

### Publication d'une release

Un tag `v<MAJOR>.<MINOR>.<PATCH>` déclenche `.github/workflows/build-installer.yml` :

1. la version du tag est injectée dans `Cargo.toml` (le binaire compilé la reporte via `CURRENT_VERSION`, donc `/update` affiche la bonne version installée) et dans l'installeur Inno via `/DMyAppVersion` ;
2. `cargo build --release` sur un runner Windows ;
3. `iscc installer/unslop.iss` → `dist/Unslop-Setup-<version>.exe` ;
4. l'installeur est publié en **asset de la release** du tag ;
5. `winget-releaser` est relancé pour pousser la mise à jour de `Artleboss2.Unslop` dans `microsoft/winget-pkgs`.

```bash
git tag v1.2.0
git push origin v1.2.0
```

Convention à respecter (le workflow échoue volontairement sinon) :

- le tag doit être `v` + semver strict : `v1.2.0`, jamais `v1.2`, `1.2.0` ni `v1.2.0-beta` ;
- le nom de l'asset est imposé : `Unslop-Setup-<version>.exe`. C'est exactement le motif `installers-regex` attendu par `winget-releaser`, et le nom utilisé par `/update` pour télécharger une version ;
- le secret `WINGET_TOKEN` (PAT classic `public_repo`) doit exister : il ouvre la PR winget et relance `winget-releaser` (une release créée avec le `GITHUB_TOKEN` du workflow ne déclenche pas l'événement `release`, d'où le dispatch explicite) ;
- une release publiée à la main reste possible : il suffit d'y attacher un asset nommé de la même façon, `winget-releaser` se déclenche alors sur `release: published`.

## Licence

MIT — voir [LICENSE](LICENSE).
