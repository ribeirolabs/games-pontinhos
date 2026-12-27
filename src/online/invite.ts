/** What became of an invite. `failed` means the player has to copy the link by hand. */
export type InviteResult = 'shared' | 'copied' | 'cancelled' | 'failed'

/**
 * Opens the device's share sheet, or copies the link where there is none.
 * Browsers offer neither the sheet nor the clipboard on plain http addresses,
 * such as a local test server, so there the link is copied the old way.
 */
export async function invite(url: string): Promise<InviteResult> {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Jogo dos Pontinhos', url })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return copyFromField(url) ? 'copied' : 'failed'
  }
}

function copyFromField(text: string): boolean {
  const focused = document.activeElement
  const field = document.createElement('textarea')
  field.value = text
  field.readOnly = true
  // Off the screen, with a font size that keeps iOS from zooming in.
  field.style.cssText = 'position:fixed;top:0;left:-999px;font-size:16px;user-select:text;-webkit-user-select:text'
  document.body.append(field)
  field.select()
  field.setSelectionRange(0, text.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    if (focused instanceof HTMLElement) focused.focus()
  }
}
