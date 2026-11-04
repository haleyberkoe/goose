# Goose browser playground

Runs the real goose desktop UI in a normal browser tab, so you can tweak the
look and see changes immediately. No Rust build needed.

## Start it

From `ui/desktop`:

```bash
pnpm playground
```

Then open http://localhost:5199. Press `Ctrl+C` to stop.

## The tabs

| Tab | What it shows | Settings it uses |
| --- | --- | --- |
| **Goose app** | The full app: home screen, sidebar, chat (works for real) | Your real goose settings |
| **Current onboarding** | Today's onboarding, exactly as it ships | Throwaway |
| **New onboarding** | The redesign prototype | Throwaway |

"Throwaway" settings live in `~/.goose-playground/fresh`. They're wiped every
launch and whenever you press **Reset onboarding**, and API keys typed there
never reach your real Mac Keychain.

## Where to edit

**The redesigned onboarding (New onboarding tab).** These files are prototypes
and never ship in the real app:

| What you see | File |
| --- | --- |
| Welcome screen | `playground/new-onboarding/NewOnboarding.tsx` |
| "Want to build your own agent?" (OIK) card | `playground/new-onboarding/OikCard.tsx` |
| "Start instantly" (Mesh LLM) card | `playground/new-onboarding/MeshStartCard.tsx` |
| Mesh connection logic (model choice) | `playground/new-onboarding/mesh.ts` |
| Jellyfish logo + mesh grid (currently unused, kept for reuse) | `playground/new-onboarding/MeshJellyfish.tsx`, `MeshGridBackdrop.tsx` |
| Spiral colors and gradient | `playground/new-onboarding/spiral.ts` |
| Local model / provider cards | `playground/new-onboarding/ProviderSelector.tsx` |
| "You're connected" screen | `playground/new-onboarding/OnboardingSuccess.tsx` |
| Images | put them in `playground/new-onboarding/` and `import` them |

**The real app (Goose app and Current onboarding tabs):**

| What you see | File |
| --- | --- |
| Onboarding screens | `src/components/onboarding/` |
| Home screen (clock, greeting, chat box) | `src/components/Hub.tsx` |
| Build Your Own Agent (OIK) page | `src/components/gdk/BuildAgentView.tsx` |
| Sidebar items | `src/hooks/useNavigationItems.ts` |
| Colors and theme | `src/styles/main.css`, `src/theme/` |

Save a file and the page updates by itself, including text changes.

## Mesh LLM ("Start instantly")

The new onboarding's main option uses [Mesh LLM](https://github.com/Mesh-LLM/mesh-llm),
which serves open models from a public community network with no account or
API key. If it's installed (`brew install Mesh-LLM/tap/mesh-llm`), the
playground joins the public mesh automatically in client-only mode: it uses
the mesh but doesn't share this computer's compute. It stops when the
playground stops.

Clicking **Start chatting** registers Mesh LLM as a goose custom provider
(`http://127.0.0.1:9337/v1`, no key), picks the largest usable model, and
switches the **Goose app** tab to that setup (the top bar says so; **Reset
onboarding** switches it back to your real settings). Which models are
available depends on who is sharing at the moment.

Community models have small context windows (about 16k tokens today), so the
onboarding also sets `GOOSE_CONTEXT_LIMIT` to 14000 in the throwaway settings;
goose then summarizes long chats instead of erroring. Very large inputs (e.g. a
48 KB web page) still won't fit: demo with small, concrete tasks.

## How it works

- `start.mjs` starts two real `goose` backends (your settings + throwaway),
  a tiny reset service, and the Vite dev server. The backend program is copied
  once from your downloaded Goose.app into `src/bin/`.
- `index.html` is the tab bar; each tab is a frame showing `app.html` or
  `new-onboarding.html`. `?backend=fresh` picks the throwaway backend.
- `browser-shim.ts` stands in for desktop-only features (file pickers, extra
  windows, dock icon). Those buttons do nothing in the browser.

## Before you ship text changes to the real app

The real app reads text from a compiled translation file. After changing
wording in `src/`, run `pnpm i18n:extract` so the desktop app picks it up too.
