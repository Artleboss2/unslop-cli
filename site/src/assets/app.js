// Unslop — comportements du site. Aucune dépendance, aucun appel réseau
// autre que la lecture des fichiers déjà servis avec la page.

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------- Navigation ------------------------------ */

  const toggle = $(".nav-toggle");
  const nav = $("#nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* -------------------------------- Palette -------------------------------- */

  const pages = Array.isArray(window.__PAGES) ? window.__PAGES : [];
  const palette = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let active = 0;
  let results = pages;

  const draw = () => {
    paletteList.innerHTML = "";
    results.slice(0, 40).forEach((page, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "palette-item" + (index === active ? " active" : "");
      button.innerHTML =
        '<span>' + page.title + '</span><span class="g">' + page.group + "</span>";
      button.addEventListener("click", () => {
        window.location.href = page.url;
      });
      paletteList.appendChild(button);
    });
    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "muted small";
      empty.style.padding = "10px";
      empty.textContent = "Aucune page ne correspond.";
      paletteList.appendChild(empty);
    }
  };

  const filter = () => {
    const q = paletteInput.value.trim().toLowerCase();
    results = !q
      ? pages
      : pages.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.group.toLowerCase().includes(q) ||
            p.desc.toLowerCase().includes(q) ||
            p.slug.includes(q)
        );
    active = 0;
    draw();
  };

  const openPalette = () => {
    if (!palette) return;
    palette.hidden = false;
    paletteInput.value = "";
    results = pages;
    active = 0;
    draw();
    paletteInput.focus();
  };

  const closePalette = () => {
    if (palette) palette.hidden = true;
  };

  $$("[data-open-search]").forEach((el) => el.addEventListener("click", openPalette));
  if (palette) {
    palette.addEventListener("click", (event) => {
      if (event.target === palette) closePalette();
    });
    paletteInput.addEventListener("input", filter);
    paletteInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        active = Math.min(active + 1, Math.min(results.length, 40) - 1);
        draw();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        active = Math.max(active - 1, 0);
        draw();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const page = results[active];
        if (page) window.location.href = page.url;
      } else if (event.key === "Escape") {
        closePalette();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (event.key === "Escape") closePalette();
    if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
      event.preventDefault();
      openPalette();
    }
  });

  /* --------------------------------- Copier -------------------------------- */

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
        const before = button.textContent;
        button.textContent = "copié";
        setTimeout(() => {
          button.textContent = before;
        }, 1400);
      } catch {
        button.textContent = "copie refusée";
      }
    });
  });

  /* ---------------------------------- Démo --------------------------------- */

  const demo = $("#demo");
  if (!demo) return;

  const field = $("#demo-idea", demo);
  const pop = $("#demo-pop", demo);
  const out = $("#demo-out", demo);
  const meta = $("#demo-meta", demo);
  const formulas = new Map();
  let catalogue = null;
  let matches = [];
  let selected = 0;
  let tokenStart = -1;

  const escapeHtml = (value) =>
    value.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  const tokenAtCaret = () => {
    const caret = field.selectionStart;
    const before = field.value.slice(0, caret);
    const match = before.match(/(^|\s)\/([a-z0-9_]*)$/i);
    return match ? { start: caret - match[2].length - 1, query: match[2] } : null;
  };

  const drawPop = () => {
    if (!matches.length) {
      pop.hidden = true;
      return;
    }
    pop.hidden = false;
    pop.innerHTML = "";
    matches.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = index === selected ? "active" : "";
      button.innerHTML =
        '<span class="name">/' +
        item.name +
        '</span><span class="kind">' +
        item.kind +
        '</span><span class="desc">' +
        escapeHtml(item.description) +
        "</span>";
      button.addEventListener("mousedown", (event) => {
        event.preventDefault();
        insert(item);
      });
      pop.appendChild(button);
    });
  };

  const insert = (item) => {
    const token = tokenAtCaret();
    if (!token) return;
    const after = field.value.slice(field.selectionStart);
    const before = field.value.slice(0, token.start);
    field.value = before + "/" + item.name + " " + after.replace(/^\s*/, "");
    field.selectionStart = field.selectionEnd = before.length + item.name.length + 2;
    formulas.set(item.name, item);
    pop.hidden = true;
    field.focus();
    render();
  };

  const render = () => {
    if (!catalogue) return;
    const names = Array.from(formulas.keys());
    const blocks = names
      .map((name) => formulas.get(name))
      .filter((item) => item.block && item.block.trim().length)
      .map((item) => item.block);
    const settings = names.filter((name) => {
      const item = formulas.get(name);
      return !item.block || !item.block.trim().length;
    });

    const parts = [];
    if (catalogue.base_rules) parts.push(catalogue.base_rules);
    blocks.forEach((block) => parts.push(block));
    if (settings.length) {
      parts.push(
        "RÉGLAGES DE SESSION\n" +
          settings.map((name) => "- /" + name + " : réglage appliqué côté client, aucun bloc de prompt.").join("\n")
      );
    }
    parts.push(
      "DEMANDE\n" + (field.value.trim() || "…écris ton idée, elle apparaît ici dès la première lettre.")
    );

    out.textContent = parts.join("\n\n");
    meta.innerHTML =
      "<span>formules actives : " +
      (names.length ? names.map((n) => "/" + n).join(" ") : "aucune") +
      "</span><span>blocs : " +
      blocks.length +
      "</span><span>caractères : " +
      out.textContent.length +
      "</span><span>aucun appel réseau</span>";
  };

  // Au chargement, le texte déjà présent peut contenir des formules : on les
  // résout depuis le catalogue pour que la sortie corresponde dès l'affichage.
  const syncFormulasFromField = () => {
    if (!catalogue) return;
    field.value.split(/\s+/).forEach((word) => {
      if (!word.startsWith("/")) return;
      const name = word.slice(1).toLowerCase();
      const item = catalogue.commands.find((entry) => entry.name === name);
      if (item) formulas.set(item.name, item);
    });
  };

  const removeFormula = (name) => {
    formulas.delete(name);
    field.value = field.value
      .replace(new RegExp("(^|\\s)/" + name + "(\\s|$)", "gi"), " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    render();
  };

  field.addEventListener("input", () => {
    const token = tokenAtCaret();
    if (token && catalogue) {
      const query = token.query.toLowerCase();
      matches = catalogue.commands
        .filter((item) => item.name.includes(query))
        .slice(0, 8);
      selected = 0;
      drawPop();
    } else {
      matches = [];
      drawPop();
    }
    // Nettoyage des formules retirées à la main du texte.
    Array.from(formulas.keys()).forEach((name) => {
      if (!new RegExp("(^|\\s)/" + name + "(\\s|$)", "i").test(field.value)) {
        if (token && token.query && name.startsWith(token.query)) return;
        removeFormula(name);
      }
    });
    render();
  });

  field.addEventListener("keydown", (event) => {
    if (!pop.hidden && matches.length) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selected = (selected + 1) % matches.length;
        drawPop();
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        selected = (selected - 1 + matches.length) % matches.length;
        drawPop();
        return;
      }
      if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
        event.preventDefault();
        insert(matches[selected]);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        pop.hidden = true;
        matches = [];
        return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      render();
      out.scrollTop = out.scrollHeight;
    }
  });

  $$("[data-example]").forEach((button) => {
    button.addEventListener("click", () => {
      formulas.clear();
      const text = button.getAttribute("data-example");
      field.value = text;
      if (catalogue) {
        text.split(/\s+/).forEach((word) => {
          if (!word.startsWith("/")) return;
          const name = word.slice(1).toLowerCase();
          const item = catalogue.commands.find((entry) => entry.name === name);
          if (item) formulas.set(item.name, item);
        });
      }
      render();
      field.focus();
    });
  });

  fetch("/assets/commands.json")
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error("introuvable"))))
    .then((data) => {
      catalogue = data;
      syncFormulasFromField();
      render();
    })
    .catch(() => {
      out.textContent =
        "Catalogue de formules indisponible sur cette page. Utilise la vraie commande : unslop";
      meta.textContent = "";
    });
})();
