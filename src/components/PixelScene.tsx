import { useEffect, useRef } from 'react'
import type { AffixId, Combat, EffectType, Feedback, Room } from '../game/types'
import { dungeon, overworld, overworldScene, sceneCamera, sconce, themeFor } from './scene/backdrops'
import type { Theme } from './scene/backdrops'
import { glow, line, noise, polygon, rect, shape, stroke, HEIGHT, WIDTH } from './scene/draw'
import type { Context, Point } from './scene/draw'
import type { Marks } from './scene/creatures'
import { chest, shrine, traveler } from './scene/props'
import { paintCreature } from './scene/sprite'

const AFFIX_OUTLINES: Record<AffixId, string> = { frenzied: '#c8503c', ironhide: '#8fa7c6', gilded: '#e0bd62' }
const HIDDEN_SHAPE = 'crypt-skulk'

function sword(context: Context) {
  polygon(context, [[263, 300], [260, 277], [278, 258], [292, 267], [308, 300]], '#41454e')
  polygon(context, [[265, 282], [279, 269], [291, 275], [295, 291], [281, 300], [269, 295]], '#8a8e8e')
  line(context, [[265, 285], [286, 281], [294, 291]], '#c1c3b3', 2)
  line(context, [[268, 292], [285, 287]], '#c1c3b3', 2)
  polygon(context, [[257, 270], [267, 279], [280, 258], [269, 251]], '#74604a')
  line(context, [[263, 266], [272, 271]], '#c2ae77', 2)
  polygon(context, [[269, 252], [285, 202], [303, 163], [294, 210], [279, 258]], '#b0b4ae')
  polygon(context, [[269, 252], [285, 202], [303, 163], [276, 255]], '#d5d6c4')
  line(context, [[276, 251], [303, 163]], '#858c90')
  polygon(context, [[253, 247], [267, 249], [283, 258], [296, 256], [294, 263], [281, 265], [265, 255], [253, 254]], '#ab986a')
  line(context, [[253, 247], [267, 249], [284, 259]], '#e0c991', 2)
  context.fillStyle = '#c2a777'
  context.fillRect(256, 282, 9, 8)
  context.fillStyle = '#9a5d4c'
  context.fillRect(258, 284, 5, 4)
}

const EFFECT_COLORS: Partial<Record<EffectType, string>> = {
  ember: '#e5ad70', frost: '#a8cedb', storm: '#bcb0df', ward: '#9daed4',
  heal: '#b4c7a0', phase: '#e1c08b', secret: '#bcb0df', reveal: '#e1c08b', victory: '#e1c08b',
}

function castingHand(context: Context, height: number, color: string, progress: number) {
  context.save()
  context.translate(0, -Math.sin(progress * Math.PI) * 7)
  polygon(context, [[15, height], [21, height - 27], [33, height - 41], [47, height - 44], [57, height - 37], [63, height - 20], [55, height]], '#747a83')
  line(context, [[23, height - 24], [47, height - 30], [57, height - 22]], '#bec5bd', 2)
  line(context, [[32, height - 40], [35, height - 29]], '#d2d4c5', 2)
  glow(context, 44, height - 52, 23, `${color}70`)
  context.fillStyle = color
  context.fillRect(39, height - 58, 10, 10)
  context.fillRect(36, height - 55, 16, 4)
  context.restore()
}

