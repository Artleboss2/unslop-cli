//! Client GitHub Releases : lister les versions publiées d'Unslop et
//! télécharger l'installeur Windows de la version choisie.

use std::fs;
use std::io::Write;
use std::path::PathBuf;
use std::time::Duration;

use serde::Deserialize;

pub const REPO: &str = "Artleboss2/unslop-cli";
pub const RELEASES_API: &str =
    "https://api.github.com/repos/Artleboss2/unslop-cli/releases?per_page=30";
pub const CURRENT_VERSION: &str = env!("CARGO_PKG_VERSION");
const USER_AGENT: &str = "unslop-update";

#[derive(Debug, Clone, Deserialize, PartialEq, Eq)]
pub struct Asset {
    pub name: String,
    pub browser_download_url: String,
}

#[derive(Debug, Clone, Deserialize, PartialEq, Eq)]
pub struct Release {
    pub tag_name: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub published_at: String,
    #[serde(default)]
    pub prerelease: bool,
    #[serde(default)]
    pub assets: Vec<Asset>,
}

impl Release {
    /// Version sans le préfixe `v`.
    pub fn version(&self) -> &str {
        self.tag_name.trim_start_matches('v')
    }

    /// Date de publication au format `AAAA-MM-JJ` (vide si inconnue).
    pub fn date(&self) -> &str {
        let raw = self.published_at.as_str();
        if raw.len() >= 10 {
            &raw[..10]
        } else {
            raw
        }
    }

    /// URL de l'installeur Windows attaché à cette release.
    pub fn installer_url(&self) -> Option<&str> {
        self.assets
            .iter()
            .find(|asset| {
                let name = asset.name.to_ascii_lowercase();
                name.starts_with("unslop-setup-") && name.ends_with(".exe")
            })
            .map(|asset| asset.browser_download_url.as_str())
    }

    /// Vrai si cette release est la version actuellement exécutée.
    pub fn is_current(&self) -> bool {
        self.version() == CURRENT_VERSION
    }
}

fn agent(timeout: u64) -> ureq::Agent {
    ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout(Duration::from_secs(timeout))
        .build()
}

/// Analyse la réponse JSON de l'API GitHub.
pub fn parse_releases(body: &str) -> Result<Vec<Release>, String> {
    serde_json::from_str::<Vec<Release>>(body)
        .map_err(|e| format!("Réponse GitHub illisible : {e}"))
}

/// Récupère les releases publiées, la plus récente d'abord.
pub fn list() -> Result<Vec<Release>, String> {
    let response = agent(30)
        .get(RELEASES_API)
        .set("User-Agent", USER_AGENT)
        .set("Accept", "application/vnd.github+json")
        .call()
        .map_err(|e| format!("GitHub injoignable : {e}"))?;
    let body = response
        .into_string()
        .map_err(|e| format!("Lecture de la réponse GitHub impossible : {e}"))?;
    let releases = parse_releases(&body)?;
    if releases.is_empty() {
        return Err("Aucune version publiée pour l'instant.".to_string());
    }
    Ok(releases)
}

/// Choisit une release par tag (`v1.0.1`, `1.0.1`) ou `latest`.
pub fn pick<'a>(releases: &'a [Release], wanted: &str) -> Result<&'a Release, String> {
    let wanted = wanted.trim();
    if wanted.eq_ignore_ascii_case("latest") || wanted.is_empty() {
        return releases
            .iter()
            .find(|release| !release.prerelease)
            .ok_or_else(|| "Aucune version stable publiée.".to_string());
    }
    let version = wanted.trim_start_matches('v');
    releases
        .iter()
        .find(|release| release.version().eq_ignore_ascii_case(version))
        .ok_or_else(|| format!("Version « {wanted} » introuvable — voir /update."))
}

