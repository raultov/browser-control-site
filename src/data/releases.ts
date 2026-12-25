import type { ReleaseFeed } from './types'
import feed from './updates.json'

/** Written by scripts/fetch-updates.mjs; never edit updates.json by hand. */
export const releaseFeed: ReleaseFeed = feed
export const latestRelease = releaseFeed.entries[0]