function spellEffect(context: Context, type: EffectType, progress: number, height: number) {
  const color = EFFECT_COLORS[type]
  if (!color || progress >= 1) return
  const targetY = height * 0.42
  context.save()
  context.globalAlpha = Math.min(1, (1 - progress) * 2.8)
  if (type === 'ember' || type === 'frost' || type === 'storm' || type === 'ward' || type === 'heal') {
    castingHand(context, height, color, progress)
  }
  const impact = Math.min(1, progress * 2.5)
  if (type === 'ember' || type === 'frost') {
    const x = 44 + 116 * impact
    const y = height - 52 + (targetY - height + 52) * impact
    glow(context, x, y, 24, `${color}65`)
    context.fillStyle = color
    context.fillRect(x - 5, y - 5, 10, 10)
    for (let index = 0; index < 24; index += 1) {
      const angle = index * 2.4
      const distance = (progress > 0.38 ? (progress - 0.38) * 78 : index * 0.6)
      const px = x + Math.cos(angle) * distance
      const py = y + Math.sin(angle) * distance * 0.7
      context.fillRect(px, py, index % 3 === 0 ? 4 : 2, type === 'frost' ? 4 : 2)
    }
  } else if (type === 'storm') {
    const points: Point[] = [[44, height - 52]]
    for (let index = 1; index <= 7; index += 1) {
      const part = index / 7
      points.push([44 + 116 * part + (index % 2 ? -9 : 8), height - 52 + (targetY - height + 52) * part])
    }
    line(context, points, color, 4)
    line(context, points, '#d9e0ed', 1)
    glow(context, 160, targetY, 34, '#bcb0df50')
  } else {
    const centerY = type === 'ward' || type === 'heal' ? height - 54 : targetY + 12
    const radius = 12 + progress * 58
    for (let index = 0; index < 32; index += 1) {
      const angle = index * Math.PI / 16 + progress
      const x = 160 + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius * 0.55
      context.fillStyle = color
      context.fillRect(x, y, 2 + index % 2, 2 + index % 2)
    }
    glow(context, 160, centerY, radius + 8, `${color}25`)
  }
  context.restore()
}

function dither(context: Context, seed: number, height: number) {
  const image = context.getImageData(0, 0, WIDTH, height)
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const index = (y * WIDTH + x) * 4
      const grain = (noise(x, y, seed) - 0.5) * 10
      const threshold = ((bayer[(y % 4) * 4 + x % 4] ?? 0) / 16 - 0.5) * 12
      const vignette = Math.max(0, Math.abs(x - 160) / 160 - 0.55) * 22 + Math.max(0, 0.16 - y / height) * 70
      for (let channel = 0; channel < 3; channel += 1) {
        const value = (image.data[index + channel] ?? 0) + grain + threshold - vignette
        image.data[index + channel] = Math.round(Math.max(0, Math.min(255, value)) / 8) * 8
      }
    }
  }
  context.putImageData(image, 0, 0)
}

function backdrop(context: Context, room: Room, floor: number, seed: number, height: number) {
  const camera = sceneCamera(height)
  context.imageSmoothingEnabled = false
  context.save()
  context.translate(camera.x, camera.y)
  context.scale(camera.scale, camera.scale)
  if (room.zone === 'overworld') overworld(context, floor, seed, camera.view, room)
  else dungeon(context, floor, seed, camera.view, room)
  context.restore()
  dither(context, seed, height)
}

function ambience(context: Context, room: Room, floor: number, theme: Theme, seed: number, height: number, time: number) {
  const outside = room.zone === 'overworld'
  for (let index = 0; index < 34; index += 1) {
    const drift = Math.sin(time * 0.3 + index) * 6
    const baseX = noise(index, 2, seed) * WIDTH
    const baseY = noise(index, 5, seed) * height
    if (floor === 2) {
      const y = (baseY - time * (7 + index % 5) + height * 40) % height
      context.fillStyle = index % 4 === 0 ? '#ffd98a' : `${theme.mote}b0`
      context.fillRect((baseX + drift + WIDTH) % WIDTH, y, index % 3 ? 1 : 2, index % 3 ? 1 : 2)
    } else if (floor === 3) {
      const y = (baseY + time * (3 + index % 4)) % height
      context.fillStyle = index % 3 === 0 ? '#eef6ff' : `${theme.mote}70`
      context.fillRect((baseX + drift * 2 + time * 2 + WIDTH) % WIDTH, y, index % 5 ? 1 : 2, 1)
    } else if (outside && index < 14) {
      const pulse = Math.sin(time * 1.4 + index * 2.1)
      if (pulse < -0.2) continue
      const x = (baseX + Math.sin(time * 0.5 + index * 1.3) * 14 + WIDTH) % WIDTH
      const y = height * 0.45 + (baseY % (height * 0.4)) + Math.cos(time * 0.7 + index) * 8
      context.fillStyle = theme.mote
      context.fillRect(x, y, 2, 2)
      glow(context, x + 1, y + 1, 5 + pulse * 2, `${theme.mote}45`)
    } else {
      const y = (baseY - time * (2 + index % 3) + height * 10) % height
      context.fillStyle = index % 5 === 0 ? '#cbb28250' : '#b0b6ae18'
      context.fillRect((baseX + drift + WIDTH) % WIDTH, y, index % 3 ? 1 : 2, 1)
    }
  }
}

