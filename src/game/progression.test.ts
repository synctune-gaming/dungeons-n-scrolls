import { describe, expect, it } from 'vitest'
import { AFFIXES, getRegion, PERKS, RELICS, ROOMS } from './content'
import { createRun, eliteCount, foeName, gameReducer, getChoices, getEnemy, getRoomPresentation, previewEnemyDamage, previewStrike, totalExperience } from './engine'
import { abandonRun, buyPerk, dailySeed, parseSeed, perkUnavailable, recordProgress, runRenown } from './legacy'
import { AFFIX_IDS, BATTLE_ROOM_IDS, COMBATS_PER_FLOOR, createRecords, PERK_IDS, RELIC_IDS, ROOMS_PER_FLOOR, savedGameSchema } from './types'
import type { AffixId, BattleRoomId, GameState, Player, RelicId } from './types'
import { createSocialState } from '../social/types'

const choose = (game: GameState, direction: 'up' | 'left' | 'right' = 'up') =>
  gameReducer(game, { type: 'CHOOSE', direction })

function fight(id: BattleRoomId, options: { player?: Partial<Player>; affix?: AffixId; ordeal?: number; relics?: RelicId[] } = {}): GameState {
  const game = createRun(2024)
  const base: GameState = {
    ...game, deck: [id, 'ashen-gate'], discovered: [id], ordeal: options.ordeal ?? 0,
    elites: options.affix ? [{ roomId: id, affix: options.affix }] : [],
    player: { ...game.player, ...options.player, relics: options.relics ?? [] },
  }
  return choose(base)
}

function finish(game: GameState) {
  let next = game
  for (let turn = 0; turn < 60 && next.combat?.result === 'fighting'; turn += 1) next = choose(next)
  expect(next.combat?.result).toBe('victory')
  return next
}

describe('routes that change between runs', () => {
  it('keeps every safe room but meets only four of a region\'s six foes', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const game = createRun(seed)
      const pool = getRegion(1).rooms
      expect(game.deck).toHaveLength(ROOMS_PER_FLOOR)
      expect(new Set(game.deck).size).toBe(ROOMS_PER_FLOOR)
      expect(game.deck.filter((id) => ROOMS[id].kind === 'combat')).toHaveLength(COMBATS_PER_FLOOR)
      for (const id of pool.filter((roomId) => ROOMS[roomId].kind !== 'combat')) expect(game.deck).toContain(id)
      expect(game.deck[0]).toBe('ashen-gate')
      expect(game.deck.at(-1)).toBe('hollow-king')
    }
  })

  it('reaches every monster in the master list across seeds and floors', () => {
    const met = new Set<string>()
    for (let seed = 1; seed <= 60; seed += 1) {
      let game: GameState = createRun(seed)
      for (let floor = 1; floor <= 3; floor += 1) {
        for (const id of game.deck) met.add(id)
        if (floor === 3) break
        const boss = game.deck.at(-1)
        if (!boss) throw new Error('The fictional route has no boss.')
        const atBoss: GameState = { ...game, roomIndex: game.deck.length - 1, discovered: [...game.discovered, boss], player: { ...game.player, strength: 100, health: 1000, maxHealth: 1000 } }
        game = choose(finish(choose(atBoss)))
        expect(game.floor).toBe(floor + 1)
      }
    }
    for (const id of BATTLE_ROOM_IDS) expect(met, `${id} never spawns`).toContain(id)
  })

  it('gives every monster a data-complete definition', () => {
    for (const id of BATTLE_ROOM_IDS) {
      const room = ROOMS[id]
      if (room.kind !== 'combat' && room.kind !== 'boss') throw new Error(`${id} is not a battle room.`)
      expect(room.enemy.health).toBeGreaterThan(0)
      expect(room.enemy.attack).toBeGreaterThan(0)
      expect(room.enemy.pattern?.length ?? 3).toBeGreaterThanOrEqual(3)
      expect(room.enemy.pattern?.some((intent) => intent === 'recover' || intent === 'brace') ?? true, `${id} needs a punish window`).toBe(true)
    }
    expect(Object.keys(RELICS).sort()).toEqual([...RELIC_IDS].sort())
    expect(Object.keys(AFFIXES).sort()).toEqual([...AFFIX_IDS].sort())
    expect(Object.keys(PERKS).sort()).toEqual([...PERK_IDS].sort())
  })
})

