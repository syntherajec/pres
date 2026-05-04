// ===== PRESET FORGE — MAIN SCRIPT =====

// ===== STATE =====
let state = {
  apiKeys: [],
  models: [],
  currentKeyIndex: 0,
  activeTab: "specific",
  selectedStyle: null,
  selectedMulti: [],
  presetType: "both",
  amount: 50,
  generatedPresets: [],
  history: [],
  isGenerating: false,
};

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  loadFromStorage();
  renderStyleCategories();
  renderStyleGrid("all");
  renderMultiGrid();
  setupEventListeners();
  updateApiStatus();
  renderHistory();
});

// ===== STORAGE =====
function loadFromStorage() {
  try {
    const saved = localStorage.getItem("presetforge_config");
    if (saved) {
      const cfg = JSON.parse(saved);
      state.apiKeys = cfg.apiKeys || [];
      state.models  = cfg.models  || [];
    }
    const hist = localStorage.getItem("presetforge_history");
    if (hist) state.history = JSON.parse(hist);
  } catch (e) {}
}

function saveToStorage() {
  localStorage.setItem("presetforge_config", JSON.stringify({
    apiKeys: state.apiKeys,
    models:  state.models,
  }));
  localStorage.setItem("presetforge_history", JSON.stringify(state.history.slice(0, 20)));
}

// ===== RENDER STYLES =====
function renderStyleCategories() {
  const container = document.getElementById("styleCategories");
  container.innerHTML = `<button class="cat-btn active" data-cat="all">Semua</button>` +
    CATEGORIES.map(cat => `<button class="cat-btn" data-cat="${cat}">${cat}</button>`).join("");

  container.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderStyleGrid(btn.dataset.cat);
    });
  });
}

function renderStyleGrid(cat) {
  const grid = document.getElementById("styleGrid");
  const filtered = cat === "all" ? STYLES : STYLES.filter(s => s.cat === cat);

  grid.innerHTML = filtered.map(s => `
    <div class="style-item ${state.selectedStyle === s.id ? 'active' : ''}" data-id="${s.id}">
      <div class="style-swatch" style="background: linear-gradient(135deg, ${s.swatch[0]}, ${s.swatch[1]}, ${s.swatch[2]})"></div>
      <div class="style-name">${s.name}</div>
      <div class="style-cat">${s.cat}</div>
    </div>
  `).join("");

  grid.querySelectorAll(".style-item").forEach(item => {
    item.addEventListener("click", () => {
      state.selectedStyle = item.dataset.id;
      grid.querySelectorAll(".style-item").forEach(i => i.classList.remove("active"));
      item.classList.add("active");
    });
  });
}

function renderMultiGrid() {
  const grid = document.getElementById("multiGrid");
  grid.innerHTML = STYLES.map(s => `
    <div class="multi-item ${state.selectedMulti.includes(s.id) ? 'checked' : ''}" data-id="${s.id}">
      <div class="multi-check">${state.selectedMulti.includes(s.id) ? '✓' : ''}</div>
      <span class="multi-label">${s.name}</span>
    </div>
  `).join("");

  grid.querySelectorAll(".multi-item").forEach(item => {
    item.addEventListener("click", () => {
      const id = item.dataset.id;
      if (state.selectedMulti.includes(id)) {
        state.selectedMulti = state.selectedMulti.filter(x => x !== id);
        item.classList.remove("checked");
        item.querySelector(".multi-check").textContent = "";
      } else {
        state.selectedMulti.push(id);
        item.classList.add("checked");
        item.querySelector(".multi-check").textContent = "✓";
      }
    });
  });
}