function intentMark(context: Context, combat: Combat, marks: Marks, time: number, scale: number, lift: number) {
  if (combat.frozenTurns > 0) return
  const [headX, headY] = marks.head
  const [handX, handY] = marks.hands
  const pulse = 0.5 + Math.sin(time * 6) * 0.5
  if (combat.intent === 'heavy') {
    const y = headY - 15 * scale - pulse * 2 - lift
    glow(context, headX, y, 16, '#e0503c60')
    shape(context, '#17161c', headX - 4, y - 11, headX + 4, y - 11, headX + 3, y + 1, headX - 3, y + 1)
    shape(context, '#ff8a6a', headX - 3, y - 10, headX + 3, y - 10, headX + 2, y, headX - 2, y)
    rect(context, '#17161c', headX - 3, y + 2, 6, 6)
    rect(context, '#ff8a6a', headX - 2, y + 3, 4, 4)
  } else if (combat.intent === 'brace') {
    const points: Point[] = []
    for (let index = 0; index <= 10; index += 1) {
      const angle = -Math.PI * 0.85 + index * Math.PI * 0.07
      points.push([headX - 4 + Math.cos(angle) * 44 * scale, headY + 46 * scale + Math.sin(angle) * 52 * scale])
    }
    line(context, points, `rgba(190, 210, 235, ${0.45 + pulse * 0.35})`, 2)
  } else if (combat.intent === 'hex') {
    for (let index = 0; index < 6; index += 1) {
      const angle = time * 2.4 + index * Math.PI / 3
      rect(context, index % 2 ? '#d7b6f2' : '#9c7fd0', handX + Math.cos(angle) * 9 - 1, handY + Math.sin(angle) * 9 - 1, 2, 2)
    }
    glow(context, handX, handY, 15, '#b48cf060')
  } else if (combat.intent === 'recover') {
    for (let drop = 0; drop < 3; drop += 1) {
      const life = (time * 0.8 + drop * 0.33) % 1
      rect(context, `rgba(190, 215, 235, ${1 - life})`, headX + 12 * scale + drop * 4, headY - 4 + life * 12, 2, 3)
    }
  }
}

function combatConditions(context: Context, combat: Combat, x: number, groundY: number, scale: number, height: number, time: number) {
  if (combat.frozenTurns > 0) {
    glow(context, x, groundY - 50 * scale, 52 * scale, '#a8cedb30')
    for (const [dx, size] of [[-38, 17], [-22, 10], [26, 12], [40, 19]] as const) {
      shape(context, '#91b2c4', x + (dx - 6) * scale, groundY + 2, x + dx * scale, groundY - size * scale, x + (dx + 6) * scale, groundY + 2)
      stroke(context, '#dff1f5', 1, x + dx * scale, groundY - (size - 2) * scale, x + (dx + 2) * scale, groundY)
    }
  }
  if (combat.burnTurns > 0) {
    for (let index = 0; index < 14; index += 1) {
      const life = (time * 0.9 + index * 0.137) % 1
      context.fillStyle = index % 3 === 0 ? '#ffe2a0' : index % 2 ? '#e5ad70' : '#bd784e'
      context.fillRect(x + (noise(index, 2, 8) * 62 - 31) * scale, groundY - 6 - life * 78 * scale, 2, 3)
    }
    glow(context, x, groundY - 30 * scale, 40 * scale, '#e5743c28')
  }
  if (combat.ward > 0) {
    const points: Point[] = []
    for (let index = 0; index <= 24; index += 1) {
      const angle = index * Math.PI / 12 + time * 0.4
      points.push([163 + Math.cos(angle) * 72, height - 41 + Math.sin(angle) * 25])
    }
    line(context, points, '#8fa7c6a0', 1)
    glow(context, 160, height - 37, 54, '#8fa7c61c')
  }
}

