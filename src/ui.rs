//! Rendu complet de l'interface ratatui : logo ASCII en dégradé de gris,
//! panneau de statut, viewport scrollable, popup d'autocomplétion, barre de
//! saisie, spinner et toasts. Palette strictement monochrome (noir, blanc,
//! nuances de gris).

use crate::commands::Kind;
use crate::{App, ToastKind};
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Position, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Clear, Paragraph};
use ratatui::Frame;

pub const SPINNER: &[&str] = &["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

/* ------------------------------- Palette -------------------------------- */

const BG: Color = Color::Rgb(7, 7, 7);
const SURFACE: Color = Color::Rgb(18, 18, 18);
const SURFACE_SELECTED: Color = Color::Rgb(42, 42, 42);
const BORDER: Color = Color::Rgb(58, 58, 58);
const BORDER_ACTIVE: Color = Color::Rgb(150, 150, 150);
const MUTED: Color = Color::Rgb(92, 92, 92);
const DIM: Color = Color::Rgb(132, 132, 132);
const LIGHT: Color = Color::Rgb(196, 196, 196);
const TEXT: Color = Color::Rgb(224, 224, 224);
const WHITE: Color = Color::Rgb(255, 255, 255);

/// Logo ASCII « Unslop » (police figlet standard, 6 lignes).
const LOGO: [&[&str; 6]; 6] = [
    &[
        " _   _ ",
        "| | | |",
        "| | | |",
        "| |_| |",
        " \\___/ ",
        "       ",
    ],
    &[
        "       ",
        " _ __  ",
        "| '_ \\ ",
        "| | | |",
        "|_| |_|",
        "       ",
    ],
    &[
        "       ",
        "  ___  ",
        " / __| ",
        " \\__ \\ ",
        " |___/ ",
        "       ",
    ],
    &[" _ ", "| |", "| |", "| |", "|_|", "   "],
    &[
        "       ",
        "  ___  ",
        " / _ \\ ",
        "| (_) |",
        " \\___/ ",
        "       ",
    ],
    &[
        "       ",
        " _ __  ",
        "| '_ \\ ",
        "| |_) |",
        "| .__/ ",
        "|_|    ",
    ],
];

fn logo_rows() -> [String; 6] {
    let mut rows: [String; 6] = Default::default();
    for (row, slot) in rows.iter_mut().enumerate() {
        let mut line = String::new();
        for (i, letter) in LOGO.iter().enumerate() {
            if i > 0 {
                line.push(' ');
            }
            line.push_str(letter[row]);
        }
        *slot = line;
    }
    rows
}

fn lerp(a: u8, b: u8, t: f32) -> u8 {
    let v = a as f32 + (b as f32 - a as f32) * t;
    v.round().clamp(0.0, 255.0) as u8
}

/// Dégradé de gris : graphite → gris clair → blanc.
fn gradient(t: f32) -> Color {
    let t = t.clamp(0.0, 1.0);
    let (from, to, k) = if t < 0.5 {
        (92u8, 182u8, t / 0.5)
    } else {
        (182u8, 255u8, (t - 0.5) / 0.5)
    };
    let v = lerp(from, to, k);
    Color::Rgb(v, v, v)
}

/* --------------------------------- Rendu -------------------------------- */

pub fn draw(app: &mut App, f: &mut Frame) {
    let area = f.area();
    f.render_widget(Block::default().style(Style::default().bg(BG)), area);

    let popup_h = popup_height(app);
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(8),
            Constraint::Min(4),
            Constraint::Length(popup_h),
            Constraint::Length(3),
            Constraint::Length(1),
        ])
        .split(area);

    draw_header(app, f, chunks[0]);
    draw_output(app, f, chunks[1]);
    if popup_h > 0 {
        draw_popup(app, f, chunks[2]);
    }
    draw_input(app, f, chunks[3]);
    draw_footer(app, f, chunks[4]);
    draw_toast(app, f, area);
}

fn popup_height(app: &App) -> u16 {
    let matches = app.popup_matches();
    if matches.is_empty() {
        return 0;
    }
    (matches.len().min(8) as u16) + 2
}

/* ------------------------------- En-tête -------------------------------- */

fn draw_header(app: &App, f: &mut Frame, area: Rect) {
    if area.width >= 82 {
        let cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Length(46), Constraint::Min(30)])
            .split(area);
        draw_logo(f, cols[0]);
        draw_status(app, f, cols[1]);
    } else {
        draw_logo(f, area);
    }
}

