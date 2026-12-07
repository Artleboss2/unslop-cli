//! Outil hors crate : exporte le catalogue de formules du CLI en JSON pour
//! l'overlay, en réutilisant **le code réel** de `src/commands.rs` (aucune
//! copie manuelle, donc aucune divergence possible).
//!
//! Régénération :
//! `rustc --edition 2021 -O -o /tmp/dump tools/dump_commands.rs && /tmp/dump > shared/commands.json`

/// Doublure minimale de `config::Integration` : `commands.rs` ne s'en sert que
/// pour les connecteurs MCP, inutiles à l'export du catalogue de formules.
mod config {
    #[derive(Debug, Clone)]
    #[allow(dead_code)]
    pub struct Integration {
        pub name: String,
        pub url: String,
    }
}

#[path = "../src/commands.rs"]
mod commands;

fn esc(text: &str) -> String {
    let mut out = String::with_capacity(text.len() + 2);
    out.push('"');
    for ch in text.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn main() {
    let all = commands::all();
    let mut out = String::from("{\n  \"base_rules\": ");
    out.push_str(&esc(commands::BASE_RULES));
    out.push_str(",\n  \"commands\": [\n");

    for (index, cmd) in all.iter().enumerate() {
        let mut block = String::new();
        block.push_str(cmd.directive);
        if let Some(extra) = commands::formula_extra(cmd.name) {
            if !block.is_empty() {
                block.push('\n');
            }
            block.push_str(extra);
        }
        let kind = match cmd.kind {
            commands::Kind::Formula => "formula",
            commands::Kind::Setting => "setting",
        };
        out.push_str("    {\"name\": ");
        out.push_str(&esc(cmd.name));
        out.push_str(", \"description\": ");
        out.push_str(&esc(cmd.description));
        out.push_str(", \"kind\": ");
        out.push_str(&esc(kind));
        out.push_str(", \"block\": ");
        out.push_str(&esc(&block));
        out.push('}');
        if index + 1 < all.len() {
            out.push(',');
        }
        out.push('\n');
    }

    out.push_str("  ]\n}\n");
    print!("{out}");
}
