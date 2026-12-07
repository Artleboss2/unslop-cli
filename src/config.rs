//! Gestion persistante de la configuration.
//!
//! Emplacement : `%APPDATA%\unslop\config.json` (Windows) ou
//! `~/.config/unslop/config.json` (Linux/macOS) via `dirs::config_dir()`.

use serde::{Deserialize, Serialize};
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

pub const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b";
pub const DEFAULT_ENDPOINT: &str = "https://integrate.api.nvidia.com/v1/chat/completions";
pub const APP_DIR: &str = "unslop";
pub const CONFIG_FILE: &str = "config.json";

/// Modèles retirés du catalogue NVIDIA NIM : une configuration qui les
/// référence encore est migrée automatiquement vers `DEFAULT_MODEL`.
pub const RETIRED_MODELS: &[&str] = &[
    "meta/llama-3.3-70b-instruct",
    "meta/llama-3.1-405b-instruct",
    "qwen/qwen2.5-coder-32b-instruct",
    "mistralai/mistral-large-2-instruct",
];

/// Connecteur MCP enregistré localement et injecté dans les mega-prompts.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Integration {
    /// Nom court déduit de l'URL (`github`, `notion`…).
    pub name: String,
    /// URL complète du serveur MCP.
    pub url: String,
}

/// Configuration persistante de l'outil.
///
/// Tous les champs sont `#[serde(default)]` : un fichier partiel ou ancien
/// reste lisible et les champs manquants reprennent leurs valeurs par défaut.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Config {
    pub api_key: String,
    pub model: String,
    pub endpoint: String,
    pub temperature: f32,
    pub max_tokens: u32,
    pub integrations: Vec<Integration>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            api_key: String::new(),
            model: DEFAULT_MODEL.to_string(),
            endpoint: DEFAULT_ENDPOINT.to_string(),
            temperature: 0.4,
            max_tokens: 4096,
            integrations: Vec::new(),
        }
    }
}

/// Valide une URL de serveur MCP et en déduit un nom lisible.
pub fn integration_from_url(raw: &str) -> Result<Integration, String> {
    let url = raw.trim();
    let lower = url.to_ascii_lowercase();
    if !(lower.starts_with("http://") || lower.starts_with("https://")) {
        return Err("URL MCP invalide : elle doit commencer par http:// ou https://.".to_string());
    }
    if url.chars().any(char::is_whitespace) {
        return Err("URL MCP invalide : aucun espace autorisé.".to_string());
    }
    let rest = url
        .find("://")
        .map(|i| &url[i + 3..])
        .unwrap_or(url);
    let host = rest.split('/').next().unwrap_or("").split(':').next().unwrap_or("");
    if host.is_empty() {
        return Err("URL MCP invalide : hôte manquant.".to_string());
    }

    let segments: Vec<&str> = rest
        .split('/')
        .skip(1)
        .filter(|segment| !segment.is_empty())
        .collect();
    let name = segments
        .iter()
        .rev()
        .find_map(|segment| {
            let clean = segment
                .split(['?', '#'])
                .next()
                .unwrap_or("")
                .trim_end_matches('/');
            if clean.is_empty()
                || clean.eq_ignore_ascii_case("sse")
                || clean.eq_ignore_ascii_case("mcp")
            {
                None
            } else {
                Some(clean.to_string())
            }
        })
        .unwrap_or_else(|| host.trim_start_matches("www.").to_string());

    Ok(Integration {
        name,
        url: url.to_string(),
    })
}

impl Config {
    /// Vrai si une clé API non vide est enregistrée.
    pub fn connected(&self) -> bool {
        !self.api_key.trim().is_empty()
    }

    /// Nom de modèle nettoyé (jamais vide).
    pub fn model_name(&self) -> &str {
        let m = self.model.trim();
        if m.is_empty() {
            DEFAULT_MODEL
        } else {
            m
        }
    }

    /// Clé masquée pour l'affichage (jamais la clé complète à l'écran).
    pub fn masked_key(&self) -> String {
        let key = self.api_key.trim();
        if key.is_empty() {
            return "—".to_string();
        }
        let chars: Vec<char> = key.chars().collect();
        if chars.len() <= 8 {
            return "•".repeat(chars.len());
        }
        let head: String = chars[..4].iter().collect();
        let tail: String = chars[chars.len() - 4..].iter().collect();
        format!("{head}…{tail}")
    }