fn draw_logo(f: &mut Frame, area: Rect) {
    let block = Block::default()
        .borders(Borders::ALL)
        .border_style(Style::default().fg(BORDER))
        .style(Style::default().bg(BG));
    let inner = block.inner(area);
    f.render_widget(block, area);
    if inner.width == 0 || inner.height == 0 {
        return;
    }

    let rows = logo_rows();
    let width = rows[0].chars().count().max(1);
    let mut lines: Vec<Line> = Vec::new();
    for row in rows.iter().take(inner.height as usize) {
        let mut spans: Vec<Span> = Vec::new();
        for (col, ch) in row.chars().enumerate().take(inner.width as usize) {
            if ch == ' ' {
                spans.push(Span::raw(" "));
            } else {
                let t = col as f32 / (width - 1).max(1) as f32;
                spans.push(Span::styled(
                    ch.to_string(),
                    Style::default().fg(gradient(t)).add_modifier(Modifier::BOLD),
                ));
            }
        }
        lines.push(Line::from(spans));
    }
    f.render_widget(Paragraph::new(lines), inner);
}

fn draw_status(app: &App, f: &mut Frame, area: Rect) {
    let block = Block::default()
        .borders(Borders::ALL)
        .border_style(Style::default().fg(BORDER))
        .style(Style::default().bg(BG))
        .title(Line::from(Span::styled(
            " STATUS ",
            Style::default().fg(LIGHT).add_modifier(Modifier::BOLD),
        )));
    let inner = block.inner(area);
    f.render_widget(block, area);

    let (api_text, api_style) = if app.cfg.connected() {
        (
            "● CONNECTÉE",
            Style::default().fg(WHITE).add_modifier(Modifier::BOLD),
        )
    } else {
        ("○ MANQUANTE", Style::default().fg(MUTED))
    };

    let label = |s: &'static str| Span::styled(format!("{s:<8}"), Style::default().fg(MUTED));

    let mut lines = vec![
        Line::from(vec![label("API"), Span::styled(api_text, api_style)]),
        Line::from(vec![
            label("Modèle"),
            Span::styled(
                truncate(app.cfg.model_name(), inner.width.saturating_sub(9) as usize),
                Style::default().fg(TEXT),
            ),
        ]),
        Line::from(vec![
            label("Clé"),
            Span::styled(app.cfg.masked_key(), Style::default().fg(TEXT)),
        ]),
        Line::from(Span::styled("──────────", Style::default().fg(BORDER))),
        Line::from(Span::styled(
            "Ctrl+C copier · Ctrl+Q quitter",
            Style::default().fg(DIM),
        )),
        Line::from(Span::styled(
            "Ctrl+P/N histo · PgUp/PgDn scroll",
            Style::default().fg(DIM),
        )),
    ];
    let last = Line::from(Span::styled(
        "/api <clé> · /model <nom>",
        Style::default().fg(LIGHT),
    ));
    if inner.height as usize > lines.len() {
        lines.push(last);
    } else if let Some(slot) = lines.last_mut() {
        *slot = last;
    }
    f.render_widget(Paragraph::new(lines), inner);
}

/* ------------------------------ Viewport -------------------------------- */

fn draw_output(app: &mut App, f: &mut Frame, area: Rect) {
    let title = if app.loading {
        Span::styled(
            format!(
                " {} {}… ",
                SPINNER[app.spinner % SPINNER.len()],
                app.activity.as_deref().unwrap_or("Compilation NVIDIA NIM")
            ),
            Style::default().fg(TEXT).add_modifier(Modifier::BOLD),
        )
    } else {
        Span::styled(
            " MEGA-PROMPT ",
            Style::default().fg(LIGHT).add_modifier(Modifier::BOLD),
        )
    };

    let block = Block::default()
        .borders(Borders::ALL)
        .border_style(Style::default().fg(if app.loading {
            BORDER_ACTIVE
        } else {
            BORDER
        }))
        .style(Style::default().bg(BG))
        .title(Line::from(title));

    let inner = block.inner(area);
    f.render_widget(block, area);
    if inner.width == 0 || inner.height == 0 {
        return;
    }

    app.viewport_width = inner.width as usize;
    app.viewport_height = inner.height as usize;

    let width = inner.width as usize;
    let mut lines = if app.output.trim().is_empty() {
        placeholder_lines()
    } else {
        render_markdown(&app.output, width)
    };
    if app.loading {
        lines.insert(
            0,
            Line::from(Span::styled(
                format!(
                    "{}  {} en cours ({}), patiente…",
                    SPINNER[app.spinner % SPINNER.len()],
                    app.activity.as_deref().unwrap_or("Compilation"),
                    app.cfg.model_name()
                ),
                Style::default().fg(LIGHT),
            )),
        );
        lines.insert(1, Line::from(""));
    }

    app.total_lines = lines.len();
    let max_scroll = lines.len().saturating_sub(inner.height as usize);
    if app.scroll > max_scroll {
        app.scroll = max_scroll;
    }

    let visible: Vec<Line> = lines
        .into_iter()
        .skip(app.scroll)
        .take(inner.height as usize)
        .collect();
    f.render_widget(Paragraph::new(visible), inner);
}

