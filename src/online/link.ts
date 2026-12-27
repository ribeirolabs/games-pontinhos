/** Where the rooms are: this same site, unless the build says another. Empty means there are none. */
export const SERVER: string = import.meta.env.VITE_SERVER_URL ?? '/'
export const HAS_ONLINE = SERVER !== ''

const PARAM = 'sala'

/** The room in the page's address, so a shared link or a reload goes straight to it. */
export const roomInAddress = () => new URLSearchParams(location.search).get(PARAM)?.toUpperCase() ?? ''

export function roomLink(code: string): string {
  const url = new URL(location.href)
  url.search = code ? `?${PARAM}=${code}` : ''
  url.hash = ''
  return url.href
}

export const putRoomInAddress = (code: string) => history.replaceState(null, '', roomLink(code))
