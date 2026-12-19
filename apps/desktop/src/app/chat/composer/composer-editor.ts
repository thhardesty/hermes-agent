import { atom } from 'nanostores'

/**
 * Composer spellcheck preferences.
 *
 * Spellcheck is OFF by default: it flags code, file paths, and slash commands,
 * which is what disabling it on desktop was meant to avoid. Users opt in for
 * red underlines and right-click suggestions. autoCorrect and autoCapitalize
 * stay off either way, so text is flagged, never silently altered.
 *
 * `language` is a BCP-47 tag (e.g. "en-US", "de-DE"). Empty = the system
 * locale. The launcher bridges it to Electron's session dictionary as well as
 * the renderer `lang` attribute, because on Windows/Linux Chromium only returns
 * suggestions when the session dictionary for that language is seeded.
 */
export const $composerSpellcheck = atom(false)
export const $composerSpellcheckLanguage = atom('')

export function normalizeSpellcheckLanguage(value: unknown): string {
  if (typeof value !== 'string') {
    return ''
  }

  const trimmed = value.trim()

  // BCP-47 shape: a 2-3 letter language plus optional subtags (en, en-US, zh-Hant-TW).
  return /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(trimmed) ? trimmed : ''
}

export function setComposerEditorFromConfig(value: unknown): void {
  const editor = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}

  $composerSpellcheck.set(editor.spellcheck === true)
  $composerSpellcheckLanguage.set(normalizeSpellcheckLanguage(editor.language))
}