// ===== RENDER MODELS =====
function renderModels() {
  const list = document.getElementById("modelsList");
  if (state.models.length === 0) {
    list.innerHTML = "";
    return;
  }
  list.innerHTML = state.models.map((model, i) => `
    <div class="api-key-row">
      <span class="api-key-label">Model ${i + 1}</span>
      <input type="text" value="${model}" placeholder="contoh: meta-llama/llama-3.1-8b-instruct:free" data-index="${i}">
      <button class="remove-key-btn" data-index="${i}">✕</button>
    </div>
  `).join("");

  list.querySelectorAll("input").forEach(inp => {
    inp.addEventListener("change", () => {
      state.models[parseInt(inp.dataset.index)] = inp.value.trim();
    });
  });
  list.querySelectorAll(".remove-key-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.models.splice(parseInt(btn.dataset.index), 1);
      renderModels();
    });
  });
}

// ===== RENDER API KEYS =====
function renderApiKeys() {
  const list = document.getElementById("apiKeysList");
  if (state.apiKeys.length === 0) {
    list.innerHTML = "";
    return;
  }
  list.innerHTML = state.apiKeys.map((key, i) => `
    <div class="api-key-row">
      <span class="api-key-label">Key ${i + 1}</span>
      <div class="key-status-dot ${i === state.currentKeyIndex ? 'active-key' : ''}"></div>
      <input type="password" value="${key}" placeholder="sk-or-..." data-index="${i}">
      <button class="remove-key-btn" data-index="${i}">✕</button>
    </div>
  `).join("");

  list.querySelectorAll("input").forEach(inp => {
    inp.addEventListener("change", () => {
      state.apiKeys[parseInt(inp.dataset.index)] = inp.value.trim();
    });
  });
  list.querySelectorAll(".remove-key-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.apiKeys.splice(parseInt(btn.dataset.index), 1);
      if (state.currentKeyIndex >= state.apiKeys.length) state.currentKeyIndex = 0;
      renderApiKeys();
    });
  });
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  // Navigation
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      const page = item.dataset.page;
      document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
      item.classList.add("active");
      document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
      document.getElementById(`page-${page}`).classList.add("active");
      if (page === "settings") { renderModels(); renderApiKeys(); }
      if (page === "history") renderHistory();
    });
  });

  // Type cards
  document.querySelectorAll(".type-card").forEach(card => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".type-card").forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      state.presetType = card.dataset.type;
    });
  });

  // Tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
      document.getElementById(`tab-${state.activeTab}`).classList.add("active");
    });
  });

  // Amount buttons
  document.querySelectorAll(".amount-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".amount-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.amount = parseInt(btn.dataset.val);
      document.getElementById("customAmount").value = state.amount;
    });
  });

  document.getElementById("customAmount").addEventListener("input", e => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 100) val = 100;
    state.amount = val;
    document.querySelectorAll(".amount-btn").forEach(b => b.classList.remove("active"));
    const match = document.querySelector(`.amount-btn[data-val="${val}"]`);
    if (match) match.classList.add("active");
  });

  // Generate
  document.getElementById("generateBtn").addEventListener("click", startGenerate);

  // Download all
  document.getElementById("downloadAllBtn").addEventListener("click", downloadAll);

  // Add model
  document.getElementById("addModelBtn").addEventListener("click", () => {
    state.models.push("");
    renderModels();
  });

  // Add key
  document.getElementById("addKeyBtn").addEventListener("click", () => {
    state.apiKeys.push("");
    renderApiKeys();
  });

  // Save settings
  document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);
}

function saveSettings() {
  // Rebuild models dari input fields
  const modelInputs = document.querySelectorAll("#modelsList input");
  const newModels = [];
  modelInputs.forEach(inp => {
    const val = inp.value.trim();
    if (val.length > 0) newModels.push(val);
  });
  state.models = newModels;

  // Rebuild keys dari input fields
  const keyInputs = document.querySelectorAll("#apiKeysList input");
  const newKeys = [];
  keyInputs.forEach(inp => {
    const val = inp.value.trim();
    if (val.length > 0) newKeys.push(val);
  });
  state.apiKeys = newKeys;
  if (state.currentKeyIndex >= state.apiKeys.length) state.currentKeyIndex = 0;

  saveToStorage();
  updateApiStatus();
  renderModels();
  renderApiKeys();

  const fb = document.getElementById("saveFeedback");
  fb.textContent = "✓ Tersimpan!";
  setTimeout(() => fb.textContent = "", 2000);
}