fn placeholder_lines() -> Vec<Line<'static>> {
    vec![
        Line::from(""),
        Line::from(Span::styled(
            "  Tape ton idée, ajoute des formules avec /, puis Entrée.",
            Style::default().fg(TEXT),
        )),
        Line::from(""),
        Line::from(Span::styled(
            "  Exemple :  /web /3d_web /godmode site vitrine pour un studio d'architecture",
            Style::default().fg(DIM),
        )),
        Line::from(""),
        Line::from(Span::styled(
            "  Le mega-prompt s'affiche ici → Ctrl+C pour le copier.",
            Style::default().fg(DIM),
        )),
        Line::from(""),
        Line::from(Span::styled(
            "  /api nvapi-…  pour activer NVIDIA NIM (sinon assemblage local hors-ligne)",
            Style::default().fg(LIGHT),
        )),
        Line::from(""),
        Line::from(Span::styled(
            format!(
                "  Modèles disponibles : {}",
                crate::commands::MODEL_SUGGESTIONS.join(" · ")
            ),
            Style::default().fg(MUTED),
        )),
    ]
}

/* ----------------------------- Markdown --------------------------------- */

/// Rend un texte Markdown en lignes ratatui : titres sans dièses, gras /
/// italique / code / liens interprétés, listes à puces, citations, tables
/// alignées, blocs de code sur fond gris et règles horizontales.
fn render_markdown(text: &str, width: usize) -> Vec<Line<'static>> {
    let width = width.max(8);
    let mut out: Vec<Line<'static>> = Vec::new();
    let mut in_code = false;
    let mut table: Vec<Vec<String>> = Vec::new();

    for raw in text.lines() {
        let trimmed = raw.trim_end();
        let start = trimmed.trim_start();

        if start.starts_with("```") || start.starts_with("~~~") {
            out.extend(render_table(&table, width));
            table.clear();
            in_code = !in_code;
            continue;
        }

        if in_code {
            let style = Style::default().fg(LIGHT).bg(SURFACE);
            let content = format!("  {trimmed}");
            let mut lines = wrap_words(&tokenize(&[Span::styled(content, style)]), width, "", Style::default());
            for line in lines.iter_mut() {
                let used: usize = line.spans.iter().map(|s| s.content.chars().count()).sum();
                if used < width {
                    line.spans.push(Span::styled(" ".repeat(width - used), style));
                }
            }
            out.extend(lines);
            continue;
        }

        if start.is_empty() {
            out.extend(render_table(&table, width));
            table.clear();
            out.push(Line::from(""));
            continue;
        }

        if start.starts_with('|') && start.ends_with('|') && start.chars().count() > 2 {
            table.push(split_table_row(start));
            continue;
        }
        out.extend(render_table(&table, width));
        table.clear();

        if is_rule(start) {
            out.push(Line::from(Span::styled(
                "─".repeat(width),
                Style::default().fg(BORDER),
            )));
            continue;
        }

        if let Some((level, content)) = parse_heading(start) {
            if out.last().is_some_and(|l| !l.spans.is_empty()) {
                out.push(Line::from(""));
            }
            let style = match level {
                1 | 2 => Style::default().fg(WHITE).add_modifier(Modifier::BOLD),
                3 => Style::default().fg(LIGHT).add_modifier(Modifier::BOLD),
                _ => Style::default().fg(TEXT).add_modifier(Modifier::BOLD),
            };
            let spans = inline_spans(content, style);
            out.extend(wrap_words(&tokenize(&spans), width, "", Style::default()));
            if level <= 2 {
                out.push(Line::from(Span::styled(
                    "─".repeat(width),
                    Style::default().fg(BORDER),
                )));
            }
            continue;
        }

        if let Some(rest) = start.strip_prefix('>') {
            let content = rest.trim_start();
            let style = Style::default().fg(DIM).add_modifier(Modifier::ITALIC);
            let spans = inline_spans(content, style);
            out.extend(wrap_words(
                &tokenize(&spans),
                width,
                "│ ",
                Style::default().fg(BORDER),
            ));
            continue;
        }

        if let Some((indent, marker, content)) = parse_list_item(start) {
            let lead = " ".repeat(indent * 2);
            let prefix = format!("{lead}{marker}");
            let spans = inline_spans(content, Style::default().fg(TEXT));
            out.extend(wrap_words(
                &tokenize(&spans),
                width,
                &prefix,
                Style::default().fg(MUTED),
            ));
            continue;
        }

        let spans = inline_spans(start, Style::default().fg(LIGHT));
        out.extend(wrap_words(&tokenize(&spans), width, "", Style::default()));
    }

    out.extend(render_table(&table, width));
    out
}

