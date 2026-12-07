//! Unslop Overlay — side chat anti-slop dans une fenêtre toujours au premier plan.
//!
//! Volontairement séparé du CLI : `unslop.exe` (TUI) n'est pas modifié. L'overlay
//! relit le même `config.json` (clé NVIDIA NIM, modèle, endpoint) et envoie le
//! même persona que le CLI, donc les deux produisent le même type de mega-prompt.
//!
//! Raccourci global : Ctrl+Alt+U (affiche / masque / remet au premier plan).

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::time::Duration;
use tauri::{Manager, WebviewWindow};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// Persona partagé avec le CLI (même fichier source).
const SYSTEM_PROMPT: &str = include_str!("../../shared/persona.md");

const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b";
const DEFAULT_ENDPOINT: &str = "https://integrate.api.nvidia.com/v1/chat/completions";

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(default)]
struct Config {
    api_key: String,
    model: String,
    endpoint: String,
    temperature: f32,
    max_tokens: u32,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            api_key: String::new(),
            model: DEFAULT_MODEL.to_string(),
            endpoint: DEFAULT_ENDPOINT.to_string(),
            temperature: 0.4,
            max_tokens: 4096,
        }
    }
}

fn config_path() -> Option<std::path::PathBuf> {
    dirs::config_dir().map(|dir| dir.join("unslop").join("config.json"))
}

fn load_config() -> Config {
    let Some(path) = config_path() else {
        return Config::default();
    };
    let Ok(raw) = std::fs::read_to_string(&path) else {
        return Config::default();
    };
    serde_json::from_str(&raw).unwrap_or_default()
}

#[derive(Serialize)]
struct Status {
    has_key: bool,
    model: String,
    config_path: String,
}

#[tauri::command]
fn status() -> Status {
    let cfg = load_config();
    Status {
        has_key: !cfg.api_key.trim().is_empty(),
        model: cfg.model,
        config_path: config_path()
            .map(|path| path.display().to_string())
            .unwrap_or_else(|| "introuvable".to_string()),
    }
}

#[tauri::command]
async fn compile(prompt: String) -> Result<String, String> {
    let prompt = prompt.trim().to_string();
    if prompt.is_empty() {
        return Err("Écris d'abord une idée.".to_string());
    }
    let cfg = load_config();
    if cfg.api_key.trim().is_empty() {
        return Err(
            "Aucune clé NVIDIA NIM. Lance `unslop` puis `/api nvapi-…` : l'overlay relit le même config.json."
                .to_string(),
        );
    }
    tauri::async_runtime::spawn_blocking(move || call_nim(&cfg, &prompt))
        .await
        .map_err(|err| format!("Tâche interrompue : {err}"))?
}

#[tauri::command]
fn hide_overlay(window: WebviewWindow) {
    let _ = window.hide();
}

#[derive(Deserialize)]
struct ChatMessage {
    content: Option<String>,
}

#[derive(Deserialize)]
struct ChatChoice {
    message: ChatMessage,
}

#[derive(Deserialize)]
struct ChatResponse {
    choices: Vec<ChatChoice>,
}

fn build_body(cfg: &Config, prompt: &str, with_sampling: bool) -> String {
    let mut payload = serde_json::json!({
        "model": cfg.model,
        "messages": [
            { "role": "system", "content": SYSTEM_PROMPT },
            { "role": "user", "content": prompt }
        ],
        "max_tokens": cfg.max_tokens.clamp(256, 8192)
    });
    if with_sampling {
        payload["temperature"] = serde_json::json!(cfg.temperature.clamp(0.0, 1.5));
    }
    payload.to_string()
}

/// Réponse brute, ou `(statut HTTP, corps)` ; statut 0 = erreur de transport.
fn post(cfg: &Config, body: &str) -> Result<String, (u16, String)> {
    let agent = ureq::AgentBuilder::new()
        .timeout(Duration::from_secs(180))
        .build();
    let response = agent
        .post(cfg.endpoint.trim())
        .set("Authorization", &format!("Bearer {}", cfg.api_key.trim()))
        .set("Content-Type", "application/json")
        .send_string(body);
    match response {
        Ok(resp) => resp.into_string().map_err(|err| (0, err.to_string())),
        Err(ureq::Error::Status(code, resp)) => {
            let detail = resp.into_string().unwrap_or_default();
            Err((code, detail))
        }
        Err(ureq::Error::Transport(transport)) => Err((0, transport.to_string())),
    }
}

fn explain(status: u16, detail: &str) -> String {
    let extra = {
        let trimmed = detail.trim();
        if trimmed.is_empty() {
            String::new()
        } else {
            format!("\n\n{}", trimmed.chars().take(400).collect::<String>())
        }
    };
    match status {
        0 => format!("Connexion impossible à NVIDIA NIM. Vérifie le réseau.{extra}"),
        400 => format!("Requête refusée (HTTP 400). Modèle ou paramètre incompatible.{extra}"),
        401 | 403 => format!("Clé NVIDIA NIM refusée (HTTP {status}). Repose-la avec /api dans le CLI.{extra}"),
        404 => format!("Modèle ou endpoint introuvable (HTTP 404). Change de modèle avec /model.{extra}"),
        410 => format!("Le modèle a été retiré du catalogue (HTTP 410). Choisis-en un autre avec /model.{extra}"),
        429 => format!("Quota NVIDIA NIM atteint (HTTP 429). Réessaie dans quelques minutes.{extra}"),
        code if code >= 500 => format!("Service NVIDIA NIM indisponible (HTTP {code}). Réessaie plus tard.{extra}"),
        code => format!("Erreur HTTP {code}.{extra}"),
    }
}

fn call_nim(cfg: &Config, prompt: &str) -> Result<String, String> {
    let raw = match post(cfg, &build_body(cfg, prompt, true)) {
        Ok(raw) => raw,
        Err((400, detail)) if detail.to_ascii_lowercase().contains("temperature") => {
            // Certains modèles NIM refusent temperature/top_p : on réessaie sans.
            post(cfg, &build_body(cfg, prompt, false))
                .map_err(|(status, detail)| explain(status, &detail))?
        }
        Err((status, detail)) => return Err(explain(status, &detail)),
    };

    let parsed: ChatResponse = serde_json::from_str(&raw)
        .map_err(|_| explain(500, "Réponse illisible de NVIDIA NIM."))?;
    let content = parsed
        .choices
        .first()
        .and_then(|choice| choice.message.content.clone())
        .filter(|text| !text.trim().is_empty());

    content.ok_or_else(|| {
        "Le modèle n'a renvoyé aucun texte (modèle de raisonnement). Choisis un autre modèle avec /model dans le CLI."
            .to_string()
    })
}

fn toggle(window: &WebviewWindow) {
    let visible = window.is_visible().unwrap_or(false);
    let focused = window.is_focused().unwrap_or(false);
    if visible && focused {
        let _ = window.hide();
    } else {
        let _ = window.show();
        let _ = window.set_always_on_top(true);
        let _ = window.set_focus();
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        if let Some(window) = app.get_webview_window("main") {
                            toggle(&window);
                        }
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![compile, status, hide_overlay])
        .setup(|app| {
            let shortcut = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyU);
            app.global_shortcut().register(shortcut)?;
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_top(true);
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("échec du lancement de Unslop Overlay");
}
