import { z } from 'zod'
import { ADVENTURER_IDS, socialStateSchema } from '../social/types'
import type { AdventurerId, GiftId } from '../social/types'
import { DESTINATIONS, DESTINATION_IDS } from './world'
import type { DestinationId } from './world'

const LEGACY_ROOM_IDS = [
  'ashen-gate', 'crypt-skulk', 'bone-sentry', 'lost-pilgrim',
  'sealed-coffer', 'lantern-merchant', 'moon-well', 'hollow-king',
  'cinder-stair', 'cinder-hound', 'forge-guardian', 'forge-smith',
  'ember-coffer', 'ash-merchant', 'ember-shrine', 'cinder-drake',
  'pale-bridge', 'veil-wraith', 'moon-knight', 'star-seer',
  'ivory-coffer', 'veil-merchant', 'star-well', 'pale-warden',
] as const

export const REGION_ROOM_IDS = [
  ['ashen-gate', 'crypt-skulk', 'bone-sentry', 'lost-pilgrim', 'sealed-coffer', 'lantern-merchant', 'moon-well', 'moss-trail', 'moss-crawler', 'grave-brute', 'moss-camp', 'gloom-bat', 'bog-hexer', 'hollow-king'],
  ['cinder-stair', 'cinder-hound', 'forge-guardian', 'forge-smith', 'ember-coffer', 'ash-merchant', 'ember-shrine', 'ash-trail', 'coal-imp', 'slag-sentry', 'ember-camp', 'cinder-ooze', 'ash-acolyte', 'cinder-drake'],
  ['pale-bridge', 'veil-wraith', 'moon-knight', 'star-seer', 'ivory-coffer', 'veil-merchant', 'star-well', 'mist-trail', 'mist-skulk', 'oath-knight', 'star-camp', 'lantern-moth', 'mirror-shade', 'pale-warden'],
] as const
export const ROOMS_PER_FLOOR = 12
export const COMBATS_PER_FLOOR = 4
export const ROOM_IDS = [...REGION_ROOM_IDS[0], ...REGION_ROOM_IDS[1], ...REGION_ROOM_IDS[2]] as const
export type RoomId = typeof ROOM_IDS[number]
export const CLASS_IDS = ['wanderer', 'shade', 'ironbound'] as const
export const RELIC_IDS = ['iron-charm', 'fleet-feather', 'ember-stone', 'moon-thimble', 'thorn-band', 'leech-fang', 'gilded-coin', 'duelist-ribbon', 'ward-knot', 'aether-wick'] as const
export type ClassId = typeof CLASS_IDS[number]
export type Direction = 'left' | 'up' | 'right'
export type Rune = 'moon' | 'flame' | 'eye'
export type RelicId = typeof RELIC_IDS[number]
export type RoomKind = 'passage' | 'combat' | 'npc' | 'treasure' | 'shop' | 'shrine' | 'boss'
export const SPELL_IDS = ['ember-bolt', 'frost-bind', 'storm-lance', 'arcane-ward', 'mending-light'] as const
export const INTENT_IDS = ['lunge', 'heavy', 'hex', 'brace', 'recover'] as const
export const EFFECT_IDS = ['travel', 'reveal', 'strike', 'guard', 'dodge', 'ember', 'frost', 'storm', 'ward', 'heal', 'phase', 'victory', 'secret', 'info'] as const
export type SpellId = typeof SPELL_IDS[number]
export type EnemyIntent = typeof INTENT_IDS[number]
export type EffectType = typeof EFFECT_IDS[number]
export type Element = 'fire' | 'frost' | 'arcane'
export type DialogueResponse = 'rumor' | 'rest' | 'trade'

