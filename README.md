# Noxify — Dark Mode for Every Website

A lightweight Chrome extension (Manifest V3) that turns **every website** into a dark theme.
Toggle it globally or per site, and keep photos/videos looking natural.

## Features

- **Universal dark mode** — works on any `http`, `https`, or `file` page, even sites without their own dark theme.
- **True black darkness** — the Darkness slider goes from 0% to 100% (default 100%) for deep black backgrounds and low-glare viewing.
- **Per-site control** — disable Noxify on sites that already have a good dark theme.
- **Restore photos** — images, videos, and canvas stay true-to-color (on by default).
- **Instant updates** — changes are saved to `chrome.storage.sync` and applied live, no page reload needed.
- **Dark scrollbars** and a small, polished popup UI.

## Install (Load unpacked)

1. Download or clone this folder.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `noxify` folder (the one containing `manifest.json`).
5. Pin **Noxify** from the puzzle-piece menu, then open any website and click the icon.

> Works in Chrome, Edge, Brave, and other Chromium-based browsers.

## Usage

- Click the toolbar icon to open the popup.
- **Dark mode** — master switch for all websites.
- **Darkness** — drag right for deeper black backgrounds and dimmer highlights; 100% is true black.
- **This site** — override the theme for the current domain only.
  Use **Reset this site** to fall back to the global setting.
- **Restore photos** — re-inverts images, videos, and canvas so they show their real colors.
  Turn it off if dark logos on light sites become hard to see.

## How it works

Noxify runs a content script at `document_start` and adds a `noxify-dark` class to `<html>`.
The injected CSS inverts the page (`filter: invert(100%) hue-rotate(180deg)`), then applies
`brightness()` and `contrast()` to deepen backgrounds and dim highlights. The brightness
value is driven by the **Darkness** slider through a `--noxify-brightness` CSS variable. At
100%, Noxify uses a darker brightness baseline and a true black page background for a deeper
look. Media is re-inverted when **Restore photos** is enabled so photos keep their real colors.

## Project structure

```text
noxify/
├── manifest.json
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── src/
│   ├── content.css    # dark theme styles
│   ├── content.js     # applies/removes theme based on saved settings
│   ├── popup.html     # toolbar popup
│   ├── popup.css      # popup styling
│   └── popup.js       # popup logic + storage
├── tools/
│   └── make-icons.ps1
└── README.md
```

## Notes & limitations

- Some sites with complex custom theming, canvas apps, or CSS background photos may look imperfect;
  use the per-site toggle for those.
- Browser-internal pages (`chrome://...`, the Chrome Web Store) cannot be themed by extensions.
- Because the whole page is filtered, extremely heavy pages may use slightly more GPU; the filter
  itself is handled by the browser compositor.