"""Desktop editor defaults (composer spellcheck)."""

DESKTOP_EDITOR_DEFAULTS = {
    # Off by default: spellcheck flags code, file paths and slash commands, the
    # reason desktop spellcheck was disabled. Opt in for red underlines and
    # right-click suggestions in the chat composer and message-edit composer;
    # autoCorrect and autoCapitalize stay off either way, so text is flagged,
    # never silently altered.
    "spellcheck": False,
    # BCP-47 language tag for the composer's spellchecker (e.g. "en-US", "de-DE").
    # Empty = the system locale. Bridged to Electron's session dictionary, since
    # on Windows/Linux Chromium only returns suggestions when that dictionary is
    # seeded.
    "language": "",
}