fn parse_heading(line: &str) -> Option<(usize, &str)> {
    let level = line.chars().take_while(|&c| c == '#').count();
    if !(1..=6).contains(&level) {
        return None;
    }
    let rest = line[level..].trim_start();
    if rest.is_empty() || !line[level..].starts_with(' ') {
        return None;
    }
    let content = rest.trim_end_matches('#').trim_end();
    if content.is_empty() {
        None
    } else {
        Some((level, content))
    }
}

fn is_rule(line: &str) -> bool {
    let mut symbol = None;
    let mut count = 0;
    for ch in line.chars() {
        match ch {
            '-' | '*' | '_' => {
                if let Some(seen) = symbol {
                    if seen != ch {
                        return false;
                    }
                } else {
                    symbol = Some(ch);
                }
                count += 1;
            }
            ' ' | '\t' => {}
            _ => return false,
        }
    }
    count >= 3
}

fn parse_list_item(line: &str) -> Option<(usize, String, &str)> {
    let indent = line.chars().take_while(|&c| c == ' ').count() / 2;
    let body = &line[indent * 2..];
    for bullet in ["- ", "* ", "+ "] {
        if let Some(rest) = body.strip_prefix(bullet) {
            return Some((indent, "• ".to_string(), rest.trim_start()));
        }
    }
    let digits = body.chars().take_while(|c| c.is_ascii_digit()).count();
    if digits > 0 && digits <= 3 {
        let marker = &body[..digits];
        let rest = &body[digits..];
        for point in [". ", ") "] {
            if let Some(content) = rest.strip_prefix(point) {
                return Some((indent, format!("{marker}{point}"), content.trim_start()));
            }
        }
    }
    None
}

fn split_table_row(line: &str) -> Vec<String> {
    line.trim_matches('|')
        .split('|')
        .map(|cell| cell.trim().to_string())
        .collect()
}

fn is_separator_cell(cell: &str) -> bool {
    let cell = cell.trim();
    !cell.is_empty()
        && cell.chars().all(|c| c == '-' || c == ':')
        && cell.chars().any(|c| c == '-')
}

fn render_table(rows: &[Vec<String>], width: usize) -> Vec<Line<'static>> {
    if rows.is_empty() {
        return Vec::new();
    }
    let body: Vec<&Vec<String>> = rows
        .iter()
        .filter(|row| !row.iter().all(|cell| is_separator_cell(cell)))
        .collect();
    if body.is_empty() {
        return Vec::new();
    }

    let cols = body.iter().map(|row| row.len()).max().unwrap_or(0);
    let mut widths = vec![0usize; cols];
    for row in &body {
        for (idx, cell) in row.iter().enumerate() {
            widths[idx] = widths[idx].max(cell.chars().count());
        }
    }

    let separators = cols.saturating_sub(1);
    let total: usize = widths.iter().sum::<usize>() + separators * 3;
    if cols == 0 || total > width {
        let mut out = Vec::new();
        for row in &body {
            let text = row.join(" · ");
            let spans = inline_spans(&text, Style::default().fg(LIGHT));
            out.extend(wrap_words(&tokenize(&spans), width, "", Style::default()));
        }
        return out;
    }

    let mut out = Vec::new();
    for (row_idx, row) in body.iter().enumerate() {
        let header = row_idx == 0;
        let mut spans: Vec<Span<'static>> = Vec::new();
        for idx in 0..cols {
            if idx > 0 {
                spans.push(Span::styled(" │ ", Style::default().fg(BORDER)));
            }
            let cell = row.get(idx).map(String::as_str).unwrap_or("");
            let style = if header {
                Style::default().fg(WHITE).add_modifier(Modifier::BOLD)
            } else {
                Style::default().fg(LIGHT)
            };
            spans.push(Span::styled(pad(cell, widths[idx]), style));
        }
        out.push(Line::from(spans));

        if header {
            let mut rule: Vec<Span<'static>> = Vec::new();
            for idx in 0..cols {
                if idx > 0 {
                    rule.push(Span::styled("─┼─", Style::default().fg(BORDER)));
                }
                rule.push(Span::styled(
                    "─".repeat(widths[idx]),
                    Style::default().fg(BORDER),
                ));
            }
            out.push(Line::from(rule));
        }
    }
    out
}

