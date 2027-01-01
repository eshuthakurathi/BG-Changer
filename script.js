(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const els = {
    preview: $("#preview"),
    chaos: $("#chaos"),
    chaosValue: $("#chaosValue"),
    vibeName: $("#vibeName"),
    colorReadout: $("#colorReadout"),
    colorNames: $("#colorNames"),
    hexReadout: $("#hexReadout"),
    angleReadout: $("#angleReadout"),
    statusText: $("#statusText"),
    historyCount: $("#historyCount"),
    savedLooks: $("#savedLooks"),
    savedCount: $("#savedCount"),
    studyNumber: $("#studyNumber"),
    toast: $("#toast"),
    autoBtn: $("#autoBtn"),
    studyGuide: $("#studyGuide"),
    studyToggle: $("#studyGuideToggle"),
    closeStudy: $("#closeStudyGuide")
  };

  const required = ["preview", "chaos", "generate", "modeSwitch", "undoBtn", "autoBtn", "saveBtn", "copyBtn", "clearSaved", "savedLooks"];
  const missing = required.filter((id) => !document.getElementById(id));
  if (missing.length) {
    console.error("Colour Dept: required elements missing:", missing);
    return;
  }

  const recipes = {
    citrus: ["#E5C92D", "#E75B36", "#F4E8B1"],
    bluehour: ["#1D3557", "#457B9D", "#A8DADC"],
    tomato: ["#D93826", "#EF8354", "#F2CC8F"],
    meadow: ["#52734D", "#9CAF88", "#D7C98A"],
    sorbet: ["#F49AC2", "#F7D46B", "#9AD9D6"],
    ink: ["#20221F", "#77776E", "#DEDBD2"]
  };

  const moodNames = {
    citrus: "CITRUS CLUB",
    bluehour: "BLUE HOUR",
    tomato: "TOMATO RADIO",
    meadow: "OPEN MEADOW",
    sorbet: "SORBET SHOP",
    ink: "INK & PAPER"
  };

  const titles = [
    "SUNDAY SOMEWHERE", "ORANGE THEORY", "BLUE ON MONDAY",
    "PEACH STATIC", "AFTER THE RAIN", "PICNIC SEASON",
    "WARM FREQUENCY", "SOFT LANDING", "TANGERINE DREAM",
    "OFF THE RECORD", "A LITTLE ELSEWHERE", "MORNING, MAYBE"
  ];

  const namedColours = [
    ["Ink",32,34,31],["Charcoal",55,57,53],["Slate",105,112,119],
    ["Stone Grey",145,145,132],["Cloud",220,219,210],["Paper",242,239,231],
    ["Navy",29,53,87],["Ocean Blue",37,79,112],["Sky Blue",90,160,205],
    ["Teal",40,145,135],["Mint",105,205,165],["Forest Green",65,105,75],
    ["Sage",156,175,136],["Lemon",235,215,65],["Golden Yellow",244,201,93],
    ["Peach",245,170,125],["Tangerine",235,125,55],["Coral",225,95,75],
    ["Tomato Red",210,56,38],["Rose",220,125,150],["Blush Pink",244,170,190],
    ["Lavender",175,155,220],["Lilac",195,175,220],["Chocolate",110,70,48],
    ["Sand",205,180,135],["Cream",245,230,195]
  ];

  const STORAGE_KEY = "colourDeptSaved";
  let mode = "gradient";
  let history = [];
  let saved = readSaved();
  let autoTimer = null;
  let study = 1;
  let toastTimer = null;

  const initial = {
    css: "linear-gradient(135deg, #F15B3A 0%, #F4C95D 50%, #254E70 100%)",
    name: "SUNDAY SOMEWHERE",
    colors: ["#F15B3A", "#F4C95D", "#254E70"],
    angle: 135,
    mode: "gradient"
  };
  let current = { ...initial };

  function random(max) {
    return Math.floor(Math.random() * max);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    return [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16));
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let rgb;
    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];
    return rgbToHex((rgb[0] + m) * 255, (rgb[1] + m) * 255, (rgb[2] + m) * 255);
  }

  function getColourName(hex) {
    const rgb = hexToRgb(hex);
    let closest = namedColours[0];
    let bestDistance = Infinity;
    namedColours.forEach((colour) => {
      const distance = (rgb[0] - colour[1]) ** 2 + (rgb[1] - colour[2]) ** 2 + (rgb[2] - colour[3]) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        closest = colour;
      }
    });
    return closest[0];
  }

  function createPalette() {
    const wildness = Number(els.chaos.value) / 100;
    const baseHue = random(360);
    const spread = 18 + wildness * 145;
    const saturation = 38 + random(30) + wildness * 22;
    const lightness = 38 + random(25);
    return [
      hslToHex(baseHue, saturation, lightness),
      hslToHex(baseHue + (random(2) ? 1 : -1) * spread, saturation + random(12), lightness + random(15) - 7),
      hslToHex(baseHue + (random(2) ? 1 : -1) * spread * (1.1 + wildness), saturation + random(10), lightness + random(25) - 12)
    ];
  }

  function buildBackground(colors, angle, selectedMode) {
    if (selectedMode === "solid") return colors[0];
    if (selectedMode === "mesh") {
      return [
        "radial-gradient(at 12% 18%, " + colors[0] + " 0%, transparent 58%)",
        "radial-gradient(at 86% 22%, " + colors[1] + " 0%, transparent 60%)",
        "radial-gradient(at 72% 88%, " + colors[2] + " 0%, transparent 58%)",
        "linear-gradient(135deg, " + colors[0] + ", " + colors[2] + ")"
      ].join(", ");
    }
    return "linear-gradient(" + angle + "deg, " + colors[0] + " 0%, " + colors[1] + " 52%, " + colors[2] + " 100%)";
  }

  function syncModeButtons() {
    $$("[data-mode]").forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function snapshot(item) {
    return { ...item, colors: [...item.colors] };
  }

  function updateHistoryLabel() {
    els.historyCount.textContent = "HISTORY " + String(history.length + 1).padStart(2, "0");
  }

  function paint(item, remember = true) {
    if (remember) {
      history.push(snapshot(current));
      if (history.length > 30) history.shift();
    }
    current = snapshot(item);
    mode = current.mode || mode;
    els.preview.style.background = current.css;
    els.vibeName.textContent = current.name;
    els.colorReadout.textContent = current.colors.join("  /  ");
    if (els.colorNames) {
      els.colorNames.textContent = current.colors.map(getColourName).join("  /  ");
    }
    els.hexReadout.textContent = (mode === "gradient" ? "GRADIENT" : mode.toUpperCase()) + " / " + current.colors[0];
    els.angleReadout.textContent = mode === "gradient" ? current.angle + "°" : "LIVE";
    syncModeButtons();
    study += remember ? 1 : 0;
    els.studyNumber.textContent = String(study).padStart(3, "0");
    updateHistoryLabel();
  }

  function generate(palette) {
    const colors = palette ? [...palette] : createPalette();
    const wildness = Number(els.chaos.value) / 100;
    const angle = wildness < 0.12 ? 135 : random(360);
    const item = {
      colors,
      angle,
      mode,
      css: buildBackground(colors, angle, mode),
      name: titles[random(titles.length)]
    };
    paint(item);
    els.statusText.textContent = "NEW STUDY GENERATED";
  }

  function readSaved() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.warn("Could not read saved colour studies.", error);
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      return true;
    } catch (error) {
      showToast("BROWSER STORAGE UNAVAILABLE");
      return false;
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1900);
  }

  function renderSaved() {
    els.savedCount.textContent = String(saved.length);
    els.savedLooks.replaceChildren();

    if (!saved.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Your collection is empty. Save a look when one feels right.";
      els.savedLooks.append(empty);
      return;
    }

    saved.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "saved-card";
      card.style.background = item.css;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", "Restore " + item.name);

      const title = document.createElement("span");
      title.textContent = item.name;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remove " + item.name);
      remove.addEventListener("click", (event) => {
        event.stopPropagation();
        saved.splice(index, 1);
        persist();
        renderSaved();
      });

      const restore = () => {
        paint(item);
        els.statusText.textContent = "SAVED STUDY RESTORED";
        showToast("SAVED LOOK RESTORED");
      };
      card.addEventListener("click", restore);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          restore();
        }
      });
      card.append(title, remove);
      els.savedLooks.append(card);
    });
  }

  function undo() {
    if (!history.length) {
      els.statusText.textContent = "NOTHING TO UNDO";
      showToast("NO EARLIER STUDY");
      return;
    }
    const previous = history.pop();
    paint(previous, false);
    els.statusText.textContent = "PREVIOUS STUDY RESTORED";
    updateHistoryLabel();
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Copy command failed");
  }

  $("#generate").addEventListener("click", () => generate());

  $("#modeSwitch").addEventListener("click", (event) => {
    const button = event.target.closest("[data-mode]");
    if (!button) return;
    mode = button.dataset.mode;
    syncModeButtons();
    generate();
    els.statusText.textContent = mode.toUpperCase() + " MODE";
  });

  els.chaos.addEventListener("input", () => {
    els.chaosValue.textContent = els.chaos.value + "%";
  });

  $$("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => {
      const mood = button.dataset.mood;
      if (!recipes[mood]) return;
      mode = "gradient";
      syncModeButtons();
      generate(recipes[mood]);
      els.vibeName.textContent = moodNames[mood];
      current.name = moodNames[mood];
      els.statusText.textContent = moodNames[mood] + " PALETTE APPLIED";
      $$("[data-mood]").forEach((item) => item.classList.toggle("selected", item === button));
    });
  });

  $("#undoBtn").addEventListener("click", undo);

  els.autoBtn.addEventListener("click", () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      els.autoBtn.textContent = "↻ AUTO MIX";
      els.autoBtn.classList.remove("running");
      els.statusText.textContent = "AUTO MIX PAUSED";
      return;
    }
    generate();
    autoTimer = setInterval(() => generate(), 2500);
    els.autoBtn.textContent = "Ⅱ STOP MIX";
    els.autoBtn.classList.add("running");
    els.statusText.textContent = "AUTO MIX RUNNING";
  });

  $("#saveBtn").addEventListener("click", () => {
    if (saved.length >= 12) {
      showToast("COLLECTION FULL — 12 LOOKS MAX");
      return;
    }
    saved.unshift(snapshot(current));
    if (persist()) {
      renderSaved();
      showToast("ADDED TO YOUR COLLECTION");
    }
  });

  $("#clearSaved").addEventListener("click", () => {
    if (!saved.length) {
      showToast("COLLECTION IS ALREADY EMPTY");
      return;
    }
    saved = [];
    persist();
    renderSaved();
    showToast("COLLECTION CLEARED");
  });

  $("#copyBtn").addEventListener("click", async () => {
    try {
      await copyText("background: " + current.css + ";");
      showToast("CSS COPIED TO CLIPBOARD");
    } catch (error) {
      console.error(error);
      showToast("COPY BLOCKED — USE HTTPS OR LOCALHOST");
    }
  });

  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag) || document.activeElement?.isContentEditable;
    if (event.code === "Space" && !typing && tag !== "BUTTON") {
      event.preventDefault();
      generate();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      undo();
    }
    if (event.key === "Escape" && els.studyGuide && !els.studyGuide.hidden) {
      els.studyGuide.hidden = true;
      els.studyToggle.setAttribute("aria-expanded", "false");
      els.studyToggle.querySelector("b").textContent = "↗ HOW IT WORKS";
    }
  });

  els.preview.addEventListener("pointermove", (event) => {
    const rect = els.preview.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    els.preview.style.setProperty("--mouse-x", Math.round((event.clientX - rect.left) / rect.width * 100) + "%");
    els.preview.style.setProperty("--mouse-y", Math.round((event.clientY - rect.top) / rect.height * 100) + "%");
  });

  if (els.studyToggle && els.studyGuide && els.closeStudy) {
    els.studyToggle.addEventListener("click", () => {
      const opening = els.studyGuide.hidden;
      els.studyGuide.hidden = !opening;
      els.studyToggle.setAttribute("aria-expanded", String(opening));
      els.studyToggle.querySelector("b").textContent = opening ? "× CLOSE GUIDE" : "↗ HOW IT WORKS";
      if (opening) {
        requestAnimationFrame(() => els.studyGuide.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    });

    els.closeStudy.addEventListener("click", () => {
      els.studyGuide.hidden = true;
      els.studyToggle.setAttribute("aria-expanded", "false");
      els.studyToggle.querySelector("b").textContent = "↗ HOW IT WORKS";
      els.studyToggle.focus();
    });
  }

  els.chaosValue.textContent = els.chaos.value + "%";
  renderSaved();
  paint(current, false);
})();