function renderFrame(
  context: Context, background: HTMLCanvasElement, room: Room, floor: number,
  seed: number, height: number, known: boolean, combat: Combat | null,
  feedback: Feedback | null, time: number, progress: number, reduced: boolean,
  foregroundTop: number, foregroundHeight: number, affix: AffixId | null,
) {
  const theme = themeFor(floor)
  const clock = reduced ? 0 : time
  context.clearRect(0, 0, WIDTH, height)
  context.save()
  const shake = !reduced && feedback && progress < 1 && feedback.playerDamage > 0
    ? Math.sin(progress * 22) * (1 - progress) * 2 : 0
  context.translate(shake, 0)
  context.drawImage(background, 0, 0)
  const camera = sceneCamera(height)
  context.save()
  context.translate(camera.x, camera.y)
  context.scale(camera.scale, camera.scale)
  if (room.zone === 'dungeon') {
    for (const [index, x] of camera.torchXs.entries()) sconce(context, x, 131, 1.1, clock + index * 1.7, theme.flames)
  } else if (overworldScene(room) === 'gate') {
    sconce(context, 120, 152, 0.65, clock, theme.flames)
    sconce(context, 201, 152, 0.65, clock + 1.7, theme.flames)
  }
  context.restore()
  context.save()
  context.beginPath()
  context.rect(0, foregroundTop, WIDTH, foregroundHeight)
  context.clip()
  const framed = foregroundHeight < height
  const actorScale = Math.min(1, Math.max(0.6, (foregroundHeight - 45) / 160), framed ? foregroundHeight / 180 : 1)
  const enemyBase = foregroundHeight * (framed ? 0.72 : 0.6)
  context.save()
  context.translate(0, foregroundTop + (foregroundHeight - HEIGHT) * 0.66)
  if (room.kind === 'treasure') chest(context, theme, floor, clock)
  if (room.kind === 'npc' || room.kind === 'shop') traveler(context, theme, floor, room.kind === 'shop', clock)
  if (room.kind === 'shrine') shrine(context, theme, floor, room.zone === 'overworld', clock)
  context.restore()
  if (room.kind === 'combat' || room.kind === 'boss') {
    const fighting = combat?.result === 'fighting'
    const dissolve = combat?.result === 'victory' ? reduced ? 1 : Math.min(1, progress * 1.25) : 0
    const size = !known ? 1.08 : room.kind === 'boss' ? (combat?.phase === 2 ? 1.35 : 1.25) : room.enemy.tough ? 1.16 : 1
    const scale = Math.max(0.3, Math.min(size * actorScale, framed ? (foregroundHeight - 8) / (room.kind === 'boss' && known ? 118 : 100) : size))
    const hit = !reduced && feedback && feedback.enemyDamage > 0 ? progress : 1
    const x = 160 + (hit < 0.35 ? -Math.sin(hit * 18) * 3 : 0)
    const groundY = framed ? foregroundTop + foregroundHeight - 5 : foregroundTop + enemyBase + 62 * actorScale
    if (dissolve < 1) {
      const marks = paintCreature(context, known ? room.id : HIDDEN_SHAPE, x, groundY, {
        time: clock, phase: combat?.phase ?? 1, intent: fighting && known ? combat.intent : null,
      }, {
        scale, hidden: !known, dissolve, seed,
        flash: hit < 0.22 ? 0.85 * (1 - hit / 0.22) : 0,
        frozen: Boolean(fighting && combat.frozenTurns > 0),
        ...(known && affix ? { outline: AFFIX_OUTLINES[affix] } : {}),
      })
      if (known && affix && fighting) {
        const [headX, headY] = marks.head
        const bob = Math.sin(clock * 2) * 1.5
        shape(context, '#17161c', headX - 8, headY - 5 + bob, headX - 8, headY - 14 + bob, headX - 4, headY - 10 + bob, headX, headY - 16 + bob, headX + 4, headY - 10 + bob, headX + 8, headY - 14 + bob, headX + 8, headY - 5 + bob)
        shape(context, AFFIX_OUTLINES[affix], headX - 7, headY - 6 + bob, headX - 7, headY - 12 + bob, headX - 4, headY - 9 + bob, headX, headY - 14 + bob, headX + 4, headY - 9 + bob, headX + 7, headY - 12 + bob, headX + 7, headY - 6 + bob)
      }
      if (fighting && known) intentMark(context, combat, marks, clock, scale, affix ? 14 : 0)
    }
    if (fighting) combatConditions(context, combat, 160, groundY, scale, foregroundTop + foregroundHeight, clock)
  }
  if (!reduced) ambience(context, room, floor, theme, seed, height, time)
  if (!known) {
    context.save()
    context.globalAlpha = 0.22
    for (let index = 0; index < 9; index += 1) {
      const x = -30 + (index * 49 + clock * 7) % 370
      glow(context, x, foregroundTop + foregroundHeight * 0.58 + Math.sin(index) * 20, 58, '#74788390')
    }
    context.restore()
  }
  context.save()
  const weaponScale = Math.min(1, foregroundHeight / 180)
  context.translate(280, foregroundTop + foregroundHeight)
  context.scale(weaponScale, weaponScale)
  context.translate(-280, -HEIGHT)
  if (!reduced) context.translate(Math.sin(time * 1.3) * 0.8, Math.cos(time * 1.8) * 0.8)
  const actionType = feedback?.actionType === 'info' ? feedback.type : feedback?.actionType
  if (!reduced && feedback && progress < 1) {
    if (actionType === 'strike') {
      const swing = Math.sin(Math.min(1, progress * 1.8) * Math.PI)
      context.translate(276, 271)
      context.rotate(-swing * 0.85)
      context.translate(-276 - swing * 18, -271 - swing * 8)
    } else if (actionType === 'dodge') {
      context.translate(Math.sin(progress * Math.PI) * 19, 0)
    } else if (actionType === 'guard') {
      context.translate(-Math.sin(progress * Math.PI) * 11, -Math.sin(progress * Math.PI) * 13)
    }
  }
  sword(context)
  context.restore()
  if (!reduced && feedback && progress < 1) {
    context.save()
    context.translate(0, foregroundTop)
    if (actionType === 'strike' && feedback.enemyDamage > 0 && progress > 0.18 && progress < 0.6) {
      const cut = (progress - 0.18) / 0.42
      context.globalAlpha = 1 - cut
      stroke(context, '#fff4d0', 3, 190 - cut * 8, enemyBase - 44, 160, enemyBase - 6, 132 + cut * 8, enemyBase + 30)
      stroke(context, '#e9c98a', 1, 196 - cut * 8, enemyBase - 40, 166, enemyBase - 2, 138 + cut * 8, enemyBase + 34)
      context.globalAlpha = 1
    }
    if (actionType) spellEffect(context, actionType, progress, foregroundHeight)
    if (feedback.type !== actionType) spellEffect(context, feedback.type, progress, foregroundHeight)
    context.save()
    context.globalAlpha = Math.min(1, (1 - progress) * 3)
    context.font = 'bold 14px "DM Mono", monospace'
    context.textAlign = 'center'
    if (feedback.enemyDamage > 0) {
      const y = foregroundHeight * 0.3 - progress * 22
      const text = `-${feedback.enemyDamage}`
      context.fillStyle = '#17171d'
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) context.fillText(text, 160 + dx, y + dy)
      context.fillStyle = '#ffe2a8'
      context.fillText(text, 160, y)
    }
    if (feedback.healing > 0 || feedback.playerDamage > 0) {
      const text = `${feedback.healing > 0 ? '+' : '-'}${feedback.healing || feedback.playerDamage} HP`
      const y = Math.max(28, foregroundHeight - 58) - progress * 16
      context.fillStyle = '#17171d'
      context.fillText(text, 64, y + 1)
      context.fillStyle = feedback.healing > 0 ? '#c6e7b2' : '#ff9d8c'
      context.fillText(text, 63, y)
    }
    context.restore()
    context.restore()
    if (feedback.playerDamage > 0) {
      const edge = context.createRadialGradient(160, height / 2, height * 0.3, 160, height / 2, height * 0.75)
      edge.addColorStop(0, 'rgba(160, 30, 30, 0)')
      edge.addColorStop(1, `rgba(160, 30, 30, ${0.5 * (1 - progress)})`)
      context.fillStyle = edge
      context.fillRect(0, 0, WIDTH, height)
    }
  }
  context.restore()
  context.restore()
}