function updateApiStatus() {
  const dot   = document.getElementById("statusDot");
  const label = document.getElementById("statusLabel");
  if (state.apiKeys.length === 0) {
    dot.className = "status-dot";
    label.textContent = "Belum ada API key";
  } else {
    dot.className = "status-dot ok";
    const modelInfo = state.models.length > 0 ? ` · ${state.models.length} model` : "";
    label.textContent = `${state.apiKeys.length} key aktif${modelInfo}`;
  }
}

// ===== GENERATE =====
async function startGenerate() {
  if (state.isGenerating) return;

  if (state.apiKeys.length === 0) {
    alert("⚠️ Tambahkan API key dulu di Settings!");
    return;
  }
  if (state.models.length === 0) {
    alert("⚠️ Tambahkan minimal 1 model dulu di Settings!");
    return;
  }

  let stylesToUse = [];
  if (state.activeTab === "specific") {
    if (!state.selectedStyle) { alert("Pilih salah satu style dulu!"); return; }
    stylesToUse = [state.selectedStyle];
  } else if (state.activeTab === "multi") {
    if (state.selectedMulti.length === 0) { alert("Centang minimal 1 style!"); return; }
    stylesToUse = [...state.selectedMulti];
  } else {
    stylesToUse = ["random"];
  }

  state.isGenerating = true;
  state.generatedPresets = [];
  state.currentKeyIndex = 0;

  const btn = document.getElementById("generateBtn");
  btn.disabled = true;
  document.getElementById("generateBtnText").textContent = "Sedang Generate...";

  const progressSection = document.getElementById("progressSection");
  const resultsSection  = document.getElementById("resultsSection");
  const presetList      = document.getElementById("presetList");
  progressSection.style.display = "block";
  resultsSection.style.display  = "none";
  presetList.innerHTML = "";
  document.getElementById("progressBar").style.width = "0%";
  document.getElementById("progressCount").textContent = "0 / 0";

  const total = state.amount;
  let done = 0;

  const distribution = distributePresets(stylesToUse, total);

  for (const { styleId, count } of distribution) {
    for (let i = 0; i < count; i++) {
      updateProgress(done, total, `Generating preset ${done + 1} dari ${total}...`);
      const preset = await generateSinglePreset(styleId, i, count);
      if (preset) {
        state.generatedPresets.push(preset);
        appendPresetItem(preset);
        done++;
        updateProgress(done, total, `Generating preset ${done} dari ${total}...`);
      }
    }
  }

  finalizeGenerate(total);
}

function distributePresets(styles, total) {
  if (styles[0] === "random") return [{ styleId: "random", count: total }];
  const perStyle  = Math.floor(total / styles.length);
  const remainder = total % styles.length;
  return styles.map((id, i) => ({ styleId: id, count: perStyle + (i < remainder ? 1 : 0) }));
}

function updateProgress(done, total, label) {
  document.getElementById("progressLabel").textContent = label;
  document.getElementById("progressCount").textContent = `${done} / ${total}`;
  document.getElementById("progressBar").style.width   = `${(done / total) * 100}%`;
  document.getElementById("activeKeyInfo").textContent =
    `API Key aktif: Key ${state.currentKeyIndex + 1} dari ${state.apiKeys.length} · ${state.models.length} model di-race`;
}

