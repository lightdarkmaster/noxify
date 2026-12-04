/* Noxify — content script
   Applies / removes the dark theme class based on synced settings.
   Runs at document_start so the theme is active before first paint. */
(() => {
  "use strict";

  const DEFAULTS = { enabled: true, preserveImages: true, darkness: 100, sites: {} };
  const MIN_BRIGHTNESS = 0.35;
  const CLASS_DARK = "noxify-dark";
  const CLASS_IMAGES = "noxify-preserve-images";

  let settings = { ...DEFAULTS };
  let ready = false;

  function hostname() {
    try {
      return location.hostname || "";
    } catch (_) {
      return "";
    }
  }

  function isEnabled() {
    const host = hostname();
    const override = host && settings.sites ? settings.sites[host] : undefined;
    if (typeof override === "boolean") return override;
    return settings.enabled !== false;
  }

  function brightnessFor(darkness) {
    return 1 - (darkness / 100) * (1 - MIN_BRIGHTNESS);
  }

  function apply() {
    const root = document.documentElement;
    if (!root || !ready) return;

    const on = isEnabled();
    root.classList.toggle(CLASS_DARK, on);
    root.classList.toggle(CLASS_IMAGES, on && settings.preserveImages !== false);

    if (on) {
      root.style.setProperty(
        "--noxify-brightness",
        brightnessFor(settings.darkness).toFixed(3)
      );
    }
  }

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

  function refresh() {
    chrome.storage.sync.get(DEFAULTS, (stored) => {
      settings = normalize(stored);
      ready = true;
      apply();
    });
  }

  function waitForRoot() {
    if (document.documentElement) {
      apply();
      return;
    }
    const observer = new MutationObserver(() => {
      if (document.documentElement) {
        observer.disconnect();
        apply();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  }

  refresh();
  waitForRoot();

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "sync") refresh();
  });
})();