export function PixelScene({ room, floor, seed, known = true, combat = null, feedback = null, reducedMotion = false, paused = false, foregroundInsets, affix = null }: {
  room: Room
  floor: number
  seed: number
  known?: boolean
  combat?: Combat | null
  feedback?: Feedback | null
  reducedMotion?: boolean
  paused?: boolean
  foregroundInsets?: { top: number; bottom: number }
  affix?: AffixId | null
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ known, combat, feedback, foregroundInsets, affix })
  const effect = useRef<{ feedback: Feedback; started: number } | null>(null)
  const redraw = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (feedback && feedback.id !== live.current.feedback?.id) {
      effect.current = { feedback, started: performance.now() }
    }
    live.current = { known, combat, feedback, foregroundInsets, affix }
    if (reducedMotion || paused) redraw.current?.()
  }, [known, combat, feedback, reducedMotion, paused, foregroundInsets, affix])
  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!context) throw new Error('The browser could not create the dungeon artwork. Enable canvas rendering and reload.')
    if (!element) throw new Error('The dungeon scene is missing its canvas.')
    const background = document.createElement('canvas')
    background.width = WIDTH
    const backgroundContext = background.getContext('2d')
    if (!backgroundContext) throw new Error('The browser could not cache the dungeon background.')
    let height = 0
    let pixelScale = 1
    let animation = 0
    let lastFrame = 0
    const still = reducedMotion || paused
    const draw = (now: number) => {
      const current = live.current
      const active = effect.current
      const progress = active ? Math.min(1, (now - active.started) / 750) : 1
      const top = (current.foregroundInsets?.top ?? 0) * pixelScale
      const foregroundHeight = Math.max(1, height - top - (current.foregroundInsets?.bottom ?? 0) * pixelScale)
      renderFrame(context, background, room, floor, seed, height, current.known, current.combat, active?.feedback ?? null, now / 1000, progress, still, top, foregroundHeight, current.affix)
    }
    const resize = () => {
      const bounds = element.getBoundingClientRect()
      pixelScale = WIDTH / Math.max(1, bounds.width)
      const nextHeight = Math.max(1, Math.round(pixelScale * bounds.height))
      if (height !== nextHeight) {
        height = nextHeight
        element.height = height
        background.height = height
        backdrop(backgroundContext, room, floor, seed, height)
      }
      draw(performance.now())
    }
    const tick = (now: number) => {
      if (document.hidden) { animation = 0; return }
      if (now - lastFrame >= 50) { draw(now); lastFrame = now }
      animation = requestAnimationFrame(tick)
    }
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(animation); animation = 0 }
      else if (!still && animation === 0) animation = requestAnimationFrame(tick)
    }
    redraw.current = () => draw(performance.now())
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    if (!still && !document.hidden) animation = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(animation)
      document.removeEventListener('visibilitychange', visibility)
      redraw.current = null
    }
  }, [room, floor, seed, reducedMotion, paused])
  return (
    <canvas
      ref={canvas}
      width={WIDTH}
      height={HEIGHT}
      role="img"
      aria-label={`${known ? room.name : 'An unidentified presence'}: an original pixel-art ${room.zone === 'overworld' ? 'woodland path' : 'torchlit dungeon'}, seen from behind your sword.`}
      className="pixel-scene"
      data-motion={reducedMotion ? 'reduced' : paused ? 'paused' : 'animated'}
    />
  )
}
