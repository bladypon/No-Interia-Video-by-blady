document.addEventListener("DOMContentLoaded", () => {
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
