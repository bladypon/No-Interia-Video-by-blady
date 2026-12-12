export interface ExtensionFileEntry {
  path: string;
  description: string;
  content: string;
  language: string;
}

export const ICON_ASSETS = [
  {
    zipPath: 'icons/icon16.png',
    publicUrl: '/assets/aistudio/icon16_7790f7e7.png',
    size: '16 × 16 px',
    usage: 'Pasek narzędzi Chrome (action.default_icon)',
  },
  {
    zipPath: 'icons/icon32.png',
    publicUrl: '/assets/aistudio/icon32_1abd9471.png',
    size: '32 × 32 px',
    usage: 'Pasek narzędzi HiDPI / Retina',
  },
  {
    zipPath: 'icons/icon48.png',
    publicUrl: '/assets/aistudio/icon48_2800d838.png',
    size: '48 × 48 px',
    usage: 'Lista rozszerzeń oraz okienko popup.html',
  },
  {
    zipPath: 'icons/icon128.png',
    publicUrl: '/assets/aistudio/icon128_32151514.png',
    size: '128 × 128 px',
    usage: 'Chrome Web Store i karta szczegółów',
  },
] as const;

export const MANIFEST_JSON = `{
  "manifest_version": 3,
  "name": "no interia video by blady",
  "version": "1.0.1",
  "description": "Ukrywa pływające i wyskakujące okienko wideo w prawym dolnym rogu na wszystkich stronach i podstronach interia.pl.",
  "permissions": [
    "storage"
  ],
  "icons": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "action": {
    "default_title": "no interia video by blady",
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    },
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": [
        "*://*.interia.pl/*",
        "*://interia.pl/*"
      ],
      "css": [
        "styles.css"
      ],
      "js": [
        "content.js"
      ],
      "run_at": "document_start"
    }
  ]
}
`;

export const CONTENT_JS = `(() => {
  const ENABLED_CLASS = "interia-hide-enabled";
  const HIDDEN_CLASS = "interia-hide-popup-video";
  const guardedVideos = new WeakSet();
  let isEnabled = true;
  let scanScheduled = false;
  let observer = null;

  document.documentElement.classList.add(ENABLED_CLASS);

  function pauseAndMuteMedia(root) {
    const videos = [];
    if (root.tagName === "VIDEO" || root.tagName === "AUDIO") {
      videos.push(root);
    }
    if (root.querySelectorAll) {
      videos.push(...root.querySelectorAll("video, audio"));
    }

    for (const media of videos) {
      media.muted = true;
      media.autoplay = false;
      try {
        media.pause();
      } catch (_) {}

      if (!guardedVideos.has(media)) {
        guardedVideos.add(media);
        media.addEventListener(
          "play",
          () => {
            if (isEnabled && media.closest(\`.\${HIDDEN_CLASS}\`)) {
              media.muted = true;
              try {
                media.pause();
              } catch (_) {}
            }
          },
          true
        );
      }
    }
  }

  function isBottomRightPopup(el) {
    if (!el || el === document.body || el === document.documentElement) {
      return false;
    }
    if (el.classList.contains(HIDDEN_CLASS)) {
      return true;
    }

    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }

    if (style.position !== "fixed" && style.position !== "sticky") {
      return false;
    }

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Pomijamy zbyt małe elementy oraz pełnoekranowe okna
    if (rect.width < 140 || rect.height < 80) return false;
    if (rect.width > vw * 0.75 || rect.height > vh * 0.75) return false;

    // Prawy dolny róg ekranu
    const inRightHalf = rect.right >= vw * 0.6 && rect.left >= vw * 0.25;
    const inBottomHalf = rect.bottom >= vh * 0.55 && rect.top >= vh * 0.25;

    return inRightHalf && inBottomHalf;
  }

  function hideElement(el) {
    if (!el || !isEnabled) return;
    pauseAndMuteMedia(el);
    if (!el.classList.contains(HIDDEN_CLASS)) {
      el.classList.add(HIDDEN_CLASS);
      el.style.setProperty("display", "none", "important");
    }
  }

  function findFloatingContainerFromNode(node) {
    let current = node;
    let bestMatch = null;

    while (current && current !== document.body && current !== document.documentElement) {
      if (isBottomRightPopup(current)) {
        bestMatch = current;
      }
      current = current.parentElement;
    }
    return bestMatch;
  }

  function scanAndHide() {
    scanScheduled = false;
    if (!isEnabled || !document.body) return;

    const mediaNodes = document.querySelectorAll(
      'video, iframe[src*="video"], iframe[src*="player"], iframe[src*="interia"], iframe[src*="polsat"], iframe[src*="ipla"], iframe[src*="youtube"], iframe[src*="embed"], iframe[allow*="autoplay"]'
    );

    for (const node of mediaNodes) {
      const floatingContainer = findFloatingContainerFromNode(node);
      if (floatingContainer) {
        hideElement(floatingContainer);
      }
    }

    const playerCandidates = document.querySelectorAll(
      '[class*="video" i], [class*="player" i], [id*="video" i], [id*="player" i], [class*="outstream" i], [class*="inread" i]'
    );

    for (const el of playerCandidates) {
      if (isBottomRightPopup(el)) {
        hideElement(el);
      }
    }
  }

  function scheduleScan() {
    if (!isEnabled || scanScheduled) return;
    scanScheduled = true;
    requestAnimationFrame(scanAndHide);
  }

  function setEnabledState(enabled) {
    isEnabled = enabled;
    if (isEnabled) {
      document.documentElement.classList.add(ENABLED_CLASS);
      scanAndHide();
    } else {
      document.documentElement.classList.remove(ENABLED_CLASS);
      document.querySelectorAll(\`.\${HIDDEN_CLASS}\`).forEach((el) => {
        el.classList.remove(HIDDEN_CLASS);
        if (el.style.getPropertyValue("display") === "none") {
          el.style.removeProperty("display");
        }
      });
    }
  }

  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get({ enabled: true }, (result) => {
      setEnabledState(Boolean(result.enabled));
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.enabled) {
        setEnabledState(Boolean(changes.enabled.newValue));
      }
    });
  }

  observer = new MutationObserver(scheduleScan);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style"]
  });

  window.addEventListener("scroll", scheduleScan, { passive: true });
  window.addEventListener("resize", scheduleScan, { passive: true });
  document.addEventListener("DOMContentLoaded", scanAndHide);
  window.addEventListener("load", scanAndHide);

  scanAndHide();
})();
`;