/// Découpe un texte inline en spans stylés (gras, italique, code, barré, lien).
fn inline_spans(text: &str, base: Style) -> Vec<Span<'static>> {
    let chars: Vec<char> = text.chars().collect();
    let mut out: Vec<Span<'static>> = Vec::new();
    let mut buf = String::new();
    let mut i = 0;

    while i < chars.len() {
        let ch = chars[i];

        if ch == '`' {
            if let Some(pos) = chars.get(i + 1..).and_then(|rest| rest.iter().position(|&c| c == '`')) {
                let end = i + 1 + pos;
                flush_span(&mut buf, base, &mut out);
                let code: String = chars[i + 1..end].iter().collect();
                out.push(Span::styled(code, base.fg(WHITE).bg(SURFACE)));
                i = end + 1;
                continue;
            }
        } else if ch == '~' && chars.get(i + 1) == Some(&'~') {
            if let Some(pos) = find_seq(&chars, i + 2, &['~', '~']) {
                flush_span(&mut buf, base, &mut out);
                let inner: String = chars[i + 2..pos].iter().collect();
                out.push(Span::styled(inner, base.add_modifier(Modifier::CROSSED_OUT)));
                i = pos + 2;
                continue;
            }
        } else if (ch == '*' || ch == '_') && chars.get(i + 1) == Some(&ch) {
            if let Some(pos) = find_seq(&chars, i + 2, &[ch, ch]) {
                flush_span(&mut buf, base, &mut out);
                let inner: String = chars[i + 2..pos].iter().collect();
                out.push(Span::styled(inner, base.add_modifier(Modifier::BOLD)));
                i = pos + 2;
                continue;
            }
        } else if ch == '*' || ch == '_' {
            if let Some(pos) = find_seq(&chars, i + 1, &[ch]) {
                if pos > i + 1 {
                    flush_span(&mut buf, base, &mut out);
                    let inner: String = chars[i + 1..pos].iter().collect();
                    out.push(Span::styled(inner, base.add_modifier(Modifier::ITALIC)));
                    i = pos + 1;
                    continue;
                }
            }
        } else if ch == '[' {
            if let Some((label, url, next)) = parse_link(&chars, i) {
                flush_span(&mut buf, base, &mut out);
                out.push(Span::styled(label, base));
                if !url.is_empty() {
                    out.push(Span::styled(format!(" ‹{url}›"), base.fg(MUTED)));
                }
                i = next;
                continue;
            }
        }

        buf.push(ch);
        i += 1;
    }

    flush_span(&mut buf, base, &mut out);
    out
}

fn flush_span(buf: &mut String, style: Style, out: &mut Vec<Span<'static>>) {
    if !buf.is_empty() {
        out.push(Span::styled(std::mem::take(buf), style));
    }
}

fn find_seq(chars: &[char], from: usize, pattern: &[char]) -> Option<usize> {
    if pattern.is_empty() || from >= chars.len() {
        return None;
    }
    let mut i = from;
    while i + pattern.len() <= chars.len() {
        if chars[i..i + pattern.len()] == pattern[..] {
            return Some(i);
        }
        i += 1;
    }
    None
}

fn parse_link(chars: &[char], start: usize) -> Option<(String, String, usize)> {
    let close = chars[start + 1..].iter().position(|&c| c == ']')? + start + 1;
    if chars.get(close + 1) != Some(&'(') {
        return None;
    }
    let end = chars[close + 2..].iter().position(|&c| c == ')')? + close + 2;
    let label: String = chars[start + 1..close].iter().collect();
    let url: String = chars[close + 2..end].iter().collect();
    Some((label, url, end + 1))
}

