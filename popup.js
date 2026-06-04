const DEFAULTS = { enabled: true, hideMlxCommunity: true, matchName: true };
const KEYS = Object.keys(DEFAULTS);

chrome.storage.local.get(DEFAULTS, (s) => {
  KEYS.forEach((k) => { document.getElementById(k).checked = !!s[k]; });
});

KEYS.forEach((k) => {
  document.getElementById(k).addEventListener("change", (e) => {
    chrome.storage.local.set({ [k]: e.target.checked });
  });
});

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab || !tab.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "hf-mlx-count" }, (n) => {
    if (chrome.runtime.lastError) {
      document.getElementById("count").textContent = "Open a huggingface.co tab";
      return;
    }
    document.getElementById("count").textContent = (n || 0) + " MLX repo(s) hidden on this page";
  });
});
