/* Noxify — popup controller */
"use strict";

const DEFAULTS = { enabled: true, preserveImages: true, darkness: 100, sites: {} };

const globalToggle = document.getElementById("globalToggle");
const siteToggle = document.getElementById("siteToggle");
const imagesToggle = document.getElementById("imagesToggle");
const darknessRange = document.getElementById("darknessRange");
const darknessValue = document.getElementById("darknessValue");
const siteHost = document.getElementById("siteHost");
const siteHint = document.getElementById("siteHint");
const globalHint = document.getElementById("globalHint");
const siteCard = document.getElementById("siteCard");
const unsupportedCard = document.getElementById("unsupportedCard");
const resetSite = document.getElementById("resetSite");

let settings = { ...DEFAULTS };
let host = null;

function normalize(stored) {
  const rawDarkness = Number(stored.darkness);
  const darkness = Number.isFinite(rawDarkness)
    ? Math.min(100, Math.max(0, rawDarkness))
    : DEFAULTS.darkness;

  return {
    enabled: stored.enabled !== false,
    preserveImages: stored.preserveImages !== false,
    darkness,
    sites: { ...(stored.sites || {}) }
  };
}

function renderDarkness() {
  const value = Math.round(settings.darkness);
  darknessRange.value = String(value);
  darknessRange.style.setProperty("--fill", `${value}%`);
  darknessValue.textContent = `${value}%`;
}

async function readSettings() {
  return normalize(await chrome.storage.sync.get(DEFAULTS));
}

function effectiveFor(domain, state) {
  if (!domain) return state.enabled;
  const override = state.sites[domain];
  return typeof override === "boolean" ? override : state.enabled;
}

function render() {
  globalToggle.checked = settings.enabled;
  imagesToggle.checked = settings.preserveImages;
  globalHint.textContent = settings.enabled
    ? "Enabled on all websites"
    : "Turned off everywhere";
  renderDarkness();

  if (host) {
    const on = effectiveFor(host, settings);
    siteToggle.disabled = false;
    siteToggle.checked = on;
    siteHint.textContent = on ? "Dark theme is active" : "Original theme is shown";
    siteCard.classList.toggle("active", on);
    siteCard.hidden = false;
    unsupportedCard.hidden = true;
    siteHost.textContent = host;
    siteHost.title = host;

    const overridden = typeof settings.sites[host] === "boolean";
    resetSite.hidden = !overridden;
  } else {
    siteCard.hidden = true;
    unsupportedCard.hidden = false;
  }
}

async function save(patch) {
  settings = { ...settings, ...patch };
  render();
  try {
    await chrome.storage.sync.set(patch);
  } catch (error) {
    console.error("Noxify: failed to save settings", error);
  }
}

function detectHost(tab) {
  if (!tab || !tab.url) return null;
  try {
    const url = new URL(tab.url);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.hostname;
    }
  } catch (_) {
    /* ignore malformed urls */
  }
  return null;
}

globalToggle.addEventListener("change", () => {
  save({ enabled: globalToggle.checked });
});

siteToggle.addEventListener("change", () => {
  if (!host) return;
  save({ sites: { ...settings.sites, [host]: siteToggle.checked } });
});

imagesToggle.addEventListener("change", () => {
  save({ preserveImages: imagesToggle.checked });
});

darknessRange.addEventListener("input", () => {
  const value = Number(darknessRange.value);
  darknessRange.style.setProperty("--fill", `${value}%`);
  darknessValue.textContent = `${value}%`;
});

darknessRange.addEventListener("change", () => {
  save({ darkness: Number(darknessRange.value) });
});

resetSite.addEventListener("click", () => {
  if (!host) return;
  const sites = { ...settings.sites };
  delete sites[host];
  save({ sites });
});

chrome.storage.onChanged.addListener(async (_changes, area) => {
  if (area !== "sync") return;
  settings = await readSettings();
  render();
});

(async function init() {
  settings = await readSettings();

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    host = detectHost(tab);
  } catch (_) {
    host = null;
  }

  render();
})();