    /// Répertoire de configuration de l'utilisateur, s'il est détectable.
    pub fn dir() -> Option<PathBuf> {
        dirs::config_dir().map(|d| d.join(APP_DIR))
    }

    /// Chemin du fichier de configuration.
    pub fn path() -> Option<PathBuf> {
        Self::dir().map(|d| d.join(CONFIG_FILE))
    }

    /// Chemin par défaut sous forme de texte (pour l'interface).
    pub fn path_display() -> String {
        match Self::path() {
            Some(p) => p.display().to_string(),
            None => "config.json (répertoire introuvable)".to_string(),
        }
    }

    /// Charge la configuration du chemin standard, en la créant au besoin.
    /// Retourne `(config, avertissement éventuel)`.
    pub fn load() -> (Self, Option<String>) {
        match Self::path() {
            Some(path) => Self::load_or_create(&path),
            None => (
                Self::default(),
                Some("Répertoire de configuration introuvable : configuration non persistée.".into()),
            ),
        }
    }

    /// Charge `config.json` ; s'il n'existe pas, l'écrit proprement avec les
    /// valeurs par défaut. Ne panique jamais : tout échec devient un avertissement.
    pub fn load_or_create(path: &Path) -> (Self, Option<String>) {
        if !path.exists() {
            let cfg = Self::default();
            let warning = match cfg.save_to(path) {
                Ok(()) => Some(format!("config.json créé : {}", path.display())),
                Err(e) => Some(format!("Impossible de créer config.json : {e}")),
            };
            return (cfg, warning);
        }

        match fs::read_to_string(path) {
            Ok(raw) => match serde_json::from_str::<Config>(&raw) {
                Ok(mut cfg) => {
                    if let Some(warning) = cfg.migrate_retired_model() {
                        let _ = cfg.save_to(path);
                        return (cfg, Some(warning));
                    }
                    (cfg, None)
                }
                Err(e) => {
                    let cfg = Self::default();
                    let warning = match cfg.save_to(path) {
                        Ok(()) => format!(
                            "config.json illisible ({e}) : réinitialisé avec les valeurs par défaut."
                        ),
                        Err(err) => format!("config.json illisible ({e}) et non réécrit : {err}"),
                    };
                    (cfg, Some(warning))
                }
            },
            Err(e) => (
                Self::default(),
                Some(format!("Lecture de config.json impossible : {e}")),
            ),
        }
    }

    /// Remplace un modèle retiré du catalogue par le modèle par défaut.
    /// Retourne un message d'avertissement quand une migration a eu lieu.
    pub fn migrate_retired_model(&mut self) -> Option<String> {
        let current = self.model.trim().to_string();
        let retired = RETIRED_MODELS
            .iter()
            .any(|m| m.eq_ignore_ascii_case(&current));
        if !retired {
            return None;
        }
        self.model = DEFAULT_MODEL.to_string();
        Some(format!(
            "Modèle « {current} » retiré par NVIDIA → basculé sur {DEFAULT_MODEL}."
        ))
    }

    /// Ajoute un connecteur MCP validé (refuse les doublons d'URL).
    pub fn add_integration(&mut self, raw_url: &str) -> Result<Integration, String> {
        let item = integration_from_url(raw_url)?;
        if self
            .integrations
            .iter()
            .any(|existing| existing.url.eq_ignore_ascii_case(&item.url))
        {
            return Err(format!("Connecteur déjà enregistré : {}.", item.url));
        }
        self.integrations.push(item.clone());
        Ok(item)
    }

    /// Retire un connecteur par numéro (1-based), nom ou URL.
    pub fn remove_integration(&mut self, key: &str) -> Result<Integration, String> {
        let key = key.trim();
        if key.is_empty() {
            return Err("Précise le connecteur : /integration remove <n°|nom|url>.".to_string());
        }
        let position = if let Ok(index) = key.parse::<usize>() {
            if index >= 1 && index <= self.integrations.len() {
                Some(index - 1)
            } else {
                None
            }
        } else {
            self.integrations.iter().position(|existing| {
                existing.name.eq_ignore_ascii_case(key) || existing.url.eq_ignore_ascii_case(key)
            })
        };
        match position {
            Some(index) => Ok(self.integrations.remove(index)),
            None => Err(format!("Aucun connecteur « {key} » (voir /integration).")),
        }
    }