/// Télécharge l'installeur de la release dans le dossier temporaire.
pub fn download(release: &Release) -> Result<PathBuf, String> {
    let url = release.installer_url().ok_or_else(|| {
        format!(
            "La version {} n'a pas d'installeur Windows attaché.",
            release.tag_name
        )
    })?;

    let dir = std::env::temp_dir().join("unslop-updates");
    fs::create_dir_all(&dir)
        .map_err(|e| format!("Dossier de téléchargement impossible ({}) : {e}", dir.display()))?;
    let path = dir.join(format!("Unslop-Setup-{}.exe", release.version()));

    let response = agent(600)
        .get(url)
        .set("User-Agent", USER_AGENT)
        .call()
        .map_err(|e| format!("Téléchargement de {} impossible : {e}", release.tag_name))?;
    let mut reader = response.into_reader();
    let mut file = fs::File::create(&path)
        .map_err(|e| format!("Création de {} impossible : {e}", path.display()))?;
    std::io::copy(&mut reader, &mut file)
        .map_err(|e| format!("Écriture de l'installeur impossible : {e}"))?;
    file.flush()
        .map_err(|e| format!("Installeur incomplet : {e}"))?;
    Ok(path)
}

/// Document Markdown listant toutes les versions disponibles.
pub fn render_list(releases: &[Release]) -> String {
    let mut out = String::from("# Versions d'Unslop\n\n");
    out.push_str(&format!(
        "Version installée : `{CURRENT_VERSION}` · dépôt `{REPO}`\n\n"
    ));
    out.push_str("| Version | Publiée le | Installeur | État |\n");
    out.push_str("| --- | --- | --- | --- |\n");
    for release in releases {
        let installer = if release.installer_url().is_some() {
            "Windows"
        } else {
            "—"
        };
        let state = if release.is_current() {
            "installée"
        } else if release.prerelease {
            "préversion"
        } else {
            "disponible"
        };
        out.push_str(&format!(
            "| `{}` | {} | {} | {} |\n",
            release.tag_name,
            if release.date().is_empty() {
                "—"
            } else {
                release.date()
            },
            installer,
            state
        ));
    }
    out.push_str("\n## Installer une version\n");
    out.push_str("- `/update v1.0.1` — télécharge cet installeur et relance l'installation (montée ou retour arrière).\n");
    out.push_str("- `/update latest` — la version stable la plus récente.\n\n");
    out.push_str("L'installeur Inno met à jour l'installation existante : même `AppId`, donc remplacement de `unslop.exe` et du dossier `%LOCALAPPDATA%\\Programs\\Unslop`, sans doublon.\n");
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    const FIXTURE: &str = r#"[
      {
        "tag_name": "v1.1.0",
        "name": "Unslop 1.1.0",
        "published_at": "2026-12-07T10:00:00Z",
        "prerelease": false,
        "assets": [
          {"name": "Unslop-Setup-1.1.0.exe", "browser_download_url": "https://example.test/1.1.0.exe"}
        ]
      },
      {
        "tag_name": "v1.0.1",
        "name": "Unslop 1.0.1",
        "published_at": "2026-12-06T19:00:00Z",
        "prerelease": false,
        "assets": [
          {"name": "Unslop-Setup-1.0.1.exe", "browser_download_url": "https://example.test/1.0.1.exe"}
        ]
      }
    ]"#;

    #[test]
    fn releases_are_parsed_and_installers_found() {
        let releases = parse_releases(FIXTURE).expect("JSON valide");
        assert_eq!(releases.len(), 2);
        assert_eq!(releases[0].version(), "1.1.0");
        assert_eq!(releases[0].date(), "2026-12-07");
        assert_eq!(
            releases[1].installer_url(),
            Some("https://example.test/1.0.1.exe")
        );
    }

    #[test]
    fn any_version_can_be_selected_or_latest() {
        let releases = parse_releases(FIXTURE).expect("JSON valide");
        assert_eq!(pick(&releases, "latest").expect("latest").tag_name, "v1.1.0");
        assert_eq!(pick(&releases, "v1.0.1").expect("tag exact").tag_name, "v1.0.1");
        assert_eq!(pick(&releases, "1.0.1").expect("sans v").tag_name, "v1.0.1");
        assert!(pick(&releases, "v0.0.1").is_err());
    }

    #[test]
    fn list_is_rendered_as_a_markdown_table() {
        let releases = parse_releases(FIXTURE).expect("JSON valide");
        let text = render_list(&releases);
        assert!(text.contains("| Version |"));
        assert!(text.contains("`v1.0.1`"));
        assert!(text.contains("/update v1.0.1"));
        let available = releases
            .iter()
            .filter(|release| !release.is_current() && !release.prerelease)
            .count();
        assert_eq!(text.matches("| disponible |").count(), available);
        assert!(text.contains(&format!("Version installée : `{CURRENT_VERSION}`")));
    }
}
