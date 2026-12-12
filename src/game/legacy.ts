import { PERKS } from './content'
import { BATTLE_ROOM_IDS, MAX_ORDEAL, MAX_PERK_RANK } from './types'
import type { GameState, PerkId, Records } from './types'

// Renown is paid once, when a run ends by death, victory, or being abandoned.
export function runRenown(game: Pick<GameState, 'roomsCleared' | 'stats' | 'status' | 'ordeal'>): number {
  const base = game.roomsCleared + game.stats.slain + game.stats.elites * 2 + game.stats.bosses * 6
    + (game.status === 'won' ? 15 : 0)
  return Math.round(base * (1 + game.ordeal * 0.25))
}

function endRun(records: Records, game: GameState): Records {
  const earned = runRenown(game)
  return {
    ...records,
    runs: records.runs + 1,
    renown: records.renown + earned,
    renownEarned: records.renownEarned + earned,
    bestRooms: Math.max(records.bestRooms, game.roomsCleared),
    wins: records.wins + (game.status === 'won' ? 1 : 0),
    ordeal: game.status === 'won' ? Math.min(MAX_ORDEAL, Math.max(records.ordeal, game.ordeal + 1)) : records.ordeal,
  }
}

export function abandonRun(records: Records, game: GameState): Records {
  return game.status === 'active' ? endRun(records, game) : records
}

export function recordProgress(records: Records, before: GameState, after: GameState): Records {
  const seen = [...records.bestiary.seen]
  for (const id of BATTLE_ROOM_IDS) {
    if (after.discovered.includes(id) && !seen.includes(id)) seen.push(id)
  }
  const slain = { ...records.bestiary.slain }
  if (after.combat?.result === 'victory' && before.combat?.result !== 'victory') {
    const id = after.combat.roomId
    slain[id] = (slain[id] ?? 0) + 1
    if (!seen.includes(id)) seen.push(id)
  }
  const next: Records = {
    ...records,
    bestFloor: Math.max(records.bestFloor, after.floor),
    bestiary: { seen, slain },
  }
  return before.status === 'active' && after.status !== 'active' && before.runNumber === after.runNumber ? endRun(next, after) : next
}

export function perkCost(records: Records, id: PerkId): number | null {
  return PERKS[id].costs[records.perks[id]] ?? null
}

export function perkUnavailable(records: Records, id: PerkId): string | null {
  const cost = perkCost(records, id)
  if (cost === null || records.perks[id] >= MAX_PERK_RANK) return 'This memory is already as strong as it gets.'
  if (records.renown < cost) return `You need ${cost - records.renown} more renown.`
  return null
}

export function buyPerk(records: Records, id: PerkId): Records {
  const cost = perkCost(records, id)
  if (cost === null || perkUnavailable(records, id)) return records
  return { ...records, renown: records.renown - cost, perks: { ...records.perks, [id]: records.perks[id] + 1 } }
}

export function dailySeed(date: Date): number {
  const day = date.getUTCFullYear() * 10_000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate()
  let value = Math.imul(day ^ 0x9e3779b9, 0x85ebca6b)
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35)
  return (value ^ (value >>> 16)) >>> 0
}

export function parseSeed(text: string): number | null {
  const cleaned = text.trim()
  return /^[0-9a-f]{1,8}$/i.test(cleaned) ? Number.parseInt(cleaned, 16) >>> 0 : null
}
