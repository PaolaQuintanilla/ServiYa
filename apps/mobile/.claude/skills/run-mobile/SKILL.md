---
name: run-mobile
description: Build, run, and drive the A la orden mobile app (apps/mobile, Expo) on its web target. Use when asked to start mobile, run the Expo app, screenshot the mobile UI, smoke-test it, or interact with the running app in a browser.
---

The **mobile** app is **Expo SDK 56 + Expo Router**. Its native surface needs a device/emulator, so this skill drives the **web target** (`expo start --web`, Metro on port **8081**) — runnable headlessly in any browser. Drive it with `.claude/skills/run-mobile/driver.mjs`: it spawns Expo web (non-interactive), warms the on-demand bundle, screenshots the rendered RN-web tree via headless Chrome, asserts the root mounted, and tears the tree down.

All paths below are relative to `apps/mobile/`. The driver is cwd-independent — from the repo root use `apps/mobile/.claude/skills/run-mobile/driver.mjs`.

## Prerequisites

Windows. Verified with **Bun 1.2.10**, **Node 22.19**, and **Google Chrome** (falls back to Edge). One-time, from the **repo root**:

```bash
bun install
```

## Run (agent path)

```bash
node .claude/skills/run-mobile/driver.mjs          # boot Expo web → warm → screenshot → assert → teardown
node .claude/skills/run-mobile/driver.mjs --keep   # leave Metro running
```

Exit 0 means `/` served 200, a non-empty screenshot, and `id="root"` present in the DOM. **This is slow** (~1–2 min): the first request triggers Metro web bundling. Artifacts in `.claude/skills/run-mobile/out/`:

| file | what it is |
|---|---|
| `out/mobile.png` | screenshot at a phone-ish 440×900 viewport. **Open it** — should show the Expo Router tabs ("Home / Explore", "Welcome to Expo"). |
| `out/mobile-warm.png` | throwaway from the bundle-warm pass; ignore. |

## Run (human path)

```bash
bun --filter mobile web    # → http://localhost:8081 ; Ctrl-C to stop
```

Native dev (`bun --filter mobile start`, then `i`/`a` for a simulator, or scan the QR with Expo Go) is **not** verifiable headlessly here — the web target above is the agent path. Per `apps/mobile/AGENTS.md`, read https://docs.expo.dev/versions/v56.0.0/ before writing Expo code.

## Gotchas

- **First request is slow and looks dead.** Metro bundles the web app on demand; an immediate `curl http://localhost:8081/` returns `000` (connection held during bundling) even though the port is `LISTENING`. The driver waits patiently — the first `/` resolves ~10s in, then logs `Web Bundled …`.
- **It's a SPA — one screenshot pass isn't enough.** The HTML is a `#root` shell hydrated by JS. The driver takes a throwaway "warm" screenshot to force the bundle to compile/cache, then the real one, both with Chrome `--virtual-time-budget` so the RN-web bundle gets to run. Without warming, the screenshot is a blank root.
- **Expo CLI is interactive by default** and hangs waiting for keypresses. The driver sets `CI=1` to run Metro non-interactively (this also disables hot reload — fine for a one-shot drive).
- **Windows teardown.** Expo/Metro spawn a child tree; the driver kills it with `taskkill /PID <pid> /T /F`. A plain `kill` leaves Metro holding 8081.
- **Expo prints "N packages may need updating."** Expected — SDK 56 deps were deliberately loosened to `~56.0.0` because the template pinned versions not yet on npm. Not an error.

## Troubleshooting

- **`server did not answer on http://127.0.0.1:8081/` within 180s**: bundling stalled or 8081 is taken. Check `netstat -ano | grep :8081`; read the streamed `  |`-prefixed Metro output.
- **Blank `mobile.png`**: the bundle didn't finish before the screenshot. Re-run (Metro caches the bundle, so the second run is faster), or raise the `--virtual-time-budget` values in `shoot()`.
- **`No Chrome/Edge found for screenshots`**: install Chrome or edit the `CHROME` path list at the top of `driver.mjs`.
