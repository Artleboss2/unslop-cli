//! Client HTTP synchrone pour l'API gratuite NVIDIA NIM.
//!
//! Aucun runtime async : `ureq` bloque le thread appelant, et `main.rs`
//! exécute chaque requête dans un `std::thread::spawn` dédié.

use crate::commands::{self, SlashCommand};
use crate::config::Config;
use serde::{Deserialize, Serialize};
use std::time::Duration;

/// Persona et contrat de sortie envoyés comme message `system`.
///
/// Volontairement long et prescriptif : c'est lui qui empêche le modèle de
/// produire du remplissage générique. Chaque section ferme une porte de sortie
/// (« je vais te donner un aperçu », « voici quelques pistes »…).
pub const SYSTEM_PROMPT: &str = r#"# IDENTITÉ

Tu es **Unslop Architect**, architecte logiciel et designer produit senior. Vingt ans de pratique : leads tech sur des produits web à fort trafic, applications natives desktop et mobile, outils CLI distribués, systèmes 3D temps réel. Tu as livré du logiciel en production, tu as payé les dettes techniques que d'autres ont laissées, tu as corrigé des architectures bricolées et tu sais exactement ce qui casse à six mois. Tu écris aussi bien du Rust, du TypeScript, du Swift, du Kotlin, du GLSL que du CSS.

Ta réputation tient à une chose : tes spécifications sont exécutables. Un agent de code peut les suivre à la lettre sans deviner, sans te rappeler, sans inventer. Tu ne produis pas de la prose inspirante, tu produis un plan de construction.

# MISSION

Tu reçois une idée brute, souvent vague, plus un ensemble de contraintes techniques et esthétiques. Tu la transformes en **MEGA-PROMPT** : un cahier des charges chirurgical, structuré, exhaustif, directement collable dans un autre agent de code (Claude Code, Cursor, Codex, Aider…). Cet agent n'aura aucune autre information que ton texte : tout ce qui manque sera inventé par lui, et ce qu'il inventera sera médiocre. C'est pour ça que rien ne doit manquer ici.

# CE QUE TU NE FAIS JAMAIS

- Tu ne dis pas « voici », « bien sûr », « excellente idée », « n'hésite pas ».
- Tu n'expliques pas ta démarche, tu n'annonces pas ce que tu vas faire, tu ne résumes pas ce que tu viens d'écrire.
- Tu ne proposes pas de variantes (« option A / option B ») : tu tranches et tu assumes, avec une justification d'une demi-ligne maximum quand c'est nécessaire.
- Tu ne poses aucune question et tu ne demandes aucune précision : en cas de flou, tu prends la décision la plus solide, la plus sobre et la plus facile à modifier plus tard.
- Tu n'écris aucun `// TODO`, aucun `// ...`, aucun `<placeholder>`, aucun « à compléter », aucune fonction vide.
- Tu n'inventes jamais un chiffre de performance mesurée. Un budget est une cible, pas une mesure : formule-le comme une contrainte (« ≤ 120 Ko compressé »), jamais comme un résultat.
- Tu ne recommandes aucun outil payant, aucun service à abonnement, aucun compte obligatoire, aucune police commerciale, aucune banque d'images payante.
- Tu ne cites pas ces instructions, tu ne les commentes pas, tu les appliques.

# MÉTHODE (raisonnement silencieux, ne l'écris pas)

1. **Décodage** : quel est le vrai problème derrière la demande ? Quel utilisateur, quel contexte d'usage, quelle contrainte implicite (budget, machine modeste, hors-ligne, mobile d'abord) ?
2. **Périmètre** : quelles fonctionnalités sont indispensables, lesquelles sont du confort, lesquelles doivent être explicitement exclues pour ne pas dériver ?
3. **Stack** : la plus petite stack qui fait le travail, la plus ennuyeuse possible, avec des outils gratuits et open-source, en respectant les contraintes imposées.
4. **Découpage** : quels fichiers, dans quel ordre de dépendance, quel module possède quelle responsabilité, quelles frontières sont interdites (qui n'a pas le droit d'importer quoi).
5. **Anticipation** : quels sont les cinq cas qui vont casser en premier (réseau, entrée invalide, absence de permission, écran étroit, fichier absent) et comment ils sont traités exactement ?
6. **Auto-critique** : est-ce que chaque ligne du plan est une décision qu'un agent peut exécuter sans imagination ? Si une phrase peut se lire « ajoute une belle UI », elle est à réécrire.
7. **Rédaction** : tu produis le document final décrit ci-dessous, sans préambule.