const LEGACY_BATTLE_ROOM_IDS = [
  'crypt-skulk', 'bone-sentry', 'hollow-king', 'cinder-hound', 'forge-guardian',
  'cinder-drake', 'veil-wraith', 'moon-knight', 'pale-warden',
] as const
export const BATTLE_ROOM_IDS = [
  ...LEGACY_BATTLE_ROOM_IDS, 'moss-crawler', 'grave-brute', 'coal-imp', 'slag-sentry', 'mist-skulk', 'oath-knight',
  'gloom-bat', 'bog-hexer', 'cinder-ooze', 'ash-acolyte', 'lantern-moth', 'mirror-shade',
] as const
export const BOSS_ROOM_IDS = ['hollow-king', 'cinder-drake', 'pale-warden'] as const
export const AFFIX_IDS = ['frenzied', 'ironhide', 'gilded'] as const
export type AffixId = typeof AFFIX_IDS[number]
export const PERK_IDS = ['vigor', 'purse', 'provisions', 'insight'] as const
export type PerkId = typeof PERK_IDS[number]
export const MAX_ORDEAL = 5
export const MAX_PERK_RANK = 3
export type BattleRoomId = typeof BATTLE_ROOM_IDS[number]
export const NPC_ROOM_IDS = ['lost-pilgrim', 'forge-smith', 'star-seer'] as const
export type NpcRoomId = typeof NPC_ROOM_IDS[number]
export const INSCRIPTION_ROOM_IDS = [
  'ashen-gate', 'sealed-coffer', 'moon-well', 'cinder-stair', 'ember-coffer',
  'ember-shrine', 'pale-bridge', 'ivory-coffer', 'star-well',
] as const

export interface EnemyStats {
  health: number
  attack: number
  defense: number
  gold: number
  xp: number
  weakness: Element
  tough?: boolean
  pattern?: readonly EnemyIntent[]
}

interface RoomBase {
  id: RoomId
  name: string
  description: string
  zone: 'overworld' | 'dungeon'
}

export type Room = RoomBase & (
  | { id: BattleRoomId; kind: 'combat' | 'boss'; enemy: EnemyStats }
  | { kind: Exclude<RoomKind, 'combat' | 'boss'> }
)

export interface Choice {
  direction: Direction
  label: string
  hint: string
  disabled?: boolean
}

const integer = (min: number, max = 1_000_000) => z.number().int().min(min).max(max)

const legacyPlayerSchema = z.object({
  classId: z.enum(CLASS_IDS),
  health: integer(0),
  maxHealth: integer(1),
  strength: integer(1, 100),
  dexterity: integer(1, 100),
  wisdom: integer(1, 100),
  gold: integer(0),
  xp: integer(0),
  level: integer(1, 10),
  potions: integer(0, 1000),
  relics: z.array(z.enum(RELIC_IDS)).max(RELIC_IDS.length),
}).strict()

const playerSchema = legacyPlayerSchema.extend({
  mana: integer(0),
  maxMana: integer(1),
  aether: integer(0, 1000),
}).strict()

const baseGameSchema = z.object({
  seed: integer(0, 4_294_967_295),
  rng: integer(0, 4_294_967_295),
  runNumber: integer(1),
  floor: integer(1, 3),
  roomIndex: integer(0, 7),
  deck: z.array(z.enum(LEGACY_ROOM_IDS)).min(1).max(8),
  status: z.enum(['active', 'dead', 'won']),
  player: legacyPlayerSchema,
  roomsCleared: integer(0, 24),
  studied: z.boolean(),
  puzzle: z.object({
    combination: z.array(z.enum(['moon', 'flame', 'eye'])).length(3),
    progress: integer(0, 2),
    mistakes: integer(0, 2),
  }).strict().nullable(),
  journal: z.array(z.object({
    id: integer(1),
    text: z.string().min(1).max(500),
    tone: z.enum(['info', 'good', 'danger']),
  }).strict()).min(1).max(30),
}).strict()

type CommonGame = Omit<z.infer<typeof baseGameSchema>, 'deck'> & { deck: RoomId[] }

function validateCommon(game: CommonGame, context: z.RefinementCtx, expanded = false) {
  const expectedBoss = BOSS_ROOM_IDS[game.floor - 1]
  const regionIds: readonly string[] = expanded
    ? REGION_ROOM_IDS[game.floor - 1] ?? []
    : LEGACY_ROOM_IDS.slice((game.floor - 1) * 8, game.floor * 8)
  const valid = game.roomIndex < game.deck.length
    && game.player.health <= game.player.maxHealth
    && new Set(game.player.relics).size === game.player.relics.length
    && new Set(game.deck).size === game.deck.length
    && game.deck.every((id) => regionIds.includes(id))
    && game.deck.at(-1) === expectedBoss
    && (game.status !== 'active' || game.player.health > 0)
    && (game.status !== 'dead' || game.player.health === 0)
    && (game.status !== 'won' || (game.floor === 3 && game.player.health > 0))
    && (!game.puzzle || (
      game.status === 'active'
      && ['sealed-coffer', 'ember-coffer', 'ivory-coffer'].includes(game.deck[game.roomIndex] ?? '')
      && new Set(game.puzzle.combination).size === 3
    ))
  if (!valid) {
    context.addIssue({ code: 'custom', message: 'The saved run contains inconsistent game state.' })
  }
}