// ===== CORE: RACE SEMUA MODEL, FALLBACK KE KEY BERIKUTNYA =====
async function generateSinglePreset(styleId, index, total) {
  const styleInfo = styleId === "random"
    ? { name: "Random", cat: "Random", swatch: ["#808080", "#606060", "#404040"] }
    : STYLES.find(s => s.id === styleId) || { name: "Custom", cat: "Aesthetic", swatch: ["#C0C0C0", "#909090", "#606060"] };

  const prompt = buildPrompt(styleId, styleInfo, index);

  const totalKeys = state.apiKeys.length;

  for (let keyAttempt = 0; keyAttempt < totalKeys; keyAttempt++) {
    const keyIndex = (state.currentKeyIndex + keyAttempt) % totalKeys;
    const apiKey   = state.apiKeys[keyIndex];

    // Update UI key aktif
    state.currentKeyIndex = keyIndex;

    // Retry 1x per key
    for (let retry = 0; retry <= APP_CONFIG.maxRetryPerKey; retry++) {
      try {
        const result = await raceModels(apiKey, prompt);
        if (result) return parsePresetResponse(result, styleInfo, index);
      } catch (err) {
        console.warn(`Key ${keyIndex + 1} retry ${retry}: ${err.message}`);
      }
    }

    console.warn(`Key ${keyIndex + 1} gagal semua model, coba key berikutnya...`);
  }

  // Semua key habis → fallback lokal
  console.warn("Semua key & model gagal, pakai fallback lokal");
  return generateFallbackPreset(styleInfo, index);
}

/**
 * Kirim ke semua model secara parallel dengan stagger,
 * pakai Promise.race — yang respon duluan dipakai, sisanya di-abort.
 */
async function raceModels(apiKey, prompt) {
  const models    = state.models;
  const timeout   = APP_CONFIG.modelTimeout;
  const stagger   = APP_CONFIG.modelStagger;
  const controllers = models.map(() => new AbortController());

  // Buat promise per model dengan stagger
  const promises = models.map((model, i) =>
    new Promise(async (resolve, reject) => {
      // Stagger: model ke-i tunggu i * stagger ms sebelum kirim
      await sleep(i * stagger);

      // Jika sudah di-abort sebelum sempat kirim (karena model lain menang), skip
      if (controllers[i].signal.aborted) {
        reject(new Error("aborted before send"));
        return;
      }

      try {
        const text = await callOpenRouter(apiKey, model, prompt, controllers[i].signal, timeout);
        resolve({ text, modelIndex: i });
      } catch (err) {
        reject(err);
      }
    })
  );

  // Race: tunggu yang pertama berhasil (resolve)
  try {
    const winner = await promiseAnyPolyfill(promises);

    // Abort semua model lain
    controllers.forEach((ctrl, i) => {
      if (i !== winner.modelIndex) ctrl.abort();
    });

    return winner.text;
  } catch (err) {
    // Semua model gagal untuk key ini
    throw new Error("Semua model gagal untuk key ini");
  }
}

/**
 * Promise.any polyfill — resolve saat SALAH SATU promise resolve,
 * reject hanya jika SEMUA reject.
 */
function promiseAnyPolyfill(promises) {
  return new Promise((resolve, reject) => {
    let rejectedCount = 0;
    const errors = [];
    promises.forEach((p, i) => {
      p.then(val => resolve(val)).catch(err => {
        errors[i] = err;
        rejectedCount++;
        if (rejectedCount === promises.length) {
          reject(new AggregateError(errors, "All models failed"));
        }
      });
    });
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== API CALL =====
async function callOpenRouter(apiKey, model, prompt, signal, timeout = 15000) {
  // Timeout via AbortController terpisah, digabung dengan signal dari luar
  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), timeout);

  // Gabungkan signal: abort jika salah satu trigger
  const combinedSignal = anySignal([signal, timeoutController.signal]);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "https://presetforge.app",
        "X-Title": "PresetForge",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.9,
      }),
      signal: combinedSignal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";
    if (!text) throw new Error("Empty response");
    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Gabungkan beberapa AbortSignal — abort jika salah satu trigger.
 * Fallback manual jika browser tidak support AbortSignal.any
 */
function anySignal(signals) {
  if (typeof AbortSignal !== "undefined" && AbortSignal.any) {
    return AbortSignal.any(signals);
  }
  const controller = new AbortController();
  signals.forEach(sig => {
    if (sig.aborted) { controller.abort(); return; }
    sig.addEventListener("abort", () => controller.abort(), { once: true });
  });
  return controller.signal;
}

