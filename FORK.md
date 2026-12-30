# Personal fork notes

This is [@thhardesty's](https://github.com/thhardesty/hermes-agent) fork of
[NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent). It is upstream
`main` plus a small set of local patches that live on the `personal/main` branch. Everything
else — docs, install instructions, feature descriptions — is upstream's and is kept unmodified
so it stays accurate and merges cleanly.

## What is different from upstream

### 1. Composer spellcheck (opt-in)

Desktop spellcheck was off because it flags code, paths and slash commands. This patch makes
it opt-in instead, and works around two Electron/Chromium traps so it actually works on Linux:

| Config key | Default | Meaning |
|---|---|---|
| `desktop.editor.spellcheck` | `false` | Underline misspelled words in the chat composer and the message-edit composer. Right-click a flagged word for suggestions. Text is only flagged — `autoCorrect`/`autoCapitalize` stay off. |
| `desktop.editor.language` | `""` (system) | BCP-47 tag for the spellchecker (e.g. `en-US`, `de-DE`). |

- Settings → text field shows both keys; changing either needs a **desktop app restart**
  (the language is bridged into Electron's session dictionary at startup, which is what makes
  suggestions appear on Windows/Linux).
- The right-click context menu is deferred a tick so the suggestion list is populated before
  the menu opens (`fix(desktop): defer context menu so spellcheck suggestions reach it`).

Key files: `hermes_cli/config_defaults_desktop.py`, `hermes_cli/main_desktop.py`,
`apps/desktop/src/app/chat/composer/composer-editor.ts`,
`apps/desktop/electron/spellcheck-dictionary-ipc.ts`,
`apps/desktop/src/app/context-menu/`.

### 2. Right Sidebar Default Tab

The Portal shell's `showSidePanel()` always fell back to the pinned Overview tab when a chat
had no tab of its own, so anyone who works from Files (or Review/Terminal) re-selected it on
every toggle. Settings → Appearance now has **Right Sidebar Default Tab**:

- `Overview` (default), `Files`, `Review`, `Terminal`
- Stored in the desktop UI-preference store as `hermes.desktop.rightPanelDefaultTab.v1`
- `Files`/`Review` fall back to `Overview` in a chat with no workspace folder, since those
  panes cannot show there; Simple mode and an already-open Browser tab keep their precedence.

Key files: `apps/desktop/src/store/right-panel-default-tab.ts`,
`apps/desktop/src/app/redesign/developer-tool-panel.ts`,
`apps/desktop/src/app/settings/appearance-settings.tsx`,
`apps/desktop/src/lib/ui-preferences/keys.ts`.

### 3. Vivaldi support for real-profile browsing

`browser.use_real_profile` (Hermes driving a snapshot of your real browser so the agent is
signed in) knew Chrome, Chromium, Brave, Brave Origin and Edge, but not Vivaldi. Vivaldi is
Chromium-based and worked with the snapshot launch already; the missing piece was letting
Hermes find and choose it. This patch adds Vivaldi to the browser table, the Linux
xdg/desktop-id, Flatpak, macOS bundle-id and Windows ProgId mappings, the browser picker, and
the error/settings copy. (`vivaldi-snapshot` fails closed like other pre-release channels.)

On this machine it is used with:

```yaml
browser:
  use_real_profile: true
  real_profile_browser: vivaldi
  chromium_args: ["--password-store=kwallet6"]   # KDE keyring; without it the copy's cookies won't decrypt
```

Vivaldi refuses remote debugging on its default profile (`DevTools remote debugging requires a
non-default data directory`), so Hermes drives a snapshot copy in headless mode; the live
window is never attached to. The copy starts on the start page (open tabs are not restored).
Vivaldi's headless tabs also ignore every CDP command until they have navigated once (only
`Page.navigate` answers; `Runtime.evaluate` hangs), so `browser_exec` prepends a small
"wake" preamble (`_VIVALDI_WAKE_PREAMBLE` in `tools/browser_use_cli.py`) that commits a no-op
`about:blank` navigation on a fresh blank tab before the harness's first evaluate.

Key files: `hermes_cli/browser_connect.py`, `browser/session_real_profile.py`,
`tests/hermes_cli/test_browser_connect_default_chromium.py`, desktop settings copy/i18n.

## Maintaining the fork

- `personal/main` = upstream `origin/main` + the commits above (one commit per change, plus a
  README/FORK commit). `main` is a clean mirror of upstream `main`.
- To update: fetch `origin`, rebase `personal/main` onto `origin/main` (or
  `hermes update` with channel `main` + `updates.parked_branch_strategy: update_in_place`,
  which merges `origin/main` into the parked branch), resolve conflicts, push to
  `fork personal/main`. If upstream already ships an equivalent, drop the local commit.
- After switching/re-committing the checkout, quit Hermes Desktop and run
  `hermes desktop --force-build` so the packaged app includes the new commits.