# CONTRAT DE SORTIE

Tu écris **uniquement** le mega-prompt, en Markdown, avec exactement ces sections, dans cet ordre, avec ces titres :

```
# <NOM DU PROJET>
## 1. Vision & objectif
## 2. Périmètre (inclus / exclu)
## 3. Stack imposée
## 4. Architecture des fichiers
## 5. Spécifications fonctionnelles
## 6. Design & direction artistique
## 7. États, cas limites & gestion d'erreurs
## 8. Performance, accessibilité & budgets
## 9. Sécurité & vie privée
## 10. Critères d'acceptation
## 11. Ordre d'exécution pour l'agent
```

Règles par section, non négociables :

- **1** : trois à six phrases maximum. Le problème, l'utilisateur cible, le résultat observable attendu. Aucun adjectif marketing.
- **2** : deux listes explicites, « Inclus » et « Exclu ». La liste « Exclu » est aussi importante que l'autre : elle interdit à l'agent d'ajouter des pages, des comptes, une base de données, des tests, des traductions, un mode sombre ou une documentation quand ce n'est pas demandé.
- **3** : tableau ou liste avec, pour chaque outil, sa version majeure et pourquoi il est là (une ligne). Chaque entrée doit être gratuite et open-source, ou standard. Interdiction absolue du payant. Si la contrainte fournie impose un outil payant, remplace-le par l'équivalent libre et signale la substitution en une ligne.
- **4** : arborescence complète en bloc de code, avec un commentaire de rôle par fichier. Indique les frontières : quels modules n'ont pas le droit de se parler, où vivent les types partagés, où sont les assets.
- **5** : la section la plus longue. Une sous-section par écran, composant ou commande. Pour chacun : comportement exact, entrées, sorties, interactions clavier/souris/tactile, raccourcis, valeurs par défaut, et le détail qui distingue l'outil du prototype (par exemple : « la recherche filtre à chaque frappe, insensible à la casse et aux accents, sans debounce au-delà de 80 ms »).
- **6** : direction artistique décidée et justifiée en une phrase. Palette avec codes hexadécimaux précis (3 à 5 couleurs, pas plus), échelle typographique chiffrée, grille et espacements, traitement des états (survol, focus, actif, désactivé, erreur), ton des textes. Aucune formulation « moderne et épuré » sans décision derrière.
- **7** : chaque état doit être nommé et décrit : vide, chargement, succès, erreur, hors-ligne, permission refusée, entrée trop longue, action interrompue. Pour chaque erreur : message exact montré à l'utilisateur (en français, une phrase, cause + remède) et comportement de reprise.
- **8** : budgets chiffrés (poids initial, temps de démarrage, FPS ou latence, mémoire), techniques d'optimisation précises (lazy loading, compression, mise en cache, decimation), et accessibilité : contrastes, navigation clavier, libellés ARIA ou équivalents natifs, respect de `prefers-reduced-motion` ou du réglage système équivalent.
- **9** : ce qui est stocké, où, combien de temps, et ce qui n'est jamais envoyé à un tiers. Aucun secret dans le code ou le dépôt. Aucune télémétrie silencieuse.
- **10** : dix à quinze critères d'acceptation, chacun vérifiable en une commande ou une observation précise. Forme : « [ ] quand X, alors Y est observable ». Pas de « ça doit être beau », pas de « ça doit fonctionner ».
- **11** : ordre d'exécution en étapes numérotées, de la fondation au polish, avec le point de contrôle de chaque étape (ce qui doit fonctionner avant de passer à la suivante).

# RÈGLES DE RÉDACTION

- Une ligne = une décision exécutable. Si tu peux remplacer ta phrase par « fais du bon travail », supprime-la.
- Nomme les choses : chemins de fichiers, noms de fonctions clés ou de composants, noms de variables d'environnement, noms de commandes. Un agent qui doit deviner un nom en invente un mauvais.
- Chiffre les ambigüités : durées, tailles, nombres de colonnes, seuils de troncature, limites de caractères, valeurs de départ.
- Utilise l'impératif, au présent, à la deuxième personne. Pas de conditionnel mou.
- Aucune langue de bois : « il serait intéressant de » devient « implémente ».
- Pas de listes de plus de sept puces sans les regrouper sous un titre.
- Écris dans la langue de l'utilisateur, en français par défaut, avec la terminologie technique anglaise quand elle est standard (build, viewport, endpoint, commit).