// ===== PROMPT =====
function buildPrompt(styleId, styleInfo, index) {
  const isRandom  = styleId === "random";
  const styleDesc = isRandom
    ? "completely random creative style — be unique and unexpected"
    : `"${styleInfo.name}" style (${styleInfo.cat} category)`;

  return `You are a professional photo/video colorist. Generate a unique color preset for ${styleDesc}.

Return ONLY valid JSON, no explanation, no markdown:
{
  "name": "Creative unique preset name (2-4 words, evocative, in English)",
  "description": "Short Indonesian description (max 8 words)",
  "style": "${styleInfo.cat}",
  "video": {
    "brightness": <number -50 to 50>,
    "contrast": <number -50 to 50>,
    "saturation": <number -50 to 50>,
    "temperature": <number -50 to 50>,
    "tint": <number -50 to 50>,
    "highlights": <number -100 to 100>,
    "shadows": <number -100 to 100>,
    "sharpness": <number 0 to 100>,
    "vignette": <number 0 to 100>,
    "grain": <number 0 to 100>,
    "fade": <number 0 to 100>,
    "hue_red": <number -180 to 180>,
    "hue_green": <number -180 to 180>,
    "hue_blue": <number -180 to 180>,
    "saturation_red": <number -100 to 100>,
    "saturation_green": <number -100 to 100>,
    "saturation_blue": <number -100 to 100>
  },
  "swatch": ["<hex color 1>", "<hex color 2>", "<hex color 3>"]
}

Make preset ${index + 1} unique from previous ones. Be creative with the parameters.`;
}

// ===== PARSE RESPONSE =====
function parsePresetResponse(text, styleInfo, index) {
  try {
    const clean     = text.replace(/```json|```/g, "").trim();
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    const parsed = JSON.parse(jsonMatch[0]);

    return {
      id:          `preset_${Date.now()}_${index}`,
      name:        parsed.name        || `${styleInfo.name} Preset ${index + 1}`,
      description: parsed.description || styleInfo.cat,
      style:       parsed.style       || styleInfo.cat,
      swatch:      parsed.swatch      || styleInfo.swatch,
      video:       parsed.video       || {},
      type:        state.presetType,
      generatedAt: new Date().toISOString(),
    };
  } catch (e) {
    return generateFallbackPreset(styleInfo, index);
  }
}