describe('elite foes', () => {
  it('marks one ordinary foe per floor as elite on the first road and never a guardian', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const game = createRun(seed)
      expect(game.elites).toHaveLength(1)
      expect(game.elites.every((entry) => ROOMS[entry.roomId].kind === 'combat' && game.deck.includes(entry.roomId))).toBe(true)
    }
    expect(new Set(Array.from({ length: 30 }, (_, seed) => createRun(seed + 1).elites[0]?.affix)).size).toBe(AFFIX_IDS.length)
  })

  it('scales an elite once, names it, and hides the name until it is discovered', () => {
    const plain = fight('crypt-skulk')
    const elite = fight('crypt-skulk', { affix: 'ironhide' })
    expect(elite.combat?.maxHealth).toBe(Math.round(28 * 1.4))
    expect(elite.combat?.maxHealth).toBeGreaterThan(plain.combat?.maxHealth ?? 0)
    expect(foeName(elite, ROOMS['crypt-skulk'])).toBe('Ironhide crypt skulk')
    expect(getEnemy(elite, ROOMS['crypt-skulk']).defense).toBe(9)
    const hidden: GameState = { ...elite, combat: null, discovered: [] }
    expect(getRoomPresentation(hidden).name).toBe('A shape in the dark')
  })

  it('drops a relic and better rewards, and counts toward the run', () => {
    const plain = finish(fight('crypt-skulk', { player: { strength: 60 } }))
    const elite = finish(fight('crypt-skulk', { affix: 'gilded', player: { strength: 60 } }))
    expect(plain.player.relics).toHaveLength(0)
    expect(elite.player.relics).toHaveLength(1)
    expect(elite.player.gold).toBeGreaterThan(plain.player.gold)
    expect(elite.stats).toMatchObject({ slain: 1, elites: 1, bosses: 0 })
    expect(plain.stats).toMatchObject({ slain: 1, elites: 0 })
    expect(elite.journal.some((entry) => entry.text.includes('Gilded crypt skulk defeated'))).toBe(true)
  })

  it('falls back to a tonic when every relic is already owned', () => {
    const elite = finish(fight('crypt-skulk', { affix: 'frenzied', player: { strength: 60 }, relics: [...RELIC_IDS] }))
    expect(elite.player.relics).toHaveLength(RELIC_IDS.length)
    expect(elite.player.potions).toBe(3)
  })
})

describe('ordeals', () => {
  it('raises enemy health, attack, and the number of elites', () => {
    const base = fight('bone-sentry')
    const hard = fight('bone-sentry', { ordeal: 3 })
    expect(hard.combat?.maxHealth).toBe(Math.round(34 * 1.3))
    expect(getEnemy(hard, ROOMS['bone-sentry']).attack).toBeGreaterThan(getEnemy(base, ROOMS['bone-sentry']).attack)
    expect([0, 1, 2, 3, 4, 5].map(eliteCount)).toEqual([1, 2, 2, 3, 3, 4])
    expect(createRun(7, 'wanderer', 1, { ordeal: 5 }).elites).toHaveLength(COMBATS_PER_FLOOR)
    expect(createRun(7, 'wanderer', 1, { ordeal: 99 }).ordeal).toBe(5)
  })

  it('also scales guardians without making them elite', () => {
    const boss = fight('hollow-king', { ordeal: 2 })
    expect(boss.combat?.maxHealth).toBe(Math.round(66 * 1.2))
    expect(getEnemy(boss, ROOMS['hollow-king']).affix).toBeNull()
  })
})

describe('relics that change how a run plays', () => {
  it('lets a thorn band wound the attacker', () => {
    const game = fight('grave-brute', { relics: ['thorn-band'] })
    const guarded = choose(game, 'left')
    expect(guarded.player.health).toBeLessThan(game.player.health)
    expect(guarded.combat?.health).toBe((game.combat?.health ?? 0) - 3)
  })

  it('lets a leech fang heal on a landed strike, but not above the maximum', () => {
    const hurt = fight('grave-brute', { relics: ['leech-fang'], player: { health: 40, dexterity: 100 } })
    const frozen: GameState = { ...hurt, combat: hurt.combat && { ...hurt.combat, frozenTurns: 2 } }
    expect(choose(frozen).player.health).toBe(42)
    const full = fight('grave-brute', { relics: ['leech-fang'] })
    const calm: GameState = { ...full, combat: full.combat && { ...full.combat, frozenTurns: 2 } }
    expect(choose(calm).player.health).toBe(full.player.maxHealth)
  })

  it('opens fights with a ward or a counter, and improves guarding and gold', () => {
    expect(fight('crypt-skulk', { relics: ['ward-knot'] }).combat?.ward).toBe(8)
    expect(fight('crypt-skulk', { relics: ['duelist-ribbon'] }).combat?.opening).toBe(4)
    const wick = fight('crypt-skulk', { relics: ['aether-wick'], player: { mana: 0 } })
    expect(choose(wick, 'left').player.mana).toBe(5)
    expect(getChoices(wick).find((choice) => choice.direction === 'left')?.hint).toContain('+5 MP')
    const rich = finish(fight('crypt-skulk', { relics: ['gilded-coin'], player: { strength: 60 } }))
    const poor = finish(fight('crypt-skulk', { player: { strength: 60 } }))
    expect(rich.player.gold - 38).toBe(Math.round((poor.player.gold - 38) * 1.4))
  })

  it('grants wisdom and mana from the moon thimble when found', () => {
    const game = createRun(5)
    let found: GameState | null = null
    for (let seed = 1; seed <= 200 && !found; seed += 1) {
      const chest: GameState = { ...createRun(seed), deck: ['sealed-coffer', 'ashen-gate'], elites: [], player: { ...game.player, dexterity: 8 } }
      const opened = choose(chest)
      if (opened.player.relics.includes('moon-thimble')) found = opened
    }
    if (!found) throw new Error('No fictional chest held the moon thimble.')
    expect(found.player.wisdom).toBe(game.player.wisdom + 2)
    expect(found.player.maxMana).toBe(game.player.maxMana + 4)
  })
})

