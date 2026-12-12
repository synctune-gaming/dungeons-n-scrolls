import { useEffect, useRef } from 'react'
import { Skull } from 'lucide-react'
import { INTENTS, REGIONS, ROOMS, getEnemyPattern } from '../game/content'
import { BATTLE_ROOM_IDS } from '../game/types'
import type { BattleRoomId, Records } from '../game/types'
import { glow } from './scene/draw'
import { paintCreature } from './scene/sprite'

const WIDTH = 210
const HEIGHT = 176

export function CreaturePortrait({ id, hidden = false, phase = 1 }: { id: BattleRoomId; hidden?: boolean; phase?: 1 | 2 }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) { console.error(`The bestiary portrait for ${id} could not be drawn.`); return }
    context.imageSmoothingEnabled = false
    context.clearRect(0, 0, WIDTH, HEIGHT)
    glow(context, WIDTH / 2, HEIGHT - 60, 96, hidden ? '#6f748230' : '#c9ad7338')
    if (hidden && ROOMS[id].kind === 'boss') {
      context.font = 'bold 64px "DM Mono", monospace'
      context.textAlign = 'center'
      context.fillStyle = '#3a3c4a'
      context.fillText('?', WIDTH / 2, HEIGHT - 44)
      return
    }
    paintCreature(context, id, WIDTH / 2, HEIGHT - 12, { time: 0, phase, intent: null }, { scale: 1, hidden })
  }, [id, hidden, phase])
  return <canvas ref={canvas} width={WIDTH} height={HEIGHT} className="creature-portrait" role="img" aria-label={hidden ? 'An undiscovered creature' : `${ROOMS[id].name}, an original pixel-art creature`} />
}

export function Bestiary({ records }: { records: Records }) {
  const { seen, slain } = records.bestiary
  return (
    <div className="bestiary">
      <p className="modal-description">Every foe you bring into the light is sketched here, and stays between adventures. Defeat one to learn how it fights.</p>
      <p className="bestiary-count" role="status"><Skull size={14} />{seen.length} of {BATTLE_ROOM_IDS.length} discovered</p>
      {REGIONS.map((region) => (
        <section key={region.floor} aria-label={region.dungeon}>
          <h3 className="inventory-heading">{region.dungeon}<span>{region.name}</span></h3>
          <ul className="bestiary-grid">
            {BATTLE_ROOM_IDS.filter((id) => region.rooms.some((roomId) => roomId === id)).sort((first, second) => Number(ROOMS[first].kind === 'boss') - Number(ROOMS[second].kind === 'boss')).map((id) => {
              const room = ROOMS[id]
              if (room.kind !== 'combat' && room.kind !== 'boss') return null
              const known = seen.includes(id)
              const defeats = slain[id] ?? 0
              return (
                <li key={id} className={`bestiary-card ${known ? '' : 'bestiary-unknown'} ${room.kind === 'boss' ? 'bestiary-boss' : ''}`}>
                  <CreaturePortrait id={id} hidden={!known} />
                  <div>
                    <h4>{known ? room.name : '???'}</h4>
                    {known ? <>
                      <p className="bestiary-tags"><span className={`weakness-${room.enemy.weakness}`}>Weak to {room.enemy.weakness}</span><span>{room.kind === 'boss' ? 'Guardian' : room.enemy.tough ? 'Tough' : 'Foe'}</span><span>Defeated {defeats}</span></p>
                      <p>{defeats > 0 ? `Pattern: ${getEnemyPattern(room, 1).map((intent) => INTENTS[intent].name.toLowerCase()).join(', ')}.` : 'Defeat it to learn its pattern.'}</p>
                    </> : <p>Something waits in {region.dungeon}.</p>}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
