(() => {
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
            if (isEnabled && media.closest(`.${HIDDEN_CLASS}`)) {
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
      document.querySelectorAll(`.${HIDDEN_CLASS}`).forEach((el) => {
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