/// Découpe des spans en mots stylés (les espaces disparaissent).
fn tokenize(spans: &[Span<'static>]) -> Vec<(String, Style)> {
    let mut tokens: Vec<(String, Style)> = Vec::new();
    for span in spans {
        let style = span.style;
        let mut current = String::new();
        for ch in span.content.chars() {
            if ch.is_whitespace() {
                if !current.is_empty() {
                    tokens.push((std::mem::take(&mut current), style));
                }
            } else {
                current.push(ch);
            }
        }
        if !current.is_empty() {
            tokens.push((current, style));
        }
    }
    tokens
}

/// Ponctuation qui se colle au mot précédent au lieu d'être précédée d'une
/// espace (le Markdown produit souvent un lien suivi d'un point).
fn starts_with_punctuation(word: &str) -> bool {
    matches!(
        word.chars().next(),
        Some('.' | ',' | ';' | ':' | '!' | '?' | ')' | '»' | '…' | '%')
    )
}

/// Recompose les mots en lignes de largeur bornée, avec préfixe (puce,
/// numéro, barre de citation) répété en retrait sur les lignes suivantes.
fn wrap_words(
    words: &[(String, Style)],
    width: usize,
    prefix: &str,
    prefix_style: Style,
) -> Vec<Line<'static>> {
    let width = width.max(8);
    let prefix_len = prefix.chars().count();
    let indent = " ".repeat(prefix_len);
    let max_word = width.saturating_sub(prefix_len).max(1);

    let mut out: Vec<Line<'static>> = Vec::new();
    let mut spans: Vec<Span<'static>> = Vec::new();
    let mut len = 0usize;

    spans.push(Span::styled(prefix.to_string(), prefix_style));
    len += prefix_len;

    let mut pieces: Vec<(String, Style)> = Vec::new();
    for (word, style) in words {
        let count = word.chars().count();
        if count <= max_word {
            pieces.push((word.clone(), *style));
            continue;
        }
        let mut chunk = String::new();
        let mut chunk_len = 0;
        for ch in word.chars() {
            if chunk_len == max_word {
                pieces.push((std::mem::take(&mut chunk), *style));
                chunk_len = 0;
            }
            chunk.push(ch);
            chunk_len += 1;
        }
        if !chunk.is_empty() {
            pieces.push((chunk, *style));
        }
    }

    for (word, style) in pieces {
        let count = word.chars().count();
        let space = usize::from(len > prefix_len && !starts_with_punctuation(&word));
        if len + space + count > width && len > prefix_len {
            out.push(Line::from(std::mem::take(&mut spans)));
            spans.push(Span::raw(indent.clone()));
            len = prefix_len;
        }
        let space = usize::from(len > prefix_len && !starts_with_punctuation(&word));
        if space == 1 {
            spans.push(Span::raw(" "));
            len += 1;
        }
        len += count;
        spans.push(Span::styled(word, style));
    }

    out.push(Line::from(spans));
    out
}

/* -------------------------------- Popup --------------------------------- */

fn draw_popup(app: &App, f: &mut Frame, area: Rect) {
    let matches = app.popup_matches();
    if matches.is_empty() || area.height < 3 {
        return;
    }

    let height = ((matches.len() as u16) + 2).min(area.height);
    let width = area.width.saturating_sub(2).min(74);
    let x = area.x + 1;
    let y = area.y + area.height - height;
    let rect = Rect::new(x, y, width, height);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_style(Style::default().fg(BORDER_ACTIVE))
        .style(Style::default().bg(SURFACE))
        .title(Line::from(Span::styled(
            " Commandes  ↑↓ naviguer · Tab compléter · Échap fermer ",
            Style::default().fg(DIM),
        )));

    let inner = block.inner(rect);
    f.render_widget(Clear, rect);
    f.render_widget(block, rect);
    if inner.height == 0 || inner.width == 0 {
        return;
    }

    let selected = app.popup_sel.min(matches.len() - 1);
    let name_width = 16usize.min(inner.width as usize / 2);
    let desc_width = (inner.width as usize).saturating_sub(name_width + 3);

    let mut lines: Vec<Line> = Vec::new();
    for (idx, cmd) in matches.iter().take(inner.height as usize).enumerate() {
        let chosen = idx == selected;
        let base = if chosen {
            Style::default()
                .bg(SURFACE_SELECTED)
                .fg(WHITE)
                .add_modifier(Modifier::BOLD)
        } else {
            Style::default().fg(DIM)
        };
        let name_style = if chosen {
            base.fg(WHITE)
        } else {
            match cmd.kind {
                Kind::Formula => Style::default().fg(TEXT).add_modifier(Modifier::BOLD),
                Kind::Setting => Style::default().fg(DIM),
            }
        };
        let marker = if chosen { "› " } else { "  " };

        lines.push(Line::from(vec![
            Span::styled(marker.to_string(), base),
            Span::styled(pad(&format!("/{}", cmd.name), name_width), name_style),
            Span::styled(" ", base),
            Span::styled(
                truncate(cmd.description, desc_width.saturating_sub(2)),
                base.fg(if chosen { WHITE } else { DIM }),
            ),
        ]));
    }
    f.render_widget(Paragraph::new(lines), inner);
}

/* ------------------------------ Saisie ---------------------------------- */