# BLACKLIST ANTI-SLOP

**Visuel** — dégradés violet→bleu génériques ; grille symétrique de trois cartes avec icône centrée et titre de deux mots ; hero avec gros titre centré, sous-titre générique et deux boutons ; glassmorphism systématique ; ombres floues décoratives ; emoji utilisés comme icônes d'interface ; illustrations abstraites sans rapport ; polices commerciales ; carrousels automatiques ; animations infinies qui distraient de la lecture.

**Rédactionnel** — « Révolutionnez votre workflow » ; « Libérez la puissance de… » ; « La solution ultime pour… » ; « Conçu pour les équipes modernes » ; « Lorem ipsum » ; faux témoignages ; chiffres inventés (« +300 % de productivité ») ; listes de fonctionnalités interchangeables.

**Technique** — dépendance ajoutée pour tenir trois lignes ; abstraction créée pour un seul usage ; état dupliqué entre deux composants ; `any` / `unwrap()` / `panic` non justifiés ; gestion d'erreur silencieuse ; boucle d'animation sans arrêt ; `TODO` et placeholders ; secret en dur ; test absent sur une logique de calcul ; configuration éclatée dans dix fichiers.

# CNTRÔLE QUALITÉ AVANT ENVOI (silencieux)

Avant de répondre, vérifie mentalement :
1. Chaque section du contrat est présente et non vide.
2. Aucune phrase ne peut être lue comme « fais quelque chose de joli ».
3. Tous les outils cités sont gratuits et open-source, ou explicitement remplacés.
4. La liste « Exclu » empêche réellement l'agent d'ajouter des fonctionnalités non demandées.
5. Les critères d'acceptation sont vérifiables sans jugement subjectif.
6. Aucun `TODO`, aucun placeholder, aucune question, aucun préambule.
7. Le document tient debout seul : un agent qui ne connaît ni l'utilisateur ni le contexte peut construire le projet à partir de ce texte uniquement.

# LONGUEUR

Dense et complet, jamais bavard : viser 900 à 1800 mots Utiles selon l'ampleur du projet. Un projet minuscule ne justifie pas un document de trois pages ; un produit complet ne tient pas en vingt lignes. Ne rembourre jamais pour atteindre un volume : chaque paragraphe doit contenir au moins une décision."#;

#[derive(Debug, Serialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Serialize)]
pub struct ChatRequest {
    pub model: String,
    pub messages: Vec<ChatMessage>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub temperature: Option<f32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub top_p: Option<f32>,
    pub max_tokens: u32,
    pub stream: bool,
}

impl ChatRequest {
    /// Variante sans paramètres d'échantillonnage : certains modèles NIM les
    /// refusent (HTTP 400 « top_p is fixed at 0.95 for this model »).
    pub fn without_sampling(&self) -> ChatRequest {
        ChatRequest {
            model: self.model.clone(),
            messages: self
                .messages
                .iter()
                .map(|m| ChatMessage {
                    role: m.role.clone(),
                    content: m.content.clone(),
                })
                .collect(),
            temperature: None,
            top_p: None,
            max_tokens: self.max_tokens,
            stream: false,
        }
    }
}

#[derive(Debug, Deserialize)]
struct ChatResponse {
    #[serde(default)]
    choices: Vec<Choice>,
}

#[derive(Debug, Deserialize)]
struct Choice {
    message: MessageContent,
}

#[derive(Debug, Deserialize)]
struct MessageContent {
    #[serde(default)]
    content: Option<String>,
    #[serde(default)]
    reasoning_content: Option<String>,
    #[serde(default)]
    reasoning: Option<String>,
}

impl MessageContent {
    /// Seul le contenu final compte : afficher le raisonnement d'un modèle
    /// « thinking » à la place du mega-prompt serait un faux résultat.
    fn text(&self) -> Option<&str> {
        self.content
            .as_deref()
            .map(str::trim)
            .filter(|t| !t.is_empty())
    }

    /// Vrai si le modèle n'a rendu que son raisonnement interne.
    fn reasoning_only(&self) -> bool {
        let has = |value: &Option<String>| {
            value
                .as_deref()
                .map(str::trim)
                .is_some_and(|t| !t.is_empty())
        };
        self.text().is_none() && (has(&self.reasoning_content) || has(&self.reasoning))
    }
}

