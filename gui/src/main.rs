//! Unslop Overlay — side chat anti-slop, ancré à droite de l'écran.
//!
//! Volontairement séparé du CLI : `unslop.exe` (TUI) n'est pas modifié. L'overlay
//! relit le même `config.json` (clé NVIDIA NIM, modèle, endpoint), le même
//! persona (`shared/persona.md`) et le même catalogue de formules
//! (`shared/commands.json`, exporté depuis `src/commands.rs`), donc les deux
//! produisent le même mega-prompt pour la même saisie.
//!
//! Raccourci global : Ctrl+Alt+U. À l'affichage, la fenêtre au premier plan est
//! réduite à gauche et l'overlay s'ancre à droite, plus étroit — un split screen
//! dont Unslop est la moitié fine.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::sync::OnceLock;
use std::time::Duration;
use tauri::{Manager, PhysicalPosition, PhysicalSize, WebviewWindow};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

const SYSTEM_PROMPT: &str = include_str!("../../shared/persona.md");
const CATALOG_JSON: &str = include_str!("../../shared/commands.json");

const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b";
const DEFAULT_ENDPOINT: &str = "https://integrate.api.nvidia.com/v1/chat/completions";

/// Largeur de l'overlay en split screen : un tiers de l'écran, borné.
const DOCK_RATIO: f64 = 0.34;
const DOCK_MIN: f64 = 380.0;
const DOCK_MAX: f64 = 640.0;

// ---------------------------------------------------------------------------
// Configuration partagée avec le CLI
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Catalogue de formules (exporté depuis le CLI, jamais recopié à la main)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Deserialize)]
struct Command {
    name: String,
    description: String,
    kind: String,
    block: String,
}

#[derive(Debug, Deserialize)]
struct Catalog {
    base_rules: String,
    commands: Vec<Command>,
}

static CATALOG: OnceLock<Catalog> = OnceLock::new();

fn catalog() -> &'static Catalog {
    CATALOG.get_or_init(|| {
        serde_json::from_str(CATALOG_JSON).expect("shared/commands.json illisible")
    })
}

impl Catalog {
    fn find(&self, name: &str) -> Option<&Command> {
        self.commands
            .iter()
            .find(|cmd| cmd.name.eq_ignore_ascii_case(name.trim()))
    }

    fn is_formula(&self, token: &str) -> bool {
        token
            .strip_prefix('/')
            .and_then(|name| self.find(name))
            .map(|cmd| cmd.kind == "formula")
            .unwrap_or(false)
    }
}

/// Reproduit `nim_client::build_user_prompt` + `commands::directives` du CLI :
/// formules extraites, dédoublonnées, idée débarrassée des slash.
fn assemble_user_prompt(cat: &Catalog, input: &str) -> String {
    let mut seen: Vec<&str> = Vec::new();
    let mut blocks: Vec<&str> = Vec::new();
    for token in input.split_whitespace() {
        let Some(name) = token.strip_prefix('/') else {
            continue;
        };
        let Some(cmd) = cat.find(name) else { continue };
        if cmd.kind == "formula" && !seen.iter().any(|n| n.eq_ignore_ascii_case(&cmd.name)) {
            seen.push(&cmd.name);
            if !cmd.block.is_empty() {
                blocks.push(&cmd.block);
            }
        }
    }

    let idea = input
        .split_whitespace()
        .filter(|token| !cat.is_formula(token))
        .collect::<Vec<_>>()
        .join(" ");
    let idea = idea.trim();
    let idea = if idea.is_empty() {
        "Aucune idée brute fournie : déduis le projet le plus utile et le plus cohérent à partir des contraintes ci-dessous, et dis-le en une ligne dans la section 1."
    } else {
        idea
    };

    let directives = blocks.join("\n\n");
    let constraints = if directives.trim().is_empty() {
        cat.base_rules.trim()
    } else {
        directives.trim()
    };

    format!(
        "IDÉE BRUTE DE L'UTILISATEUR\n{idea}\n\nCONTRAINTES IMPOSÉES (non négociables)\n{constraints}\n\nRAPPEL DU CONTRAT\nProduis uniquement le MEGA-PROMPT Markdown, avec les 11 sections imposées, sans préambule ni conclusion. L'agent qui recevra ce texte n'aura aucune autre information : tout ce qui n'est pas écrit sera inventé."
    )
}

// ---------------------------------------------------------------------------
// Commandes exposées à l'interface
// ---------------------------------------------------------------------------

#[derive(Serialize)]
struct Status {
    has_key: bool,
    model: String,
}

#[derive(Serialize)]
struct CommandInfo {
    name: String,
    description: String,
    kind: String,
}

#[tauri::command]
fn status() -> Status {
    let cfg = load_config();
    Status {
        has_key: !cfg.api_key.trim().is_empty(),
        model: cfg.model,
    }
}

