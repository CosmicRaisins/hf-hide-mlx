# Hide MLX Quants on Hugging Face

> Think Different™ → Upload the Same™ 47 Times.

A tiny Chrome/Chromium extension that courageously removes all the MLX (Apple
Silicon) weights from your Hugging Face feed — search results, trending, profile
listings, and model trees. Wow, so Apple's the one spamming the registry these
days, huh? If you're on CUDA/Linux it's pure noise, so this scrubs it out and
gives you back a feed full of models you can actually run.

## What it hides

A model card/row is hidden if **any** of these is true (each toggleable in the popup):

- the repo is under the **`mlx-community`** org, or
- the repo name carries an MLX/Apple-Silicon scheme token — **`mlx`** or **`jang`**
  (the JANG family: `JANG_2L` / `JANG_4M` / `JANGTQ`), e.g. `Qwen3-8B-mlx-4bit` or
  `Gemma-4-26B-A4B-JANG_2L-CRACK`, or
- the card carries an explicit MLX **library/`other` tag** link.

It re-applies on infinite scroll and client-side navigation (MutationObserver +
history hooks), and matches on the repo path / org — not HF's hashed CSS
classes — so it keeps working when HF reshuffles their markup.

## Install (unpacked)

1. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`).
2. Toggle **Developer mode** on (top right).
3. Click **Load unpacked** and select this folder (`hf-hide-mlx/`).
4. Visit https://huggingface.co/models — MLX repos are gone. Click the toolbar
   icon to toggle behavior or see how many were hidden on the page.

To temporarily let the Apple Silicon back in, click the icon and uncheck
**Enabled** (no reload needed).

## Notes / tuning

- Disable **"Hide MLX-scheme names"** if you ever want to keep individual-uploader
  repos and only drop the `mlx-community` org.
- The name match treats `mlx` as a whole token and `jang` as a prefix, so
  `mlxbert`/`django` stay safe. Add more **verified** MLX scheme tokens to
  `NAME_RE` in `content.js`; DWQ is excluded on purpose (it collides with the
  non-MLX `DwQ-R1` family).
- Firefox: works with minor packaging differences (it also supports MV3); load
  via `about:debugging` → "Load Temporary Add-on".

## Permissions

- `storage` — remembers your toggle settings.
- host access to `https://huggingface.co/*` — runs the content script that hides
  cards and reports the per-page hidden count to the popup.

No data is collected, transmitted, or shared. Everything runs locally in your
browser. Courageously.

## License

MIT — see [LICENSE](LICENSE).
