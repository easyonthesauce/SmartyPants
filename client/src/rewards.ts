// ============================================================
// Reward & progress system — persisted to localStorage
// ============================================================
import { BADGES, Badge, WORLDS } from './data'

const KEY = 'pip-quest-save-v1'

export type Save = {
  stars: number
  badges: string[]          // unlocked badge ids
  worldStars: Record<string, number>  // best stars earned per world
  worldsDone: string[]      // worlds fully completed at least once
}

const STARS_TO_UNLOCK_NEXT = 3   // stars needed to open the next locked world
export const STARS_PER_LEVEL = 6 // reward bar fills every N stars

function blank(): Save {
  return { stars: 0, badges: [], worldStars: {}, worldsDone: [] }
}

export function load(): Save {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return blank()
    return { ...blank(), ...JSON.parse(raw) }
  } catch {
    return blank()
  }
}

export function save(s: Save) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {}
}

/** Add stars and (optionally) mark a world complete. Returns newly-won badges. */
export function award(s: Save, opts: { stars: number; worldId?: string; completed?: boolean }): { save: Save; newBadges: Badge[] } {
  const next: Save = {
    ...s,
    stars: s.stars + opts.stars,
    worldStars: { ...s.worldStars },
    worldsDone: [...s.worldsDone],
    badges: [...s.badges],
  }
  if (opts.worldId) {
    const prev = next.worldStars[opts.worldId] || 0
    next.worldStars[opts.worldId] = Math.max(prev, opts.stars)
    if (opts.completed && !next.worldsDone.includes(opts.worldId)) {
      next.worldsDone.push(opts.worldId)
    }
  }
  // evaluate badges
  const newBadges: Badge[] = []
  for (const b of BADGES) {
    if (next.badges.includes(b.id)) continue
    const byStars = b.need != null && next.stars >= b.need
    const byWorld = b.world != null && next.worldsDone.includes(b.world)
    if (byStars || byWorld) {
      next.badges.push(b.id)
      newBadges.push(b)
    }
  }
  save(next)
  return { save: next, newBadges }
}

/** Is a world unlocked? First world always open; others open as stars accumulate. */
export function isWorldUnlocked(s: Save, worldId: string): boolean {
  const idx = WORLDS.findIndex(w => w.id === worldId)
  if (idx <= 0) return true
  return s.stars >= idx * STARS_TO_UNLOCK_NEXT
}

export function starsToUnlock(worldId: string): number {
  const idx = WORLDS.findIndex(w => w.id === worldId)
  return Math.max(0, idx) * STARS_TO_UNLOCK_NEXT
}

/** Progress (0..1) of the current reward-bar level. */
export function barProgress(stars: number): number {
  return (stars % STARS_PER_LEVEL) / STARS_PER_LEVEL
}

export function reset() {
  try { localStorage.removeItem(KEY) } catch {}
}