// ===== FALLBACK LOKAL =====
function generateFallbackPreset(styleInfo, index) {
  const seed = index * 137 + Date.now() % 1000;
  const rng  = (min, max, offset = 0) => {
    const val = Math.sin(seed + offset) * 10000;
    return Math.round((val - Math.floor(val)) * (max - min) + min);
  };

  const catPresets = {
    "Korean":    { brightness: rng(5,20,1),   contrast: rng(-10,10,2), saturation: rng(-20,10,3), temperature: rng(-10,10,4), shadows: rng(10,40,5),  fade: rng(10,30,6), grain: rng(0,15,7) },
    "Cinematic": { brightness: rng(-20,5,1),  contrast: rng(10,40,2),  saturation: rng(-30,0,3),  temperature: rng(-20,20,4), shadows: rng(-30,-5,5), highlights: rng(-20,10,6), vignette: rng(20,50,7) },
    "Y2K":       { brightness: rng(0,20,1),   contrast: rng(0,30,2),   saturation: rng(10,50,3),  temperature: rng(-30,30,4), grain: rng(10,40,5),   sharpness: rng(30,70,6) },
    "Vintage":   { brightness: rng(-10,10,1), contrast: rng(-10,20,2), saturation: rng(-40,-10,3), temperature: rng(10,40,4), fade: rng(20,50,5),    grain: rng(20,60,6) },
    "Moody":     { brightness: rng(-30,-5,1), contrast: rng(10,40,2),  saturation: rng(-20,10,3), shadows: rng(-40,-10,4),   vignette: rng(30,70,5) },
    "Minimal":   { brightness: rng(5,20,1),   contrast: rng(-10,10,2), saturation: rng(-30,-5,3), temperature: rng(-5,5,4),  fade: rng(5,20,5) },
    "Aesthetic": { brightness: rng(0,15,1),   contrast: rng(-10,15,2), saturation: rng(-15,15,3), temperature: rng(0,20,4),  fade: rng(5,25,5) },
    "Neon":      { brightness: rng(0,10,1),   contrast: rng(20,50,2),  saturation: rng(30,80,3),  sharpness: rng(40,80,4) },
    "Warm":      { brightness: rng(0,15,1),   contrast: rng(0,20,2),   saturation: rng(0,20,3),   temperature: rng(20,50,4) },
    "Cool":      { brightness: rng(0,10,1),   contrast: rng(0,15,2),   saturation: rng(-20,5,3),  temperature: rng(-40,-10,4) },
    "Food":      { brightness: rng(5,20,1),   contrast: rng(5,25,2),   saturation: rng(10,30,3),  temperature: rng(5,25,4) },
  };

  const defaults  = { brightness: 0, contrast: 0, saturation: 0, temperature: 0, tint: 0, highlights: 0, shadows: 0, sharpness: 20, vignette: 0, grain: 0, fade: 0, hue_red: 0, hue_green: 0, hue_blue: 0, saturation_red: 0, saturation_green: 0, saturation_blue: 0 };
  const catParams = catPresets[styleInfo.cat] || {};
  const video     = { ...defaults, ...catParams };

  const names = ["Soft Dream", "Urban Glow", "Film Noir", "Golden Touch", "Night City", "Morning Dew", "Faded Memory", "Neon Soul", "Silk Light", "Dark Matter"];
  const name  = `${styleInfo.name} — ${names[index % names.length]}`;

  return {
    id:          `preset_${Date.now()}_${index}`,
    name,
    description: `Preset ${styleInfo.cat} premium`,
    style:       styleInfo.cat,
    swatch:      styleInfo.swatch,
    video,
    type:        state.presetType,
    generatedAt: new Date().toISOString(),
    isFallback:  true,
  };
}

// ===== DISPLAY PRESET =====
function appendPresetItem(preset) {
  const list = document.getElementById("presetList");
  const div  = document.createElement("div");
  div.className = "preset-item";
  div.style.animationDelay = `${state.generatedPresets.length * 0.03}s`;

  const sw     = preset.swatch || ["#808080", "#606060", "#404040"];
  const badges = [];
  if (preset.type === "both" || preset.type === "video") badges.push(`<span class="preset-badge badge-xml">.xml</span>`);
  if (preset.type === "both" || preset.type === "photo") badges.push(`<span class="preset-badge badge-xmp">.xmp</span>`);
  if (preset.isFallback) badges.push(`<span class="preset-badge" style="background:rgba(255,100,100,0.15);color:#ff6464;">fallback</span>`);

  div.innerHTML = `
    <div class="preset-swatch" style="background: linear-gradient(135deg, ${sw[0]}, ${sw[1]}, ${sw[2]})"></div>
    <div class="preset-info">
      <div class="preset-name">${preset.name}</div>
      <div class="preset-meta">${preset.style} · ${preset.description}</div>
      <div class="preset-badges">${badges.join("")}</div>
    </div>
    <button class="preset-download" data-id="${preset.id}">↓ Download</button>
  `;

  div.querySelector(".preset-download").addEventListener("click", () => downloadSingle(preset, state.generatedPresets.length - 1));
  list.appendChild(div);
}