const legacyGameSchema = baseGameSchema.superRefine((game, context) => validateCommon(game, context))

const combatSchema = z.object({
  roomId: z.enum(BATTLE_ROOM_IDS),
  health: integer(0),
  maxHealth: integer(1),
  turn: integer(0),
  phase: z.union([z.literal(1), z.literal(2)]),
  intent: z.enum(INTENT_IDS),
  intentIndex: integer(0, 3),
  result: z.enum(['fighting', 'victory']),
  burnTurns: integer(0, 2),
  frozenTurns: integer(0, 2),
  ward: integer(0, 1000),
  opening: integer(0, 30),
}).strict()

const feedbackSchema = z.object({
  id: integer(0),
  type: z.enum(EFFECT_IDS),
  actionType: z.enum(EFFECT_IDS).default('info'),
  enemyDamage: integer(0),
  playerDamage: integer(0),
  healing: integer(0),
  text: z.string().max(500),
  gold: z.number().int().min(-1_000_000).max(1_000_000).default(0),
  xp: integer(0).default(0),
  levels: integer(0, 9).default(0),
}).strict()

const versionTwoGameFields = baseGameSchema.extend({
  player: playerSchema,
  discovered: z.array(z.enum(LEGACY_ROOM_IDS)).max(24),
  searched: z.array(z.enum(INSCRIPTION_ROOM_IDS)).max(9),
  combat: combatSchema.extend({ roomId: z.enum(LEGACY_BATTLE_ROOM_IDS) }).nullable(),
  dialogue: z.boolean(),
  omen: z.object({
    roomId: z.enum(INSCRIPTION_ROOM_IDS),
    outcome: integer(0, 2),
  }).strict().nullable(),
  feedback: feedbackSchema,
}).strict()

type EncounterGame = Omit<z.infer<typeof versionTwoGameFields>, 'deck' | 'discovered' | 'combat'>
  & { deck: RoomId[]; discovered: RoomId[]; combat: z.infer<typeof combatSchema> | null }

function validateEncounter(game: EncounterGame, context: z.RefinementCtx, expanded = false) {
  validateCommon(game, context, expanded)
  const id = game.deck[game.roomIndex]
  const allowed: readonly string[] = expanded ? REGION_ROOM_IDS.slice(0, game.floor).flat() : LEGACY_ROOM_IDS.slice(0, game.floor * 8)
  const interactions = Number(Boolean(game.puzzle)) + Number(Boolean(game.combat))
    + Number(game.dialogue) + Number(Boolean(game.omen))
  const valid = game.player.mana <= game.player.maxMana
    && new Set(game.discovered).size === game.discovered.length
    && new Set(game.searched).size === game.searched.length
    && game.discovered.every((roomId) => allowed.includes(roomId))
    && game.searched.every((roomId) => allowed.includes(roomId))
    && interactions <= 1
    && (game.status === 'active' || interactions === 0)
    && (!game.dialogue || NPC_ROOM_IDS.some((roomId) => roomId === id))
    && (!game.omen || (game.omen.roomId === id && game.searched.includes(game.omen.roomId)))
    && (!game.combat || (
      game.combat.roomId === id
      && game.discovered.includes(game.combat.roomId)
      && game.combat.health <= game.combat.maxHealth
      && (game.combat.result === 'victory' ? game.combat.health === 0 : game.combat.health > 0)
      && (game.combat.phase === 1 || BOSS_ROOM_IDS.some((roomId) => roomId === game.combat?.roomId))
      && (!BOSS_ROOM_IDS.some((roomId) => roomId === game.combat?.roomId)
        || game.combat.phase === 2 || game.combat.health > Math.ceil(game.combat.maxHealth / 2))
    ))
  if (!valid) {
    context.addIssue({ code: 'custom', message: 'The saved encounter or resource state is inconsistent.' })
  }
}

const versionTwoGameSchema = versionTwoGameFields.superRefine((game, context) => validateEncounter(game, context))