    /// Sauvegarde atomique dans le fichier standard.
    pub fn save(&self) -> Result<(), String> {
        match Self::path() {
            Some(path) => self.save_to(&path),
            None => Err("Répertoire de configuration introuvable.".to_string()),
        }
    }

    /// Écriture atomique : fichier temporaire synchronisé puis `rename`.
    /// Aucune configuration n'est jamais laissée à moitié écrite sur le disque.
    pub fn save_to(&self, path: &Path) -> Result<(), String> {
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Création de {} impossible : {e}", parent.display()))?;
        }
        let json = serde_json::to_string_pretty(self)
            .map_err(|e| format!("Sérialisation de la configuration impossible : {e}"))?;

        let tmp = path.with_extension("json.tmp");
        {
            let mut file = fs::File::create(&tmp)
                .map_err(|e| format!("Création de {} impossible : {e}", tmp.display()))?;
            file.write_all(json.as_bytes())
                .map_err(|e| format!("Écriture de {} impossible : {e}", tmp.display()))?;
            file.write_all(b"\n")
                .map_err(|e| format!("Écriture de {} impossible : {e}", tmp.display()))?;
            file.sync_all()
                .map_err(|e| format!("Synchronisation de {} impossible : {e}", tmp.display()))?;
        }
        fs::rename(&tmp, path).map_err(|e| {
            let _ = fs::remove_file(&tmp);
            format!("Remplacement de {} impossible : {e}", path.display())
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_config_path(tag: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        std::env::temp_dir()
            .join(format!("unslop-test-{}-{}-{}", tag, std::process::id(), nanos))
            .join("config.json")
    }

    #[test]
    fn missing_file_is_created_with_defaults() {
        let path = temp_config_path("create");
        assert!(!path.exists());

        let (cfg, warning) = Config::load_or_create(&path);
        assert_eq!(cfg, Config::default());
        assert_eq!(cfg.model, DEFAULT_MODEL);
        assert!(!cfg.connected());
        assert!(warning.is_some());
        assert!(path.exists(), "config.json doit être créé sur le disque");

        // Deuxième lecture : plus d'avertissement, valeurs conservées.
        let (again, warning) = Config::load_or_create(&path);
        assert_eq!(again, cfg);
        assert!(warning.is_none());

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn api_key_and_model_roundtrip() {
        let path = temp_config_path("roundtrip");
        let mut cfg = Config::default();
        cfg.api_key = "nvapi-test-1234-abcd".to_string();
        cfg.model = "minimaxai/minimax-m3.1-flash".to_string();
        cfg.save_to(&path).expect("la sauvegarde doit réussir");

        let raw = fs::read_to_string(&path).expect("le fichier doit exister");
        assert!(raw.contains("nvapi-test-1234-abcd"));

        let (loaded, warning) = Config::load_or_create(&path);
        assert!(warning.is_none());
        assert_eq!(loaded, cfg);
        assert!(loaded.connected());
        assert_eq!(loaded.api_key.len(), 20);
        assert_eq!(loaded.model, "minimaxai/minimax-m3.1-flash");

        // Aucun fichier temporaire ne doit rester après une sauvegarde atomique.
        assert!(!path.with_extension("json.tmp").exists());

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn invalid_json_falls_back_to_defaults() {
        let path = temp_config_path("invalid");
        fs::create_dir_all(path.parent().expect("parent")).expect("dossier temporaire");
        fs::write(&path, "{ ceci n'est pas du json").expect("écriture du fixture");

        let (cfg, warning) = Config::load_or_create(&path);
        assert_eq!(cfg, Config::default());
        assert!(warning.is_some());
        // Le fichier a été réinitialisé proprement.
        let raw = fs::read_to_string(&path).expect("fichier lisible");
        assert!(serde_json::from_str::<Config>(&raw).is_ok());

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn partial_json_keeps_defaults_for_missing_fields() {
        let path = temp_config_path("partial");
        fs::create_dir_all(path.parent().expect("parent")).expect("dossier temporaire");
        fs::write(&path, r#"{"api_key":"nvapi-partiel"}"#).expect("écriture du fixture");

        let (cfg, warning) = Config::load_or_create(&path);
        assert!(warning.is_none());
        assert_eq!(cfg.api_key, "nvapi-partiel");
        assert_eq!(cfg.model, DEFAULT_MODEL);
        assert_eq!(cfg.endpoint, DEFAULT_ENDPOINT);

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn retired_model_is_migrated_and_persisted() {
        let path = temp_config_path("migrate");
        let mut cfg = Config::default();
        cfg.model = "meta/llama-3.3-70b-instruct".to_string();
        cfg.api_key = "nvapi-keepme".to_string();
        cfg.save_to(&path).expect("sauvegarde initiale");

        let (loaded, warning) = Config::load_or_create(&path);
        assert_eq!(loaded.model, DEFAULT_MODEL);
        assert_eq!(loaded.api_key, "nvapi-keepme", "la clé doit survivre à la migration");
        assert!(warning.unwrap_or_default().contains("retiré"));

        // La migration est écrite sur le disque, pas seulement en mémoire.
        let raw = fs::read_to_string(&path).expect("fichier lisible");
        assert!(raw.contains(DEFAULT_MODEL));
        assert!(!raw.contains("llama-3.3-70b"));

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn current_model_is_left_untouched() {
        let mut cfg = Config::default();
        assert!(cfg.migrate_retired_model().is_none());
        assert_eq!(cfg.model, DEFAULT_MODEL);
    }

    #[test]
    fn integration_urls_are_validated_and_named() {
        let item = integration_from_url("https://mcp.notion.com/sse").expect("URL valide");
        assert_eq!(item.name, "mcp.notion.com");
        assert_eq!(item.url, "https://mcp.notion.com/sse");

        let named = integration_from_url("https://api.githubcopilot.com/mcp/").expect("URL valide");
        assert_eq!(named.name, "api.githubcopilot.com");

        let local = integration_from_url("http://localhost:8000/filesystem").expect("URL locale");
        assert_eq!(local.name, "filesystem");

        assert!(integration_from_url("mcp.notion.com/sse").is_err());
        assert!(integration_from_url("https://").is_err());
        assert!(integration_from_url("https://exemple.fr/a b").is_err());
    }

    #[test]
    fn integrations_add_and_remove() {
        let mut cfg = Config::default();
        cfg.add_integration("https://mcp.notion.com/sse").expect("ajout");
        cfg.add_integration("http://localhost:8000/filesystem").expect("ajout");
        assert_eq!(cfg.integrations.len(), 2);
        assert!(cfg.add_integration("https://mcp.notion.com/sse").is_err(), "doublon accepté");

        let removed = cfg.remove_integration("1").expect("retrait par numéro");
        assert_eq!(removed.name, "mcp.notion.com");
        assert_eq!(cfg.integrations.len(), 1);

        cfg.add_integration("https://mcp.linear.app/sse").expect("ajout");
        let by_name = cfg.remove_integration("filesystem").expect("retrait par nom");
        assert_eq!(by_name.url, "http://localhost:8000/filesystem");
        assert!(cfg.remove_integration("inconnu").is_err());
    }

    #[test]
    fn missing_integration_field_stays_compatible() {
        let path = temp_config_path("integrations");
        fs::create_dir_all(path.parent().expect("parent")).expect("dossier temporaire");
        fs::write(&path, r#"{"api_key":"nvapi-x","model":"m"}"#).expect("fixture");

        let (cfg, warning) = Config::load_or_create(&path);
        assert!(warning.is_none());
        assert!(cfg.integrations.is_empty());
        assert_eq!(cfg.api_key, "nvapi-x");

        let _ = fs::remove_dir_all(path.parent().unwrap_or(Path::new(".")));
    }

    #[test]
    fn masked_key_never_leaks_the_secret() {
        let mut cfg = Config::default();
        assert_eq!(cfg.masked_key(), "—");
        cfg.api_key = "nvapi-0123456789abcdef".to_string();
        let masked = cfg.masked_key();
        assert!(masked.starts_with("nvap"));
        assert!(masked.ends_with("cdef"));
        assert!(!masked.contains("0123456789"));
    }
}