fn draw_input(app: &mut App, f: &mut Frame, area: Rect) {
    let hint = if app.popup_open() {
        " ↑↓ choisir · Tab/Entrée compléter "
    } else {
        " Entrée compiler · / formules · Ctrl+C copier "
    };
    let block = Block::default()
        .borders(Borders::ALL)
        .border_style(Style::default().fg(BORDER_ACTIVE))
        .style(Style::default().bg(BG))
        .title(Line::from(Span::styled(
            " PROMPT ",
            Style::default().fg(WHITE).add_modifier(Modifier::BOLD),
        )))
        .title(Line::from(Span::styled(
            hint.to_string(),
            Style::default().fg(MUTED),
        )));
    let inner = block.inner(area);
    f.render_widget(block, area);
    if inner.width == 0 || inner.height == 0 {
        return;
    }

    let prefix = "› ";
    let avail = (inner.width as usize).saturating_sub(prefix.chars().count());
    let cursor = app.cursor.min(app.input.len());
    let offset = cursor.saturating_sub(avail.saturating_sub(1));
    let visible: String = app.input.iter().skip(offset).take(avail).collect();

    f.render_widget(
        Paragraph::new(Line::from(vec![
            Span::styled(prefix, Style::default().fg(DIM)),
            Span::styled(visible, Style::default().fg(WHITE)),
        ])),
        inner,
    );

    let cx = inner.x as usize + prefix.chars().count() + (cursor - offset);
    let max_x = inner.x as usize + inner.width as usize - 1;
    f.set_cursor_position(Position::new(cx.min(max_x) as u16, inner.y));
}

/* ------------------------------- Footer --------------------------------- */

fn draw_footer(app: &App, f: &mut Frame, area: Rect) {
    let cols = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Min(20), Constraint::Length(area.width.min(54))])
        .split(area);
    let left = if app.loading {
        format!(
            "{} {} — l'interface reste fluide",
            SPINNER[app.spinner % SPINNER.len()],
            app.activity.as_deref().unwrap_or("thread réseau actif")
        )
    } else {
        format!(
            "{} formules · 100 % gratuit & open-source",
            crate::commands::all().len()
        )
    };
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            format!(" {left}"),
            Style::default().fg(MUTED),
        )))
        .alignment(Alignment::Left),
        cols[0],
    );
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            format!("{} ", truncate(&app.cfg_path, 52)),
            Style::default().fg(MUTED),
        )))
        .alignment(Alignment::Right),
        cols[1],
    );
}

fn draw_toast(app: &App, f: &mut Frame, area: Rect) {
    let Some(toast) = &app.toast else { return };
    let (fg, bg, icon) = match toast.kind {
        ToastKind::Ok => (WHITE, SURFACE, "✔"),
        ToastKind::Err => (WHITE, SURFACE_SELECTED, "✖"),
        ToastKind::Info => (LIGHT, SURFACE, "ℹ"),
    };
    let text = format!(" {icon} {} ", toast.message);
    let width = (text.chars().count() as u16 + 2).min(area.width.saturating_sub(2));
    let height = 3;
    if area.height < height + 4 || width < 8 {
        return;
    }
    let rect = Rect::new(
        area.x + area.width.saturating_sub(width + 2),
        area.y + area.height.saturating_sub(height + 6),
        width,
        height,
    );
    f.render_widget(Clear, rect);
    f.render_widget(
        Block::default()
            .borders(Borders::ALL)
            .border_style(Style::default().fg(fg))
            .style(Style::default().bg(bg))
            .title(Line::from(Span::styled(
                " Unslop ",
                Style::default().fg(fg).add_modifier(Modifier::BOLD),
            ))),
        rect,
    );
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            truncate(&text, width.saturating_sub(2) as usize),
            Style::default().fg(fg).add_modifier(Modifier::BOLD),
        ))),
        Rect::new(rect.x + 1, rect.y + 1, rect.width.saturating_sub(2), 1),
    );
}

/* ------------------------------- Utilitaires ---------------------------- */

fn truncate(text: &str, max: usize) -> String {
    if max == 0 {
        return String::new();
    }
    let count = text.chars().count();
    if count <= max {
        return text.to_string();
    }
    if max <= 1 {
        return "…".to_string();
    }
    let mut out: String = text.chars().take(max - 1).collect();
    out.push('…');
    out
}