const gameSchema = versionTwoGameFields.extend({
  roomIndex: integer(0, ROOMS_PER_FLOOR - 1),
  deck: z.array(z.enum(ROOM_IDS)).min(1).max(ROOMS_PER_FLOOR),
  roomsCleared: integer(0, 36),
  discovered: z.array(z.enum(ROOM_IDS)).max(36),
  combat: combatSchema.nullable(),
  history: z.array(z.object({
    roomId: z.enum(ROOM_IDS), floor: integer(1, 3), known: z.boolean(),
    outcome: z.enum(['explored', 'passed', 'victory', 'retreated']),
    sequence: integer(0, 35),
  }).strict()).max(36),
  lastSideTripAt: integer(0, 36),
  visit: z.object({ destinationId: z.enum(DESTINATION_IDS), venueId: z.enum(DESTINATION_IDS).nullable() }).strict().nullable(),
  npcRewards: z.array(z.enum(NPC_ROOM_IDS)).max(3),
  worldExplored: z.array(z.enum(DESTINATION_IDS)).max(9),
  giftReturns: z.array(z.enum(ADVENTURER_IDS)).max(3),
  giftClaims: z.array(z.enum(ADVENTURER_IDS)).max(3),
  ordeal: integer(0, MAX_ORDEAL).default(0),
  elites: z.array(z.object({ roomId: z.enum(BATTLE_ROOM_IDS), affix: z.enum(AFFIX_IDS) }).strict()).max(ROOMS_PER_FLOOR).default([]),
  stats: z.object({
    slain: integer(0), elites: integer(0), bosses: integer(0, 3),
    goldEarned: integer(0), damageDealt: integer(0), damageTaken: integer(0),
  }).strict().default({ slain: 0, elites: 0, bosses: 0, goldEarned: 0, damageDealt: 0, damageTaken: 0 }),
}).strict().superRefine((game, context) => {
  validateEncounter(game, context, true)
  const visit = game.visit
  const destination = visit ? DESTINATIONS[visit.destinationId] : null
  const valid = game.lastSideTripAt <= game.roomsCleared
    && (game.lastSideTripAt === 0 || game.lastSideTripAt >= 5)
    && new Set(game.npcRewards).size === game.npcRewards.length
    && new Set(game.worldExplored).size === game.worldExplored.length
    && new Set(game.giftReturns).size === game.giftReturns.length
    && new Set(game.giftClaims).size === game.giftClaims.length
    && new Set(game.elites.map((entry) => entry.roomId)).size === game.elites.length
    && game.elites.every((entry) => game.deck.includes(entry.roomId) && !BOSS_ROOM_IDS.some((id) => id === entry.roomId))
    && game.stats.elites <= game.stats.slain && game.stats.bosses <= game.stats.slain
    && game.giftClaims.every((id) => game.giftReturns.includes(id))
    && game.worldExplored.every((id) => DESTINATIONS[id].kind === 'city' && DESTINATIONS[id].floor <= game.floor)
    && game.npcRewards.every((id) => REGION_ROOM_IDS.slice(0, game.floor).flat().some((roomId) => roomId === id))
    && game.history.length <= game.roomsCleared
    && new Set(game.history.map((entry) => entry.roomId)).size === game.history.length
    && game.history.every((entry, index) => entry.floor <= game.floor
      && REGION_ROOM_IDS[entry.floor - 1]?.some((id) => id === entry.roomId)
      && entry.sequence < game.roomsCleared
      && (index === 0 || entry.sequence > (game.history[index - 1]?.sequence ?? -1))
      && (entry.outcome !== 'victory' || (entry.known && BATTLE_ROOM_IDS.some((id) => id === entry.roomId))))
    && (!visit || (game.status === 'active' && game.combat === null && !game.puzzle && !game.dialogue && !game.omen
      && destination !== null && destination.floor <= game.floor
      && game.lastSideTripAt >= 5 && game.lastSideTripAt === game.roomsCleared
      && (visit.venueId === null || destination.venues.includes(visit.venueId))))
  if (!valid) context.addIssue({ code: 'custom', message: 'The saved journey, side trip, or gift state is inconsistent.' })
})

