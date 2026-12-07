const { invoke } = window.__TAURI__.core;

const thread = document.getElementById("thread");
const idea = document.getElementById("idea");
const sendBtn = document.getElementById("send");
const autofill = document.getElementById("autofill");
const modelLine = document.getElementById("model");
const footnote = document.getElementById("footnote");
const hideBtn = document.getElementById("hide");

let catalog = [];
let matches = [];
let selected = 0;
let token = null;
let busy = false;

/* ------------------------------- Messages -------------------------------- */

function scrollToBottom() {
  thread.scrollTop = thread.scrollHeight;
}

function addUser(text) {
  const node = document.createElement("div");
  node.className = "msg user";
  const body = document.createElement("p");
  body.textContent = text;
  node.appendChild(body);
  thread.appendChild(node);
  scrollToBottom();
}

/** Rendu markdown minimal : titres, gras, code inline et blocs clôturés. */
function renderMarkdown(container, markdown) {
  const lines = markdown.split(/\r?\n/);
  let fence = null;
  let paragraph = [];

  const flush = () => {
    if (paragraph.length === 0) return;
    const p = document.createElement("p");
    p.innerHTML = inline(paragraph.join(" "));
    container.appendChild(p);
    paragraph = [];
  };

  const inline = (text) =>
    text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  for (const line of lines) {
    const fenceMatch = line.match(/^```(\w*)/);
    if (fenceMatch) {
      if (fence) {
        container.appendChild(fence);
        fence = null;
      } else {
        flush();
        fence = document.createElement("pre");
        fence.className = "code";
      }
      continue;
    }
    if (fence) {
      fence.textContent += line + "\n";
      continue;
    }
    if (line.trim() === "") {
      flush();
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flush();
      const h = document.createElement("h4");
      h.innerHTML = inline(heading[2]);
      container.appendChild(h);
      continue;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) {
      flush();
      const ul = container.lastElementChild?.matches("ul:last-child")
        ? container.lastElementChild
        : container.appendChild(document.createElement("ul"));
      const li = document.createElement("li");
      li.innerHTML = inline(bullet[1]);
      ul.appendChild(li);
      continue;
    }
    paragraph.push(line.trim());
  }
  flush();
  if (fence) container.appendChild(fence);
}

function addAssistant(text, isError) {
  const node = document.createElement("article");
  node.className = isError ? "msg assistant error" : "msg assistant";
  const body = document.createElement("div");
  body.className = "body";
  if (isError) {
    body.textContent = text;
  } else {
    renderMarkdown(body, text);
  }
  node.appendChild(body);

  if (!isError) {
    const copy = document.createElement("button");
    copy.className = "copy";
    copy.textContent = "Copier";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "Copié";
      } catch {
        copy.textContent = "Copie refusée";
      }
      setTimeout(() => (copy.textContent = "Copier"), 1200);
    });
    node.appendChild(copy);
  }

  thread.appendChild(node);
  scrollToBottom();
  return node;
}

function addPending() {
  const node = addAssistant("Compilation…", false);
  node.classList.add("pending");
  node.querySelector(".body").textContent = "Compilation…";
  return node;
}

/* ----------------------------- Autocomplétion ----------------------------- */

/** Même priorité que `commands::filter` du CLI : préfixes, puis inclusions. */
function filterCatalog(fragment) {
  const needle = fragment.trim().toLowerCase();
  if (needle === "") return catalog.slice();
  const starts = catalog.filter((cmd) => cmd.name.toLowerCase().startsWith(needle));
  const contains = catalog.filter((cmd) => {
    const name = cmd.name.toLowerCase();
    return !name.startsWith(needle) && name.includes(needle);
  });
  return starts.concat(contains);
}

/** Même détection que `commands::active_token` : mot courant commençant par « / ». */
function currentToken() {
  const value = idea.value;
  const cursor = idea.selectionStart ?? value.length;
  let start = cursor;
  while (start > 0 && !/\s/.test(value[start - 1])) start -= 1;
  if (start >= cursor || value[start] !== "/") return null;
  return { start, fragment: value.slice(start + 1, cursor) };
}

function hideAutofill() {
  autofill.hidden = true;
  autofill.innerHTML = "";
  matches = [];
  token = null;
}

function paintAutofill() {
  autofill.innerHTML = "";
  matches.forEach((cmd, index) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = index === selected ? "entry active" : "entry";
    row.innerHTML = `<span class="entry-name">/${cmd.name}</span><span class="entry-kind">${cmd.kind === "formula" ? "formule" : "config"}</span><span class="entry-desc"></span>`;
    row.querySelector(".entry-desc").textContent = cmd.description;
    row.addEventListener("mousedown", (event) => {
      event.preventDefault();
      complete(index);
    });
    autofill.appendChild(row);
  });
}

function updateAutofill() {
  token = currentToken();
  if (!token) {
    hideAutofill();
    return;
  }
  matches = filterCatalog(token.fragment);
  if (matches.length === 0) {
    hideAutofill();
    return;
  }
  selected = 0;
  autofill.hidden = false;
  paintAutofill();
  const activeRow = autofill.querySelector(".entry.active");
  if (activeRow) activeRow.scrollIntoView({ block: "nearest" });
}

function complete(index) {
  if (!token || !matches[index]) return;
  const value = idea.value;
  const cursor = idea.selectionStart ?? value.length;
  const before = value.slice(0, token.start);
  const after = value.slice(cursor);
  const insert = "/" + matches[index].name + " ";
  idea.value = before + insert + after;
  const position = (before + insert).length;
  idea.setSelectionRange(position, position);
  hideAutofill();
  autosize();
  idea.focus();
}

/* -------------------------------- Envoi ---------------------------------- */

function autosize() {
  idea.style.height = "auto";
  idea.style.height = Math.min(idea.scrollHeight, 160) + "px";
}

async function send() {
  const text = idea.value.trim();
  if (text === "" || busy) return;
  addUser(text);
  idea.value = "";
  autosize();
  hideAutofill();
  const pending = addPending();
  busy = true;
  sendBtn.disabled = true;
  try {
    const reply = await invoke("compile", { prompt: text });
    pending.remove();
    addAssistant(reply, false);
  } catch (error) {
    pending.remove();
    addAssistant(String(error), true);
  } finally {
    busy = false;
    sendBtn.disabled = false;
    idea.focus();
  }
}

/* -------------------------------- Événements ------------------------------ */

idea.addEventListener("input", () => {
  autosize();
  updateAutofill();
});

idea.addEventListener("click", updateAutofill);

idea.addEventListener("keydown", (event) => {
  if (!autofill.hidden) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      selected = (selected + 1) % matches.length;
      paintAutofill();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      selected = (selected - 1 + matches.length) % matches.length;
      paintAutofill();
      return;
    }
    if (event.key === "Tab" || event.key === "Enter") {
      event.preventDefault();
      complete(selected);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      hideAutofill();
      return;
    }
  }

  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    send();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && autofill.hidden) invoke("hide_overlay");
});

sendBtn.addEventListener("click", send);
hideBtn.addEventListener("click", () => invoke("hide_overlay"));

/* --------------------------------- Démarrage ------------------------------ */

invoke("commands_catalog")
  .then((commands) => {
    catalog = commands;
  })
  .catch(() => {
    footnote.textContent = "Catalogue de formules indisponible.";
  });

invoke("status")
  .then((info) => {
    if (info.has_key) {
      modelLine.textContent = info.model;
    } else {
      modelLine.textContent = "aucune clé NIM";
      footnote.textContent = "Clé manquante : lance `unslop` puis `/api nvapi-…`";
    }
  })
  .catch(() => {
    modelLine.textContent = "configuration illisible";
  });

idea.focus();
