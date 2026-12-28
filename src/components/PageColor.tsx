import { useEffect } from 'react'

/**
 * Continues a screen's top color behind the phone's status bar. Some iOS versions
 * take it from the theme color and others from the page's background.
 */
export function PageColor({ color }: { color: string }) {
  useEffect(() => {
    document.documentElement.style.background = color
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [color])
  return null
}