describe('honest combat previews', () => {
  it('predicts the range of the telegraphed blow and of a strike', () => {
    for (const id of ['crypt-skulk', 'grave-brute', 'bog-hexer', 'hollow-king'] as const) {
      let game = fight(id, { player: { health: 500, maxHealth: 500 } })
      for (let turn = 0; turn < 8 && game.combat?.result === 'fighting'; turn += 1) {
        const incoming = previewEnemyDamage(game)
        const strike = previewStrike(game)
        if (!strike) throw new Error('A fight has no strike preview.')
        const next = choose(game)
        const phaseBroke = next.combat?.phase !== game.combat?.phase
        if (!phaseBroke && next.combat?.result === 'fighting') {
          expect(next.feedback.enemyDamage).toBeGreaterThanOrEqual(strike.min)
          expect(next.feedback.enemyDamage).toBeLessThanOrEqual(strike.max)
          if (incoming) {
            expect(next.feedback.playerDamage).toBeGreaterThanOrEqual(incoming.min)
            expect(next.feedback.playerDamage).toBeLessThanOrEqual(incoming.max)
          } else expect(next.feedback.playerDamage).toBe(0)
        }
        game = next
      }
    }
  })

  it('previews nothing outside a fight or while the foe is frozen', () => {
    const game = createRun(3)
    expect(previewEnemyDamage(game)).toBeNull()
    expect(previewStrike(game)).toBeNull()
    const fighting = fight('crypt-skulk')
    expect(previewEnemyDamage({ ...fighting, combat: fighting.combat && { ...fighting.combat, frozenTurns: 1 } })).toBeNull()
  })
})

describe('run statistics and reward feedback', () => {
  it('reports gold, experience, and levels gained by an action', () => {
    const won = finish(fight('crypt-skulk', { player: { strength: 60, xp: 11 } }))
    expect(won.feedback.gold).toBeGreaterThan(0)
    expect(won.feedback.xp).toBe(7)
    expect(won.feedback.levels).toBe(1)
    expect(totalExperience(won.player)).toBe(18)
    expect(won.stats.goldEarned).toBe(won.feedback.gold)
    expect(won.stats.damageDealt).toBeGreaterThanOrEqual(28)
    const shop: GameState = { ...createRun(9), deck: ['lantern-merchant', 'ashen-gate'], elites: [] }
    const bought = choose(shop, 'left')
    expect(bought.feedback.gold).toBe(-15)
    expect(bought.stats.goldEarned).toBe(0)
  })
})

