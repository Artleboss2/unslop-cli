// Unslop — comportements du site. Aucune dépendance. La démo assemble le
// mega-prompt en local, avec le catalogue du dépôt (shared/commands.json).

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* --------------------------------- Son ---------------------------------- */

  const Sound = (() => {
    const files = [
      "key1",
      "key2",
      "key3",
      "key4",
      "key5",
      "key6",
      "key7",
      "key8",
      "key_thock",
    ];
    let ctx = null;
    let buffers = [];
    let loading = null;
    let enabled = true;
    try {
      enabled = localStorage.getItem("unslop.sound") !== "off";
    } catch {
      enabled = true;
    }

    const load = () => {
      if (loading) return loading;
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return Promise.resolve();
      ctx = new Ctor();
      loading = Promise.all(
        files.map((name) =>
          fetch("/assets/keys/" + name + ".wav")
            .then((response) => response.arrayBuffer())
            .then((data) => new Promise((resolve) => ctx.decodeAudioData(data, resolve, () => resolve(null))))
        )
      ).then((decoded) => {
        buffers = decoded;
      });
      return loading;
    };

    const play = (index, gain) => {
      if (!enabled || !ctx || !buffers[index]) return;
      const source = ctx.createBufferSource();
      source.buffer = buffers[index];
      const volume = ctx.createGain();
      volume.gain.value = gain;
      source.connect(volume).connect(ctx.destination);
      source.start();
    };

    return {
      init() {
        if (!enabled) return;
        load().then(() => {
          if (ctx && ctx.state === "suspended") ctx.resume();
        });
      },
      key() {
        play(Math.floor(Math.random() * 8), 0.28);
      },
      thock() {
        play(8, 0.42);
      },
      get enabled() {
        return enabled;
      },
      toggle() {
        enabled = !enabled;
        try {
          localStorage.setItem("unslop.sound", enabled ? "on" : "off");
        } catch {
          /* stockage refusé : le son reste valable pour la session */
        }
        if (enabled) this.init();
        return enabled;
      },
    };
  })();

  const soundButton = $("#sound-btn");
  const soundState = $("#sound-state");
  const paintSound = () => {
    if (!soundButton) return;
    soundButton.setAttribute("aria-pressed", String(Sound.enabled));
    if (soundState) soundState.textContent = Sound.enabled ? "on" : "off";
  };
  paintSound();
  if (soundButton) {
    soundButton.addEventListener("click", () => {
      Sound.init();
      Sound.toggle();
      paintSound();
      Sound.thock();
    });
  }
  const arm = () => Sound.init();
  document.addEventListener("pointerdown", arm, { once: true });
  document.addEventListener("keydown", arm, { once: true });

  /* ------------------------------ Retour tactile --------------------------- */

  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest(".key, .btn, .nav a, .demo-chip, .palette-item, .foot a")) Sound.thock();
    },
    true
  );

  /* ------------------------------- Navigation ------------------------------ */

  const toggle = $(".nav-toggle");
  const nav = $("#nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ------------------------------ Apparition ------------------------------- */

  const targets = $$(".prose > *, .card, .stat-strip > div, .ascii-logo");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    targets.forEach((element) => {
      element.setAttribute("data-reveal", "");
      observer.observe(element);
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
      button.innerHTML = "<span>" + page.title + '</span><span class="g">' + page.group + "</span>";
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
    const query = paletteInput.value.trim().toLowerCase();
    results = !query
      ? pages
      : pages.filter(
          (page) =>
            page.title.toLowerCase().includes(query) ||
            page.group.toLowerCase().includes(query) ||
            page.desc.toLowerCase().includes(query) ||
            page.slug.includes(query)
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
    Sound.thock();
  };

  const closePalette = () => {
    if (palette) palette.hidden = true;
  };

  $$("[data-open-search]").forEach((element) => element.addEventListener("click", openPalette));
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
        Sound.key();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        active = Math.max(active - 1, 0);
        draw();
        Sound.key();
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

  // navigator.clipboard exige un contexte sécurisé et le focus : on garde un
  // repli par sélection pour que le bouton marche partout.
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-2000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let done = false;
      try {
        done = document.execCommand("copy");
      } catch {
        done = false;
      }
      area.remove();
      return done;
    }
  };

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const before = button.textContent;
      const done = await copyText(button.getAttribute("data-copy"));
      button.textContent = done ? "copié ✓" : "sélectionne et copie";
      setTimeout(() => {
        button.textContent = before;
      }, 1600);
    });
  });

  /* ---------------------------------- Démo --------------------------------- */

  const demo = $("#demo");
  if (!demo) return;

  const field = $("#demo-idea", demo);
  const pop = $("#demo-pop", demo);
  const view = $("#demo-view", demo);
  const meta = $("#demo-meta", demo);
  const copyButton = $("#demo-copy", demo);
  const clearButton = $("#demo-clear", demo);

  let catalogue = null;
  let matches = [];
  let selected = 0;

  const escapeHtml = (value) =>
    value.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  const tokenAtCaret = () => {
    const before = field.value.slice(0, field.selectionStart);
    const match = before.match(/(^|\s)\/([a-z0-9_]*)$/i);
    return match ? { start: before.length - match[2].length - 1, query: match[2].toLowerCase() } : null;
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
        (item.block ? "formule" : "réglage") +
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
    const after = field.value.slice(field.selectionStart).replace(/^\s*/, "");
    const before = field.value.slice(0, token.start);
    field.value = (before + "/" + item.name + " " + after).replace(/\s{2,}/g, " ");
    const caret = before.length + item.name.length + 2;
    field.selectionStart = field.selectionEnd = caret;
    matches = [];
    pop.hidden = true;
    Sound.thock();
    field.focus();
    render();
  };

  // Rendu Markdown minimal, aligné sur ce que la TUI affiche : libellés en
  // majuscules, puces, paragraphes, code inline.
  const toHtml = (text) => {
    const lines = text.split("\n");
    const out = [];
    let list = null;

    const closeList = () => {
      if (list) {
        out.push("<ul>" + list.join("") + "</ul>");
        list = null;
      }
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line.trim()) {
        closeList();
        continue;
      }
      const bullet = line.match(/^\s*[-*]\s+(.*)$/);
      if (bullet) {
        if (!list) list = [];
        list.push("<li>" + inline(bullet[1]) + "</li>");
        continue;
      }
      closeList();
      const label = line.match(/^([A-ZÀ-ÖØ-Þ0-9][^a-zà-öø-ÿ]{3,120})$/);
      if (label) {
        out.push("<h3>" + inline(label[1]) + "</h3>");
        continue;
      }
      out.push("<p>" + inline(line) + "</p>");
    }
    closeList();
    return out.join("");
  };

  const inline = (text) => {
    const escaped = escapeHtml(text);
    return escaped
      .replace(/`([^`]+)`/g, '<span class="cmd">$1</span>')
      .replace(/\/([a-z0-9_]{2,})/g, '<span class="cmd">/$1</span>');
  };

  // Le texte fait foi : chaque rendu relit la saisie et résout les formules
  // présentes. Taper /brutalist à la main et le compléter au Tab donnent le
  // même résultat.
  const activeFormulas = () => {
    const found = new Map();
    if (!catalogue) return found;
    field.value.split(/\s+/).forEach((word) => {
      const match = word.match(/^\/([a-z0-9_]+)/i);
      if (!match) return;
      const item = catalogue.commands.find((entry) => entry.name === match[1].toLowerCase());
      if (item) found.set(item.name, item);
    });
    return found;
  };

  const build = () => {
    const map = activeFormulas();
    const names = Array.from(map.keys());
    const items = names.map((name) => map.get(name));
    const blocks = items.filter((item) => item.block && item.block.trim());
    const settings = items.filter((item) => !item.block || !item.block.trim());

    const parts = [];
    if (catalogue && catalogue.base_rules) parts.push(catalogue.base_rules);
    blocks.forEach((item) => parts.push(item.block));
    if (settings.length) {
      parts.push(
        "RÉGLAGES DE SESSION\n" +
          settings.map((item) => "- /" + item.name + " : réglage côté client, aucun bloc de prompt.").join("\n")
      );
    }
    parts.push(
      "DEMANDE\n" +
        (field.value
          .replace(/(^|\s)\/([a-z0-9_]+)/gi, "$1")
          .replace(/\s{2,}/g, " ")
          .trim() || "…écris ton idée, elle apparaît ici dès la première lettre.")
    );
    return { text: parts.join("\n\n"), names, blocks: blocks.length };
  };

  const render = () => {
    if (!catalogue) return;
    const { text, names, blocks } = build();
    view.innerHTML = toHtml(text);
    meta.innerHTML =
      "<span>formules : <b>" +
      (names.length ? names.map((name) => "/" + name).join(" ") : "aucune") +
      "</b></span><span>blocs : <b>" +
      blocks +
      "</b></span><span>caractères : <b>" +
      text.length +
      "</b></span><span>réseau : <b>aucun</b></span>";
    demo.dataset.prompt = text;
  };

  const compile = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { text } = build();
    if (reduced) {
      render();
      return;
    }
    view.innerHTML =
      '<p class="demo-compiling">compilation locale<span class="blocks"></span>' +
      text.length +
      " caractères</p>";
    setTimeout(render, 520);
  };

  const setExample = (text) => {
    field.value = text;
    render();
    field.focus();
  };

  field.addEventListener("input", () => {
    const token = tokenAtCaret();
    if (token && catalogue) {
      matches = catalogue.commands.filter((item) => item.name.includes(token.query)).slice(0, 8);
      selected = 0;
      drawPop();
    } else {
      matches = [];
      drawPop();
    }
    Sound.key();
    render();
  });

  field.addEventListener("keydown", (event) => {
    if (!pop.hidden && matches.length) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selected = (selected + 1) % matches.length;
        drawPop();
        Sound.key();
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        selected = (selected - 1 + matches.length) % matches.length;
        drawPop();
        Sound.key();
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
      Sound.thock();
      compile();
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      copyPrompt();
    }
  });

  const copyPrompt = async () => {
    const text = demo.dataset.prompt || build().text;
    const done = await copyText(text);
    if (!done) {
      const range = document.createRange();
      range.selectNodeContents(view);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (copyButton) {
      copyButton.textContent = done ? "copié ✓" : "sélectionné — Ctrl+C";
      setTimeout(() => {
        copyButton.textContent = "copier";
      }, 2200);
    }
    Sound.thock();
  };

  if (copyButton) copyButton.addEventListener("click", copyPrompt);
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      field.value = "";
      render();
      field.focus();
    });
  }
  $$("[data-example]").forEach((button) => {
    button.addEventListener("click", () => setExample(button.getAttribute("data-example")));
  });

  fetch("/assets/commands.json")
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error("introuvable"))))
    .then((data) => {
      catalogue = data;
      render();
    })
    .catch(() => {
      view.textContent =
        "Catalogue de formules indisponible sur cette page. La vraie commande : unslop";
    });
})();
