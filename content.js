// Hide MLX Quants on Hugging Face — content script.
// Matches on stable signals (repo path + mlx-community org), NOT on HF's
// hashed CSS classes, so it survives their frequent markup changes.
(() => {
  "use strict";

  const DEFAULTS = { enabled: true, hideMlxCommunity: true, matchName: true };
  let settings = { ...DEFAULTS };

  const MARK = "data-hf-mlx-hidden";

  // First-path segments that are HF routes, not user/org names.
  const ROUTES = new Set([
    "models", "datasets", "spaces", "docs", "blog", "join", "login", "logout",
    "settings", "organizations", "pricing", "tasks", "search", "collections",
    "posts", "new", "notifications", "chat", "enterprise", "subscribe", "api"
  ]);

  // MLX / Apple-Silicon quant-scheme tokens as they appear in repo NAMES. Some
  // MLX repos brand the scheme instead of saying "mlx" — both verified via the
  // HF API as library_name=mlx + tag "apple-silicon":
  //   mlx          whole token  (Model-mlx-4bit, MODEL-MLX-8bit)
  //   jang (prefix)             (Gemma-4-26B-A4B-JANG_2L-CRACK, …-JANG_4M, …-JANGTQ)
  // "dwq" is intentionally excluded: it collides with non-MLX names such as
  // "DwQ-R1" (a transformers finetune). Only add schemes confirmed MLX-only.
  const NAME_RE = /(?:^|[^a-z])mlx(?:[^a-z]|$)|(?:^|[^a-z])jang/i;

  function parse(href) {
    if (!href || href[0] !== "/") return null;
    const m = href.match(/^\/([^/?#]+)(?:\/([^/?#]+))?/);
    return m ? { author: m[1], name: m[2] || "" } : null;
  }

  function linkIsMlx(href) {
    if (/[?&](library|other)=mlx\b/i.test(href)) return true; // an MLX tag/filter link
    const p = parse(href);
    if (!p || ROUTES.has(p.author)) return false;
    if (settings.hideMlxCommunity && p.author.toLowerCase() === "mlx-community") return true;
    if (settings.matchName && p.name && NAME_RE.test(p.name)) return true;
    return false;
  }

  function cardIsMlx(card) {
    for (const a of card.querySelectorAll('a[href^="/"]')) {
      if (linkIsMlx(a.getAttribute("href"))) return true;
    }
    return false;
  }

  function setHidden(el, hide) {
    if (hide) {
      if (el.getAttribute(MARK) !== "1") {
        el.setAttribute(MARK, "1");
        el.style.setProperty("display", "none", "important");
      }
    } else if (el.hasAttribute(MARK)) {
      el.removeAttribute(MARK);
      el.style.removeProperty("display");
    }
  }

  function unhideAll() {
    document.querySelectorAll("[" + MARK + "]").forEach((el) => setHidden(el, false));
  }

  function run() {
    if (!settings.enabled) { unhideAll(); window.__hfMlxHidden = 0; return; }

    // 1) Result/listing cards (search, trending, profile "models" tabs).
    document.querySelectorAll("article").forEach((card) => setHidden(card, cardIsMlx(card)));

    // 2) Standalone rows (model tree / quantizations, related models, search box).
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      if (a.closest("article")) return; // handled as a card above
      if (linkIsMlx(a.getAttribute("href"))) setHidden(a.closest("li, tr") || a, true);
    });

    // Count current hidden nodes directly — immune to rows with multiple matches.
    window.__hfMlxHidden = document.querySelectorAll("[" + MARK + "]").length;
  }

  // Debounced re-run on DOM churn / SPA navigation.
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; run(); });
  }

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true
  });

  for (const fn of ["pushState", "replaceState"]) {
    const orig = history[fn];
    history[fn] = function () { const r = orig.apply(this, arguments); schedule(); return r; };
  }
  addEventListener("popstate", schedule);
  document.addEventListener("DOMContentLoaded", schedule);

  // Reply to the popup's count request (avoids needing the "scripting" permission).
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "hf-mlx-count") sendResponse(window.__hfMlxHidden || 0);
  });

  // Load settings, then run. Re-apply live when the popup changes them.
  chrome.storage.local.get(DEFAULTS, (s) => { settings = { ...DEFAULTS, ...s }; run(); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const k in changes) settings[k] = changes[k].newValue;
    unhideAll();
    run();
  });
})();