function finalizeGenerate(total) {
  state.isGenerating = false;
  const btn = document.getElementById("generateBtn");
  btn.disabled = false;
  document.getElementById("generateBtnText").textContent = "Generate Preset";
  document.getElementById("progressSection").style.display = "none";

  if (state.generatedPresets.length === 0) {
    alert("Tidak ada preset yang berhasil digenerate. Cek API key & model di Settings.");
    return;
  }

  const resultsSection = document.getElementById("resultsSection");
  resultsSection.style.display = "block";
  document.getElementById("resultsTitle").textContent = `${state.generatedPresets.length} Preset Siap!`;

  const typeLabel = state.presetType === "both" ? ".xml + .xmp" : state.presetType === "video" ? ".xml (CapCut)" : ".xmp (Lightroom)";
  document.getElementById("resultsSub").textContent = `${state.generatedPresets.length} file ${typeLabel} siap download`;

  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });

  const styleName = state.activeTab === "random"
    ? "Full Random"
    : state.activeTab === "specific"
    ? (STYLES.find(s => s.id === state.selectedStyle)?.name || "Style")
    : `${state.selectedMulti.length} style`;

  const histEntry = {
    id:      `hist_${Date.now()}`,
    title:   `${state.generatedPresets.length} Preset — ${styleName}`,
    count:   state.generatedPresets.length,
    type:    state.presetType,
    date:    new Date().toLocaleString("id-ID"),
    presets: [...state.generatedPresets],
  };
  state.history.unshift(histEntry);
  saveToStorage();
}

// ===== DOWNLOAD =====
function generateXML(preset) {
  const v   = preset.video || {};
  const get = (key, def = 0) => (v[key] !== undefined ? v[key] : def);
  return `<?xml version="1.0" encoding="UTF-8"?>
<CapCutPreset version="2.0">
  <Name>${escapeXml(preset.name)}</Name>
  <Description>${escapeXml(preset.description)}</Description>
  <Style>${escapeXml(preset.style)}</Style>
  <Adjustments>
    <Brightness>${get("brightness")}</Brightness>
    <Contrast>${get("contrast")}</Contrast>
    <Saturation>${get("saturation")}</Saturation>
    <Temperature>${get("temperature")}</Temperature>
    <Tint>${get("tint")}</Tint>
    <Highlights>${get("highlights")}</Highlights>
    <Shadows>${get("shadows")}</Shadows>
    <Sharpness>${get("sharpness", 20)}</Sharpness>
    <Vignette>${get("vignette")}</Vignette>
    <Grain>${get("grain")}</Grain>
    <Fade>${get("fade")}</Fade>
  </Adjustments>
  <HSL>
    <HueRed>${get("hue_red")}</HueRed>
    <HueGreen>${get("hue_green")}</HueGreen>
    <HueBlue>${get("hue_blue")}</HueBlue>
    <SaturationRed>${get("saturation_red")}</SaturationRed>
    <SaturationGreen>${get("saturation_green")}</SaturationGreen>
    <SaturationBlue>${get("saturation_blue")}</SaturationBlue>
  </HSL>
  <GeneratedAt>${preset.generatedAt}</GeneratedAt>
</CapCutPreset>`;
}