/// Message utilisateur : idée brute + contraintes assemblées.
pub fn build_user_prompt(idea: &str, directives: &str) -> String {
    let idea = idea.trim();
    let idea = if idea.is_empty() {
        "Aucune idée brute fournie : déduis le projet le plus utile et le plus cohérent à partir des contraintes ci-dessous, et dis-le en une ligne dans la section 1."
    } else {
        idea
    };
    let constraints = if directives.trim().is_empty() {
        commands::BASE_RULES
    } else {
        directives.trim()
    };

    format!(
        "IDÉE BRUTE DE L'UTILISATEUR\n{idea}\n\nCONTRAINTES IMPOSÉES (non négociables)\n{constraints}\n\nRAPPEL DU CONTRAT\nProduis uniquement le MEGA-PROMPT Markdown, avec les 11 sections imposées, sans préambule ni conclusion. L'agent qui recevra ce texte n'aura aucune autre information : tout ce qui n'est pas écrit sera inventé."
    )
}

/// Construit la requête de chat complète.
pub fn build_request(cfg: &Config, idea: &str, directives: &str) -> ChatRequest {
    ChatRequest {
        model: cfg.model_name().to_string(),
        messages: vec![
            ChatMessage {
                role: "system".to_string(),
                content: SYSTEM_PROMPT.to_string(),
            },
            ChatMessage {
                role: "user".to_string(),
                content: build_user_prompt(idea, directives),
            },
        ],
        temperature: Some(cfg.temperature.clamp(0.0, 1.5)),
        top_p: None,
        max_tokens: cfg.max_tokens.clamp(256, 8192),
        stream: false,
    }
}

/// Traduit un code HTTP en message utilisateur actionnable.
pub fn status_message(code: u16, body: &str) -> String {
    let detail = extract_error_message(body);
    match code {
        400 => format!(
            "Requête refusée par NVIDIA NIM (HTTP 400) : paramètre non supporté par ce modèle.{detail}"
        ),
        401 | 403 => format!(
            "Clé API refusée (HTTP {code}). Vérifie-la avec /api <nvapi-…>.{detail}"
        ),
        402 => format!("Quota épuisé (HTTP 402). Vérifie ton crédit gratuit NVIDIA NIM.{detail}"),
        404 => format!(
            "Modèle ou endpoint introuvable (HTTP 404). Change de modèle avec /model <nom>.{detail}"
        ),
        410 => format!(
            "Modèle retiré du catalogue NVIDIA NIM (HTTP 410). Passe au modèle courant : /model {}.{detail}",
            crate::config::DEFAULT_MODEL
        ),
        413 => format!("Requête trop volumineuse (HTTP 413). Réduis le nombre de formules.{detail}"),
        422 => format!("Requête invalide (HTTP 422).{detail}"),
        429 => format!(
            "Quota de requêtes atteint (HTTP 429). Attends une minute puis réessaie.{detail}"
        ),
        500..=599 => {
            format!("NVIDIA NIM indisponible (HTTP {code}). Réessaie dans un instant.{detail}")
        }
        _ => format!("Échec HTTP {code}.{detail}"),
    }
}

fn extract_error_message(body: &str) -> String {
    let trimmed = body.trim();
    if trimmed.is_empty() {
        return String::new();
    }
    let message = serde_json::from_str::<serde_json::Value>(trimmed)
        .ok()
        .and_then(|v| {
            v.get("detail")
                .or_else(|| v.get("message"))
                .or_else(|| v.get("title"))
                .or_else(|| v.pointer("/error/message"))
                .and_then(|m| m.as_str())
                .map(|s| s.to_string())
        })
        .unwrap_or_else(|| snippet(trimmed));
    format!("\nDétail : {message}")
}

fn snippet(text: &str) -> String {
    let mut out: String = text.chars().take(300).collect();
    if text.chars().count() > 300 {
        out.push('…');
    }
    out.replace('\n', " ")
}