export const STYLES_CSS = `/* Ukrywanie kontenera wykrytego przez content.js */
html.interia-hide-enabled .interia-hide-popup-video {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
  width: 0 !important;
  height: 0 !important;
  max-width: 0 !important;
  max-height: 0 !important;
  overflow: hidden !important;
}

/* Natychmiastowe ukrycie znanych kontenerów pływającego / przyklejonego wideo na interia.pl */
html.interia-hide-enabled [class*="stickyVideo"],
html.interia-hide-enabled [class*="sticky-video"],
html.interia-hide-enabled [class*="StickyVideo"],
html.interia-hide-enabled [class*="floatingVideo"],
html.interia-hide-enabled [class*="floating-video"],
html.interia-hide-enabled [class*="FloatingVideo"],
html.interia-hide-enabled [class*="pip-player"],
html.interia-hide-enabled [class*="mini-player"],
html.interia-hide-enabled [class*="miniPlayer"] {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
`;

export const POPUP_HTML = `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Interia.pl - Ukrywanie wideo</title>
  <style>
    body {
      font-family: "Segoe UI", Tahoma, sans-serif;
      width: 260px;
      margin: 0;
      padding: 16px;
      background: #ffffff;
      color: #1f2937;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .header img {
      width: 28px;
      height: 28px;
      border-radius: 6px;
    }
    h1 {
      font-size: 15px;
      margin: 0;
      color: #111827;
    }
    p {
      font-size: 12px;
      line-height: 1.45;
      margin: 0 0 14px 0;
      color: #4b5563;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border-radius: 8px;
      background: #f3f4f6;
    }
    .status {
      font-size: 13px;
      font-weight: 600;
    }
    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="icons/icon48.png" alt="Ikona rozszerzenia">
    <h1>Interia.pl – Blokada wideo</h1>
  </div>
  <p>Automatycznie wycisza i ukrywa wyskakujące okienko wideo w prawym dolnym rogu na wszystkich podstronach interia.pl.</p>
  <label class="row">
    <span class="status" id="statusText">Włączone</span>
    <input type="checkbox" id="toggleEnabled" checked>
  </label>
  <script src="popup.js"></script>
</body>
</html>
`;

export const POPUP_JS = `document.addEventListener("DOMContentLoaded", () => {
  const checkbox = document.getElementById("toggleEnabled");
  const statusText = document.getElementById("statusText");

  function updateUI(enabled) {
    checkbox.checked = enabled;
    statusText.textContent = enabled ? "Włączone" : "Wyłączone";
    statusText.style.color = enabled ? "#047857" : "#b91c1c";
  }

  chrome.storage.local.get({ enabled: true }, (result) => {
    updateUI(Boolean(result.enabled));
  });

  checkbox.addEventListener("change", () => {
    const enabled = checkbox.checked;
    chrome.storage.local.set({ enabled }, () => {
      updateUI(enabled);
    });
  });
});
`;

export const EXTENSION_FILES: ExtensionFileEntry[] = [
  {
    path: 'manifest.json',
    description: 'Konfiguracja Manifest V3 — wskazuje ikony w folderze icons/',
    content: MANIFEST_JSON,
    language: 'json',
  },
  {
    path: 'content.js',
    description: 'Wycisza i ukrywa pływający odtwarzacz w prawym dolnym rogu',
    content: CONTENT_JS,
    language: 'javascript',
  },
  {
    path: 'styles.css',
    description: 'Natychmiastowe reguły CSS ukrywające znane kontenery wideo',
    content: STYLES_CSS,
    language: 'css',
  },
  {
    path: 'popup.html',
    description: 'Okienko wtyczki z ikoną icons/icon48.png i przełącznikiem',
    content: POPUP_HTML,
    language: 'html',
  },
  {
    path: 'popup.js',
    description: 'Obsługa zapisu stanu włączone/wyłączone w chrome.storage.local',
    content: POPUP_JS,
    language: 'javascript',
  },
];