/// Catalogue réduit pour l'autocomplétion : noms, descriptions, nature.
#[tauri::command]
fn commands_catalog() -> Vec<CommandInfo> {
    catalog()
        .commands
        .iter()
        .map(|cmd| CommandInfo {
            name: cmd.name.clone(),
            description: cmd.description.clone(),
            kind: cmd.kind.clone(),
        })
        .collect()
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
            "Aucune clé NVIDIA NIM. Lance `unslop` dans un terminal puis `/api nvapi-…` : l'overlay relit le même config.json."
                .to_string(),
        );
    }
    tauri::async_runtime::spawn_blocking(move || {
        let user_prompt = assemble_user_prompt(catalog(), &prompt);
        call_nim(&cfg, &user_prompt)
    })
    .await
    .map_err(|err| format!("Tâche interrompue : {err}"))?
}

#[tauri::command]
fn hide_overlay(window: WebviewWindow) {
    leave_split();
    let _ = window.hide();
}

// ---------------------------------------------------------------------------
// Appel NVIDIA NIM
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Split screen : l'app au premier plan à gauche, Unslop ancré à droite
// ---------------------------------------------------------------------------

#[cfg(windows)]
mod screen {
    use std::sync::Mutex;
    use windows_sys::Win32::Foundation::{HWND, RECT};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindowRect, IsWindow, IsZoomed, SetWindowPos,
        SystemParametersInfoW, SPI_GETWORKAREA, SWP_NOACTIVATE, SWP_NOZORDER,
    };

    /// Fenêtre déplacée et sa géométrie d'origine, pour la restaurer au masquage.
    static SAVED: Mutex<Option<(isize, RECT)>> = Mutex::new(None);

    pub fn work_area() -> Option<RECT> {
        let mut rect: RECT = unsafe { std::mem::zeroed() };
        let ok = unsafe {
            SystemParametersInfoW(SPI_GETWORKAREA, 0, &mut rect as *mut RECT as *mut _, 0)
        };
        if ok == 0 {
            None
        } else {
            Some(rect)
        }
    }

    fn place(hwnd: HWND, x: i32, y: i32, width: i32, height: i32) {
        unsafe {
            SetWindowPos(
                hwnd,
                std::ptr::null_mut(),
                x,
                y,
                width,
                height,
                SWP_NOZORDER | SWP_NOACTIVATE,
            );
        }
    }

    fn rect_of(hwnd: HWND) -> Option<RECT> {
        let mut rect: RECT = unsafe { std::mem::zeroed() };
        if unsafe { GetWindowRect(hwnd, &mut rect) } == 0 {
            None
        } else {
            Some(rect)
        }
    }

    /// Réduit la fenêtre au premier plan à gauche pour réserver `reserved` px.
    /// Renvoie faux quand il n'y a rien à réduire (fenêtre maximisée, plein
    /// écran, ou trop étroite pour un split lisible) : l'overlay se contente
    /// alors de s'ancrer à droite.
    pub fn split_left(own: isize, reserved: i32) -> bool {
        let Some(area) = work_area() else {
            return false;
        };
        let hwnd = unsafe { GetForegroundWindow() };
        if hwnd.is_null() || hwnd as isize == own {
            return false;
        }
        if unsafe { IsZoomed(hwnd) } != 0 {
            return false;
        }
        let Some(rect) = rect_of(hwnd) else {
            return false;
        };
        let width = (area.right - area.left) - reserved;
        if width < 480 {
            return false;
        }
        *SAVED.lock().unwrap() = Some((hwnd as isize, rect));
        place(hwnd, area.left, area.top, width, area.bottom - area.top);
        true
    }

    /// Remet la fenêtre déplacée à sa place d'origine.
    pub fn restore() {
        let saved = SAVED.lock().unwrap().take();
        let Some((raw, rect)) = saved else { return };
        let hwnd = raw as HWND;
        if unsafe { IsWindow(hwnd) } != 0 {
            place(
                hwnd,
                rect.left,
                rect.top,
                rect.right - rect.left,
                rect.bottom - rect.top,
            );
        }
    }
}

/// Largeur cible de l'overlay, bornée pour rester lisible.
fn dock_width(work_width: i32) -> i32 {
    ((work_width as f64 * DOCK_RATIO).round() as i32).clamp(DOCK_MIN as i32, DOCK_MAX as i32)
}

fn enter_split(window: &WebviewWindow) {
    #[cfg(windows)]
    {
        let Some(area) = screen::work_area() else { return };
        let reserved = dock_width(area.right - area.left);
        let own = window.hwnd().map(|hwnd| hwnd.0 as isize).unwrap_or(0);
        screen::split_left(own, reserved);
        let _ = window.set_size(PhysicalSize::new(
            reserved as u32,
            (area.bottom - area.top) as u32,
        ));
        let _ = window.set_position(PhysicalPosition::new(area.right - reserved, area.top));
    }
    #[cfg(not(windows))]
    let _ = window;
}

fn leave_split() {
    #[cfg(windows)]
    screen::restore();
}

fn toggle(window: &WebviewWindow) {
    let visible = window.is_visible().unwrap_or(false);
    let focused = window.is_focused().unwrap_or(false);
    if visible && focused {
        leave_split();
        let _ = window.hide();
        return;
    }
    if !visible {
        enter_split(window);
    }
    let _ = window.show();
    let _ = window.set_always_on_top(true);
    let _ = window.set_focus();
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
        .invoke_handler(tauri::generate_handler![
            compile,
            status,
            commands_catalog,
            hide_overlay
        ])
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
