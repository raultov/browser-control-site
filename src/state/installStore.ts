import type { PlatformId } from '@/data/types'

/**
 * The selected tab of the Install section. It lives outside React because the
 * `get-install-command` tool changes it too, when an agent asks for a command.
 */

/** What the prerendered HTML shows, before the visitor's system is known. */
const PRERENDERED: PlatformId = 'macos'

export function detectPlatform(userAgent: string): PlatformId {
  if (/Windows/.test(userAgent)) return 'windows'
  if (/Linux|CrOS|X11/.test(userAgent)) return 'linux'
  return 'macos'
}

let selected: PlatformId | undefined
const listeners = new Set<() => void>()

export const installStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot: (): PlatformId => (selected ??= detectPlatform(navigator.userAgent)),
  getServerSnapshot: (): PlatformId => PRERENDERED,
  select(platform: PlatformId) {
    selected = platform
    for (const listener of listeners) listener()
  },
}