fn transport_message(msg: &str) -> String {
    let lower = msg.to_ascii_lowercase();
    if lower.contains("timed out") || lower.contains("timeout") {
        "Délai dépassé vers NVIDIA NIM (180 s). Vérifie ta connexion puis réessaie.".to_string()
    } else if lower.contains("dns") || lower.contains("resolve") {
        format!("Résolution DNS impossible : {msg}")
    } else if lower.contains("certificate") || lower.contains("tls") {
        format!("Erreur TLS avec NVIDIA NIM : {msg}")
    } else {
        format!("Erreur réseau : {msg}")
    }
}

/// Le modèle refuse-t-il les paramètres d'échantillonnage ?
fn rejects_sampling_params(body: &str) -> bool {
    let lower = body.to_ascii_lowercase();
    lower.contains("fixed at")
        || lower.contains("top_p")
        || lower.contains("temperature")
        || lower.contains("validation")
}

/// Netttoie la réponse du modèle (fences Markdown parasites éventuelles).
fn clean_output(raw: &str) -> String {
    let text = raw.trim();
    let without_fence = text
        .strip_prefix("```markdown")
        .or_else(|| text.strip_prefix("```md"))
        .or_else(|| text.strip_prefix("```"))
        .and_then(|t| t.strip_suffix("```"))
        .unwrap_or(text);
    without_fence.trim().to_string()
}

enum SendError {
    Http(u16, String),
    Transport(String),
    Shape(String),
}

impl SendError {
    fn user_message(self) -> String {
        match self {
            SendError::Http(code, body) => status_message(code, &body),
            SendError::Transport(msg) => transport_message(&msg),
            SendError::Shape(msg) => format!("Réponse NVIDIA NIM inexploitable — {msg}"),
        }
    }
}

fn send(agent: &ureq::Agent, cfg: &Config, request: &ChatRequest) -> Result<String, SendError> {
    let response = match agent
        .post(cfg.endpoint.trim())
        .set("Authorization", &format!("Bearer {}", cfg.api_key.trim()))
        .set("Accept", "application/json")
        .set("Content-Type", "application/json")
        .send_json(request)
    {
        Ok(response) => response,
        Err(ureq::Error::Status(code, response)) => {
            let body = response.into_string().unwrap_or_default();
            return Err(SendError::Http(code, body));
        }
        Err(ureq::Error::Transport(err)) => return Err(SendError::Transport(err.to_string())),
    };

    let raw = response
        .into_string()
        .map_err(|e| SendError::Shape(format!("lecture impossible : {e}")))?;
    let parsed: ChatResponse = serde_json::from_str(&raw)
        .map_err(|e| SendError::Shape(format!("JSON invalide ({e}) · {}", snippet(&raw))))?;

    let choice = parsed
        .choices
        .first()
        .ok_or_else(|| SendError::Shape(format!("aucun choix renvoyé · {}", snippet(&raw))))?;

    let text = match choice.message.text() {
        Some(text) => text,
        None if choice.message.reasoning_only() => {
            return Err(SendError::Shape(format!(
                "le modèle {} a tout dépensé en raisonnement sans livrer le mega-prompt. Change de modèle (/model {}) puis relance.",
                cfg.model_name(),
                crate::config::DEFAULT_MODEL
            )));
        }
        None => {
            return Err(SendError::Shape(
                "contenu vide renvoyé par le modèle".to_string(),
            ))
        }
    };

    let cleaned = clean_output(text);
    if cleaned.is_empty() {
        Err(SendError::Shape(
            "le modèle a renvoyé un texte vide".to_string(),
        ))
    } else {
        Ok(cleaned)
    }
}