describe('a legacy that outlives the run', () => {
  const records = createRecords()

  it('pays renown once when a run ends, with more for bosses, elites, and ordeals', () => {
    const base = { roomsCleared: 10, stats: { slain: 3, elites: 1, bosses: 1, goldEarned: 0, damageDealt: 0, damageTaken: 0 }, status: 'dead', ordeal: 0 } as const
    expect(runRenown(base)).toBe(21)
    expect(runRenown({ ...base, status: 'won' })).toBe(36)
    expect(runRenown({ ...base, ordeal: 2 })).toBe(32)
    const game: GameState = { ...createRun(4), deck: ['bone-sentry', 'ashen-gate'], discovered: ['bone-sentry'], elites: [], roomsCleared: 4, player: { ...createRun(4).player, health: 1 } }
    let dying = choose(game)
    let before = dying
    let next = records
    for (let turn = 0; turn < 10 && dying.status === 'active'; turn += 1) {
      before = dying
      dying = choose(dying)
      next = recordProgress(next, before, dying)
    }
    expect(dying.status).toBe('dead')
    expect(next.runs).toBe(1)
    expect(next.renown).toBe(runRenown(dying))
    expect(next.bestRooms).toBe(4)
    expect(recordProgress(next, dying, dying)).toEqual(next)
    expect(abandonRun(next, dying)).toEqual(next)
  })

  it('pays an abandoned run and unlocks the next ordeal only on victory', () => {
    const active: GameState = { ...createRun(4), roomsCleared: 6 }
    expect(abandonRun(records, active).renown).toBe(6)
    const final: GameState = { ...createRun(4), floor: 3, deck: ['pale-warden'], discovered: ['pale-warden'], elites: [], player: { ...createRun(4).player, strength: 100 } }
    const beaten = finish(choose(final))
    const won = choose(beaten)
    expect(won.status).toBe('won')
    const next = recordProgress(recordProgress(records, final, beaten), beaten, won)
    expect(next.wins).toBe(1)
    expect(next.ordeal).toBe(1)
    expect(next.bestiary.slain['pale-warden']).toBe(1)
    expect(next.bestiary.seen).toContain('pale-warden')
    expect(savedGameSchema.safeParse({ version: 3, game: won, social: createSocialState(), settings: { sound: false, hints: true }, records: next }).success).toBe(true)
  })

  it('records a revealed foe without counting it as slain', () => {
    const game: GameState = { ...createRun(4), deck: ['gloom-bat', 'ashen-gate'], discovered: [], elites: [] }
    const revealed = choose(game, 'right')
    const next = recordProgress(records, game, revealed)
    expect(next.bestiary.seen).toEqual(['gloom-bat'])
    expect(next.bestiary.slain).toEqual({})
  })

  it('sells perks for renown, three ranks each, and applies them to the next run', () => {
    expect(perkUnavailable(records, 'vigor')).toContain('renown')
    expect(buyPerk(records, 'vigor')).toBe(records)
    let rich = { ...records, renown: 600, renownEarned: 600 }
    for (let rank = 0; rank < 3; rank += 1) for (const id of PERK_IDS) rich = buyPerk(rich, id)
    expect(rich.perks).toEqual({ vigor: 3, purse: 3, provisions: 3, insight: 3 })
    expect(rich.renown).toBe(600 - PERK_IDS.reduce((sum, id) => sum + PERKS[id].costs.reduce((a, b) => a + b, 0), 0))
    expect(buyPerk(rich, 'vigor')).toBe(rich)
    const plain = createRun(1, 'shade')
    const boosted = createRun(1, 'shade', 2, { perks: rich.perks })
    expect(boosted.player.maxHealth).toBe(plain.player.maxHealth + 18)
    expect(boosted.player.health).toBe(boosted.player.maxHealth)
    expect(boosted.player.gold).toBe(plain.player.gold + 36)
    expect(boosted.player.potions).toBe(plain.player.potions + 2)
    expect(boosted.player.aether).toBe(plain.player.aether + 1)
    expect(boosted.player.maxMana).toBe(plain.player.maxMana + 9)
    expect(boosted.deck).toEqual(plain.deck)
  })

  it('loads an older version-3 save that has none of the new fields', () => {
    const game = createRun(8)
    const { ordeal: _ordeal, elites: _elites, stats: _stats, ...oldGame } = game
    const { gold: _gold, xp: _xp, levels: _levels, ...oldFeedback } = game.feedback
    const parsed = savedGameSchema.safeParse({
      version: 3, game: { ...oldGame, feedback: oldFeedback }, social: createSocialState(),
      settings: { sound: false, hints: true }, records: { bestFloor: 2, wins: 1 },
    })
    expect(parsed.success).toBe(true)
    expect(parsed.data?.game.elites).toEqual([])
    expect(parsed.data?.records).toEqual({ ...createRecords(), bestFloor: 2, wins: 1 })
  })

  it('derives a stable daily seed and validates typed seeds', () => {
    const day = new Date(Date.UTC(2031, 4, 17, 9))
    expect(dailySeed(day)).toBe(dailySeed(new Date(Date.UTC(2031, 4, 17, 23))))
    expect(dailySeed(day)).not.toBe(dailySeed(new Date(Date.UTC(2031, 4, 18))))
    expect(parseSeed(' 1aF ')).toBe(0x1af)
    expect(parseSeed('ffffffff')).toBe(4_294_967_295)
    expect(parseSeed('')).toBeNull()
    expect(parseSeed('xyz')).toBeNull()
    expect(parseSeed('123456789')).toBeNull()
  })
})