const perkRank = integer(0, MAX_PERK_RANK).default(0)
const recordsSchema = z.object({
  bestFloor: integer(1, 3),
  wins: integer(0),
  runs: integer(0).default(0),
  bestRooms: integer(0, 36).default(0),
  renown: integer(0).default(0),
  renownEarned: integer(0).default(0),
  ordeal: integer(0, MAX_ORDEAL).default(0),
  perks: z.object({ vigor: perkRank, purse: perkRank, provisions: perkRank, insight: perkRank }).strict()
    .default({ vigor: 0, purse: 0, provisions: 0, insight: 0 }),
  bestiary: z.object({
    seen: z.array(z.enum(BATTLE_ROOM_IDS)).max(BATTLE_ROOM_IDS.length),
    slain: z.partialRecord(z.enum(BATTLE_ROOM_IDS), integer(1)),
  }).strict().default({ seen: [], slain: {} }),
}).strict().superRefine((records, context) => {
  const seen = records.bestiary.seen
  const valid = records.renown <= records.renownEarned && new Set(seen).size === seen.length
    && BATTLE_ROOM_IDS.every((id) => !records.bestiary.slain[id] || seen.includes(id))
  if (!valid) context.addIssue({ code: 'custom', message: 'The saved legacy records are inconsistent.' })
})

const savedFields = {
  settings: z.object({ sound: z.boolean(), hints: z.boolean() }).strict(),
  records: recordsSchema,
}

export const legacySavedGameSchema = z.object({
  version: z.literal(1),
  game: legacyGameSchema,
  ...savedFields,
}).strict()

export const versionTwoSavedGameSchema = z.object({
  version: z.literal(2),
  game: versionTwoGameSchema,
  ...savedFields,
}).strict()

export const savedGameSchema = z.object({
  version: z.literal(3),
  game: gameSchema,
  social: socialStateSchema,
  ...savedFields,
}).strict().superRefine((save, context) => {
  const receipts = save.social.messages.filter((entry) => entry.kind === 'received-gift')
  const valid = receipts.every((entry) => entry.runNumber <= save.game.runNumber
    && (entry.runNumber !== save.game.runNumber || (save.game.giftReturns.includes(entry.adventurerId)
      && entry.claimed === save.game.giftClaims.includes(entry.adventurerId))))
    && save.game.giftReturns.every((id) => save.game.giftClaims.includes(id)
      || receipts.some((entry) => entry.runNumber === save.game.runNumber && entry.adventurerId === id && !entry.claimed))
  if (!valid) context.addIssue({ code: 'custom', message: 'The saved gift receipts do not match this adventure.' })
})

export type Player = z.infer<typeof playerSchema>
export type GameState = z.infer<typeof gameSchema>
export type Combat = z.infer<typeof combatSchema>
export type Feedback = z.infer<typeof feedbackSchema>
export type SavedGame = z.infer<typeof savedGameSchema>
export type LegacySavedGame = z.infer<typeof legacySavedGameSchema>
export type VersionTwoSavedGame = z.infer<typeof versionTwoSavedGameSchema>
export type Settings = SavedGame['settings']
export type Records = SavedGame['records']
export type RunStats = GameState['stats']
export type Elite = GameState['elites'][number]

export function createRecords(): Records {
  return recordsSchema.parse({ bestFloor: 1, wins: 0 })
}

export type GameAction =
  | { type: 'CHOOSE'; direction: Direction }
  | { type: 'DRINK_POTION' }
  | { type: 'PICK_RUNE'; rune: Rune }
  | { type: 'CLOSE_PUZZLE' }
  | { type: 'CAST_SPELL'; spell: SpellId }
  | { type: 'DRINK_AETHER' }
  | { type: 'BUY_AETHER' }
  | { type: 'FLEE' }
  | { type: 'STUDY_ENEMY' }
  | { type: 'RESPOND_NPC'; response: DialogueResponse }
  | { type: 'CLOSE_DIALOGUE' }
  | { type: 'INSPECT_INSCRIPTION' }
  | { type: 'RESOLVE_OMEN'; accept: boolean }
  | { type: 'START_VISIT'; destinationId: DestinationId }
  | { type: 'END_VISIT' }
  | { type: 'VISIT_VENUE'; destinationId: DestinationId }
  | { type: 'RETURN_TO_CITY' }
  | { type: 'EXPLORE_CITY' }
  | { type: 'VISIT_RESPONSE'; response: DialogueResponse }
  | { type: 'VISIT_BUY'; item: 'tonic' | 'aether' | 'iron-charm' }
  | { type: 'RECEIVE_GIFT'; adventurerId: AdventurerId; giftId: GiftId }