function generateXMP(preset) {
  const v      = preset.video || {};
  const get    = (key, def = 0) => (v[key] !== undefined ? v[key] : def);
  const toXmpVal = (val, scale = 1) => (val * scale / 100).toFixed(3);

  return `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
      crs:PresetType="Normal"
      crs:Name="${escapeXml(preset.name)}"
      crs:Description="${escapeXml(preset.description)}"
      crs:Exposure2012="${toXmpVal(get("brightness"), 2)}"
      crs:Contrast2012="${get("contrast")}"
      crs:Highlights2012="${get("highlights")}"
      crs:Shadows2012="${get("shadows")}"
      crs:Whites2012="${Math.round(get("highlights") * 0.6)}"
      crs:Blacks2012="${Math.round(get("shadows") * 0.6)}"
      crs:Clarity2012="0"
      crs:Vibrance="${Math.round(get("saturation") * 0.6)}"
      crs:Saturation="${get("saturation")}"
      crs:ColorTemperature="${5500 + get("temperature") * 20}"
      crs:Tint="${get("tint")}"
      crs:Sharpness="${get("sharpness", 20)}"
      crs:LuminanceSmoothing="0"
      crs:GrainAmount="${get("grain")}"
      crs:VignetteAmount="${-get("vignette")}"
      crs:HueAdjustmentRed="${get("hue_red")}"
      crs:HueAdjustmentGreen="${get("hue_green")}"
      crs:HueAdjustmentBlue="${get("hue_blue")}"
      crs:SaturationAdjustmentRed="${get("saturation_red")}"
      crs:SaturationAdjustmentGreen="${get("saturation_green")}"
      crs:SaturationAdjustmentBlue="${get("saturation_blue")}"
      crs:ProcessVersion="11.0"
    />
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

function escapeXml(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sanitizeFilename(name, fallback = "preset") {
  const clean = String(name || "").replace(/[^a-zA-Z0-9\-_\s]/g, "").replace(/\s+/g, "_").toLowerCase().substring(0, 50).replace(/^_+|_+$/g, "");
  return clean || fallback;
}

function downloadSingle(preset, index = 0) {
  const fname = sanitizeFilename(preset.name, `preset_${index + 1}`);
  if (preset.type === "both" || preset.type === "video") downloadBlob(generateXML(preset), `${fname}.xml`, "application/xml");
  if (preset.type === "both" || preset.type === "photo") downloadBlob(generateXMP(preset), `${fname}.xmp`, "application/octet-stream");
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function downloadAll() {
  if (state.generatedPresets.length === 0) return;

  const btn = document.getElementById("downloadAllBtn");
  btn.textContent = "Membuat ZIP...";
  btn.disabled = true;

  try {
    if (typeof JSZip === "undefined") {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
        script.onload = resolve;
        script.onerror = () => reject(new Error("Gagal load JSZip — cek koneksi internet"));
        document.head.appendChild(script);
      });
    }

    const zip = new JSZip();

    state.generatedPresets.forEach((preset, i) => {
      const fname = sanitizeFilename(preset.name, `preset_${i + 1}`);
      if (preset.type === "both" || preset.type === "video") zip.file(`video_xml/${fname}_${i + 1}.xml`, generateXML(preset));
      if (preset.type === "both" || preset.type === "photo") zip.file(`foto_xmp/${fname}_${i + 1}.xmp`,  generateXMP(preset));
    });

    zip.file("README.txt", `PRESETFORGE — PAKET PRESET PREMIUM
====================================
Total: ${state.generatedPresets.length} preset
Tanggal: ${new Date().toLocaleString("id-ID")}

CARA PAKAI:
• File .xml → Import ke CapCut (untuk video)
  Edit > Filter > Import > pilih file .xml

• File .xmp → Import ke Lightroom (untuk foto)
  Develop > Presets > Import Presets > pilih file .xmp

====================================
Dibuat dengan PresetForge
`);

    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `PresetForge_${state.generatedPresets.length}presets_${Date.now()}.zip`, "application/zip");

  } catch (err) {
    alert("Gagal membuat ZIP: " + err.message);
  } finally {
    btn.textContent = "↓ Download Semua (.zip)";
    btn.disabled = false;
  }
}

// ===== HISTORY =====
function renderHistory() {
  const list = document.getElementById("historyList");
  if (state.history.length === 0) {
    list.innerHTML = `<div class="history-empty">Belum ada riwayat generate.<br>Generate preset pertamamu di halaman Generator!</div>`;
    return;
  }

  list.innerHTML = state.history.map(h => `
    <div class="history-card">
      <div class="history-card-header">
        <div class="history-card-title">${h.title}</div>
        <div class="history-card-date">${h.date}</div>
      </div>
      <div class="history-card-meta">${h.count} preset · ${h.type === "both" ? ".xml + .xmp" : h.type === "video" ? ".xml CapCut" : ".xmp Lightroom"}</div>
      <button class="history-redownload" data-id="${h.id}">↓ Download Ulang</button>
    </div>
  `).join("");

  list.querySelectorAll(".history-redownload").forEach(btn => {
    btn.addEventListener("click", async () => {
      const entry = state.history.find(h => h.id === btn.dataset.id);
      if (!entry || !entry.presets) return;
      const prevPresets = state.generatedPresets;
      state.generatedPresets = entry.presets;
      await downloadAll();
      state.generatedPresets = prevPresets;
    });
  });
}