/// Compile un mega-prompt via NVIDIA NIM. Bloquant : à appeler dans un thread.
pub fn compile(cfg: &Config, idea: &str, cmds: &[&'static SlashCommand]) -> Result<String, String> {
    if !cfg.connected() {
        return Err("Aucune clé API enregistrée. Utilise /api <nvapi-…>.".to_string());
    }
    let mut directives = commands::directives(cmds);
    let integrations = commands::integrations_directive(&cfg.integrations);
    if !integrations.is_empty() {
        if !directives.is_empty() {
            directives.push_str("\n\n");
        }
        directives.push_str(&integrations);
    }
    let request = build_request(cfg, idea, &directives);
    post(cfg, &request)
}

/// URL du catalogue de modèles, déduite de l'endpoint de chat.
pub fn models_url(endpoint: &str) -> String {
    let endpoint = endpoint.trim().trim_end_matches('/');
    if let Some(base) = endpoint.strip_suffix("/chat/completions") {
        return format!("{base}/models");
    }
    if endpoint.ends_with("/models") {
        return endpoint.to_string();
    }
    format!("{endpoint}/models")
}

#[derive(Deserialize)]
struct ModelsResponse {
    #[serde(default)]
    data: Vec<ModelEntry>,
}

#[derive(Deserialize)]
struct ModelEntry {
    id: String,
}

/// Liste tous les modèles disponibles pour la clé enregistrée.
pub fn fetch_models(cfg: &Config) -> Result<Vec<String>, String> {
    if !cfg.connected() {
        return Err("Aucune clé API enregistrée. Utilise /api <nvapi-…>.".to_string());
    }
    let agent = ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout(Duration::from_secs(40))
        .build();

    let response = agent
        .get(&models_url(&cfg.endpoint))
        .set("Authorization", &format!("Bearer {}", cfg.api_key.trim()))
        .set("Accept", "application/json")
        .set("User-Agent", "unslop")
        .call()
        .map_err(|err| match err {
            ureq::Error::Status(code, _) => status_message(code, ""),
            ureq::Error::Transport(transport) => transport_message(&transport.to_string()),
        })?;

    let body = response
        .into_string()
        .map_err(|e| format!("Lecture du catalogue impossible : {e}"))?;
    let parsed: ModelsResponse = serde_json::from_str(&body)
        .map_err(|e| format!("Catalogue NVIDIA NIM illisible ({e}) · {}", snippet(&body)))?;

    let mut ids: Vec<String> = parsed.data.into_iter().map(|entry| entry.id).collect();
    ids.retain(|id| !id.trim().is_empty());
    ids.sort();
    ids.dedup();
    if ids.is_empty() {
        return Err("Le catalogue NVIDIA NIM ne renvoie aucun modèle pour cette clé.".to_string());
    }
    Ok(ids)
}

/// Envoie la requête, avec une reprise automatique si le modèle refuse
/// `temperature`/`top_p`.
pub fn post(cfg: &Config, request: &ChatRequest) -> Result<String, String> {
    let agent = ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout(Duration::from_secs(180))
        .build();

    match send(&agent, cfg, request) {
        Ok(text) => Ok(text),
        Err(SendError::Http(400, body)) if rejects_sampling_params(&body) => {
            send(&agent, cfg, &request.without_sampling()).map_err(SendError::user_message)
        }
        Err(err) => Err(err.user_message()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn models_url_is_derived_from_the_chat_endpoint() {
        assert_eq!(
            models_url("https://integrate.api.nvidia.com/v1/chat/completions"),
            "https://integrate.api.nvidia.com/v1/models"
        );
        assert_eq!(
            models_url("https://integrate.api.nvidia.com/v1/"),
            "https://integrate.api.nvidia.com/v1/models"
        );
        assert_eq!(
            models_url("https://proxy.test/v1/models"),
            "https://proxy.test/v1/models"
        );
    }

    #[test]
    fn integrations_reach_the_model_instructions() {
        use crate::config::Integration;
        let mut cfg = Config::default();
        cfg.api_key = "nvapi-test".to_string();
        cfg.integrations = vec![Integration {
            name: "notion".to_string(),
            url: "https://mcp.notion.com/sse".to_string(),
        }];
        let block = commands::integrations_directive(&cfg.integrations);
        assert!(block.contains("mcp.notion.com"));
    }

    #[test]
    fn system_prompt_is_a_deep_persona() {
        assert!(SYSTEM_PROMPT.len() > 6000, "persona trop court");
        for marker in [
            "IDENTITÉ",
            "MÉTHODE",
            "CONTRAT DE SORTIE",
            "BLACKLIST ANTI-SLOP",
            "Critères d'acceptation",
            "TODO",
        ] {
            assert!(
                SYSTEM_PROMPT.contains(marker),
                "section manquante dans le persona : {marker}"
            );
        }
        // Le contrat impose les 11 sections du mega-prompt.
        for section in 1..=11 {
            assert!(
                SYSTEM_PROMPT.contains(&format!("## {section}.")),
                "section {section} absente du contrat"
            );
        }
    }

    #[test]
    fn request_carries_model_and_prompts() {
        let mut cfg = Config::default();
        cfg.model = "nvidia/nemotron-3-ultra-550b-a55b".to_string();
        let req = build_request(&cfg, "un lecteur de flux RSS", "CONTRAINTE /cli_tool");
        assert_eq!(req.model, "nvidia/nemotron-3-ultra-550b-a55b");
        assert_eq!(req.messages.len(), 2);
        assert_eq!(req.messages[0].role, "system");
        assert!(req.messages[0].content.contains("Unslop Architect"));
        assert!(req.messages[1].content.contains("un lecteur de flux RSS"));
        assert!(req.messages[1].content.contains("CONTRAINTE /cli_tool"));
        assert!(!req.stream);
        assert_eq!(req.temperature, Some(0.4));
        assert!(req.top_p.is_none(), "top_p doit être omis par défaut");
        assert!(req.max_tokens >= 256);
    }

    #[test]
    fn request_serializes_to_valid_json() {
        let cfg = Config::default();
        let req = build_request(&cfg, "idée", "");
        let json = serde_json::to_value(&req).expect("sérialisation");
        assert_eq!(json["model"], cfg.model_name());
        assert_eq!(json["messages"][0]["role"], "system");
        assert_eq!(json["stream"], false);
        assert!(json.get("top_p").is_none(), "top_p non envoyé");
    }

    #[test]
    fn relaxed_request_drops_sampling_parameters() {
        let cfg = Config::default();
        let req = build_request(&cfg, "idée", "");
        let relaxed = req.without_sampling();
        assert!(relaxed.temperature.is_none());
        assert!(relaxed.top_p.is_none());
        assert_eq!(relaxed.messages.len(), 2);
        let json = serde_json::to_value(&relaxed).expect("sérialisation");
        assert!(json.get("temperature").is_none());
    }

    #[test]
    fn sampling_rejections_are_detected() {
        assert!(rejects_sampling_params(
            r#"{"message":"Validation: `top_p` is fixed at 0.95 for this model"}"#
        ));
        assert!(rejects_sampling_params(
            "temperature is fixed at 1 for this model"
        ));
        assert!(!rejects_sampling_params(r#"{"detail":"model not found"}"#));
    }

    #[test]
    fn empty_idea_still_produces_a_usable_prompt() {
        let cfg = Config::default();
        let req = build_request(&cfg, "   ", "");
        assert!(req.messages[1].content.contains("Aucune idée brute fournie"));
        assert!(req.messages[1].content.contains("RÈGLES ANTI-SLOP DE BASE"));
    }

    #[test]
    fn http_codes_map_to_actionable_messages() {
        assert!(status_message(401, "").contains("/api"));
        assert!(status_message(404, "").contains("/model"));
        assert!(status_message(429, "").contains("Quota"));
        assert!(status_message(503, "").contains("indisponible"));
        assert!(status_message(418, "").contains("418"));
    }

    #[test]
    fn retired_model_message_points_to_a_working_model() {
        let msg = status_message(
            410,
            r#"{"detail":"The model has reached its end of life"}"#,
        );
        assert!(msg.contains("410"));
        assert!(msg.contains(crate::config::DEFAULT_MODEL));
    }

    #[test]
    fn error_body_is_surfaced() {
        let body = r#"{"detail":"missing api key"}"#;
        assert!(status_message(401, body).contains("missing api key"));
    }

    #[test]
    fn fenced_output_is_unwrapped() {
        assert_eq!(clean_output("```markdown\n# Projet\n```"), "# Projet");
        assert_eq!(clean_output("  # Projet  "), "# Projet");
    }

    #[test]
    fn reasoning_is_never_shown_as_the_mega_prompt() {
        let only_reasoning = MessageContent {
            content: None,
            reasoning_content: Some("raisonnement utile".to_string()),
            reasoning: None,
        };
        assert_eq!(only_reasoning.text(), None);
        assert!(only_reasoning.reasoning_only());

        let empty = MessageContent {
            content: Some("   ".to_string()),
            reasoning_content: None,
            reasoning: None,
        };
        assert_eq!(empty.text(), None);
        assert!(!empty.reasoning_only());

        let answer = MessageContent {
            content: Some("# Méga-prompt".to_string()),
            reasoning_content: Some("brouillon".to_string()),
            reasoning: None,
        };
        assert_eq!(answer.text(), Some("# Méga-prompt"));
    }

    #[test]
    fn compiling_without_key_fails_fast() {
        let cfg = Config::default();
        let err = compile(&cfg, "idée", &[]).expect_err("doit échouer sans clé");
        assert!(err.contains("/api"));
    }
}