fn pad(text: &str, width: usize) -> String {
    let count = text.chars().count();
    if count >= width {
        return text.chars().take(width).collect();
    }
    let mut out = text.to_string();
    out.push_str(&" ".repeat(width - count));
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn logo_spells_unslop_on_six_rows_of_equal_width() {
        let rows = logo_rows();
        let width = rows[0].chars().count();
        assert_eq!(width, 43);
        for row in rows.iter() {
            assert_eq!(row.chars().count(), width, "largeur de ligne incohérente");
        }
        assert!(rows[1].contains("_ __"));
        assert!(rows[4].contains("|_| |_|"));
        assert!(rows[5].trim().contains("|_|"));
    }

    #[test]
    fn gradient_only_produces_greys() {
        for i in 0..=20 {
            let t = i as f32 / 20.0;
            match gradient(t) {
                Color::Rgb(r, g, b) => assert_eq!((r, g), (b, b), "couleur non grise"),
                other => panic!("couleur inattendue : {other:?}"),
            }
        }
    }

    #[test]
    fn palette_is_monochrome() {
        for color in [BG, SURFACE, SURFACE_SELECTED, BORDER, DIM, TEXT, WHITE, LIGHT] {
            match color {
                Color::Rgb(r, g, b) => assert_eq!((r, g), (b, b), "nuance non grise : {color:?}"),
                other => panic!("couleur inattendue : {other:?}"),
            }
        }
    }

    fn flatten(lines: &[Line<'static>]) -> Vec<String> {
        lines
            .iter()
            .map(|line| {
                line.spans
                    .iter()
                    .map(|span| span.content.as_ref())
                    .collect::<String>()
            })
            .collect()
    }

    #[test]
    fn markdown_headings_lose_their_hashes() {
        let lines = render_markdown("# Titre\n\n## Section\n\n### Sous-titre", 40);
        let flat = flatten(&lines);
        assert!(flat.iter().any(|l| l == "Titre"));
        assert!(flat.iter().any(|l| l == "Section"));
        assert!(flat.iter().any(|l| l == "Sous-titre"));
        assert!(!flat.iter().any(|l| l.contains('#')), "dièses laissés à l'écran");
    }

    #[test]
    fn markdown_inline_markers_become_styles() {
        let lines = render_markdown("Un **prompt** net avec `code` et *emphase*.", 80);
        let flat = flatten(&lines).join(" ");
        assert!(flat.contains("prompt") && flat.contains("code") && flat.contains("emphase"));
        assert!(!flat.contains("**"), "les astérisques restent visibles");
        assert!(!flat.contains('`'), "les backticks restent visibles");

        let spans: Vec<&Span<'static>> = lines.iter().flat_map(|l| l.spans.iter()).collect();
        let bold = spans
            .iter()
            .find(|s| s.content.as_ref() == "prompt")
            .expect("span gras");
        assert!(bold.style.add_modifier.contains(Modifier::BOLD));
        let code = spans
            .iter()
            .find(|s| s.content.as_ref() == "code")
            .expect("span code");
        assert_eq!(code.style.bg, Some(SURFACE));
    }

    #[test]
    fn markdown_lists_code_and_tables_are_rendered() {
        let src = "- un\n- deux\n\n```rust\nlet x = 1;\n```\n\n| Nom | Valeur |\n| --- | --- |\n| alpha | 1 |";
        let lines = render_markdown(src, 40);
        let flat = flatten(&lines);
        let joined = flat.join("\n");

        assert!(flat.iter().any(|l| l.starts_with("• un")), "puce manquante : {flat:?}");
        assert!(joined.contains("let x = 1;"));
        assert!(!joined.contains("```"), "clôture de code laissée visible");
        assert!(joined.contains("Nom") && joined.contains("Valeur") && joined.contains("alpha"));
        assert!(!joined.contains("---"), "ligne de séparation de table laissée visible");
        assert!(!joined.contains('|'), "pipes de table laissés visibles");
    }

    #[test]
    fn punctuation_sticks_to_the_previous_word() {
        let lines = render_markdown("Un lien [ici](https://exemple.fr).", 80);
        let text = flatten(&lines).join("");
        assert!(!text.contains(" ."), "espace avant le point : {text}");
        assert!(text.contains('‹') && text.contains("https://exemple.fr"));
        assert!(!text.contains('['), "crochets de lien laissés visibles");
    }

    #[test]
    fn markdown_lines_never_exceed_the_width() {
        let src = "# Un titre vraiment très long pour forcer le retour à la ligne au-delà de la largeur\n\n- une puce avec beaucoup de mots qui doivent être repliés proprement pour tenir dans la colonne";
        for line in render_markdown(src, 24) {
            let used: usize = line.spans.iter().map(|s| s.content.chars().count()).sum();
            let text: String = line.spans.iter().map(|s| s.content.as_ref()).collect();
            assert!(used <= 24, "ligne trop large ({used}) : {text}");
        }
    }

    #[test]
    fn truncate_and_pad_are_width_safe() {
        assert_eq!(truncate("abcdef", 4), "abc…");
        assert_eq!(truncate("abc", 4), "abc");
        assert_eq!(pad("ab", 5), "ab   ");
        assert_eq!(pad("abcdef", 3), "abc");
    }
}
