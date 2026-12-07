const { invoke } = window.__TAURI__.core;

const idea = document.getElementById("idea");
const statusLine = document.getElementById("status");
const output = document.getElementById("output");
const compileBtn = document.getElementById("compile");
const copyBtn = document.getElementById("copy");
const hideBtn = document.getElementById("hide");

let lastResult = "";

function renderStatus(info) {
  const key = info.has_key ? "clé NIM détectée" : "aucune clé NIM — lance `/api` dans le CLI";
  statusLine.textContent = `${info.model} · ${key}`;
  statusLine.dataset.missing = info.has_key ? "false" : "true";
}

function showMessage(text, kind) {
  output.innerHTML = "";
  const p = document.createElement("p");
  p.className = kind;
  p.textContent = text;
  output.appendChild(p);
}

function showResult(text) {
  lastResult = text;
  copyBtn.disabled = text.length === 0;
  output.innerHTML = "";
  const pre = document.createElement("pre");
  pre.className = "result";
  pre.textContent = text;
  output.appendChild(pre);
}

async function compile() {
  const prompt = idea.value.trim();
  if (prompt.length === 0) {
    showMessage("Écris d'abord une idée.", "error");
    return;
  }
  compileBtn.disabled = true;
  compileBtn.textContent = "Compilation…";
  showMessage("Interrogation de NVIDIA NIM…", "loading");
  try {
    showResult(await invoke("compile", { prompt }));
  } catch (error) {
    showMessage(String(error), "error");
  } finally {
    compileBtn.disabled = false;
    compileBtn.textContent = "Compiler";
  }
}

async function copy() {
  if (lastResult.length === 0) return;
  try {
    await navigator.clipboard.writeText(lastResult);
    copyBtn.textContent = "Copié";
  } catch {
    copyBtn.textContent = "Copie refusée";
  }
  setTimeout(() => {
    copyBtn.textContent = "Copier";
  }, 1200);
}

compileBtn.addEventListener("click", compile);
copyBtn.addEventListener("click", copy);
hideBtn.addEventListener("click", () => invoke("hide_overlay"));

idea.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    compile();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") invoke("hide_overlay");
});

invoke("status").then(renderStatus).catch(() => {
  statusLine.textContent = "Configuration illisible — lance `unslop` puis `/api`.";
});
idea.focus();
