import type { BattleRoomId, EnemyIntent } from '../../game/types'
import { flame, mirror, oval, rect as R, shape as S, stroke } from './draw'
import type { Context, Point } from './draw'

export interface Pose { time: number; phase: 1 | 2; intent: EnemyIntent | null }
export interface Glow { x: number; y: number; radius: number; color: string }
export interface Marks { glows: Glow[]; head: Point; hands: Point }
interface Tones { base: string; dark: string; light: string; accent: string; eye: string }
type Sprite = (context: Context, tones: Tones, pose: Pose, variant: number) => Marks

const INK = '#17161c'

function motion(pose: Pose) {
  const tired = pose.intent === 'recover' ? 1 : 0
  return {
    breath: Math.sin(pose.time * 2.2) * 1.5 + tired * 4,
    sway: Math.sin(pose.time * 1.1) * 2,
    hover: Math.sin(pose.time * 1.7) * 4,
    wind: pose.intent === 'heavy' ? 1 : 0,
    guard: pose.intent === 'brace' ? 1 : 0,
    blink: pose.time % 4.3 > 4.15,
  }
}

function eyes(context: Context, tones: Tones, pose: Pose, y: number, gap: number, width = 5, height = 3): Glow[] {
  if (motion(pose).blink) {
    R(context, INK, -gap - width, y + height - 1, width, 1)
    R(context, INK, gap, y + height - 1, width, 1)
    return []
  }
  R(context, tones.eye, -gap - width, y, width, height)
  R(context, tones.eye, gap, y, width, height)
  return [{ x: -gap - width / 2, y, radius: 7, color: tones.eye }, { x: gap + width / 2, y, radius: 7, color: tones.eye }]
}

// A weapon drawn from the grip at the origin, pointing up before rotation.
function held(context: Context, x: number, y: number, angle: number, draw: () => void) {
  context.save()
  context.translate(x, y)
  context.rotate(angle)
  draw()
  context.restore()
}

function sword(context: Context, length: number, width = 4) {
  S(context, '#b8bcb6', -width / 2, -4, -width / 2, -length + 5, 0, -length, width / 2, -length + 5, width / 2, -4)
  S(context, '#e3e4d6', -width / 2, -4, -width / 2, -length + 5, 0, -length, 0, -4)
  R(context, '#a89562', -width - 2, -5, width * 2 + 4, 3)
  R(context, '#5c4a38', -1.5, -2, 3, 8)
}

function ring(context: Context, color: string, x: number, y: number, radius: number, from = 0, to = Math.PI * 2) {
  context.strokeStyle = color
  context.lineWidth = 3
  context.beginPath()
  context.arc(x, y, radius, from, to)
  context.stroke()
}

function maul(context: Context, length: number) {
  R(context, '#5c4a38', -2, -length, 4, length + 6)
  S(context, '#77736e', -13, -length - 15, 13, -length - 15, 15, -length + 3, -15, -length + 3)
  S(context, '#a19c93', -13, -length - 15, 13, -length - 15, 11, -length - 10, -11, -length - 10)
  R(context, '#4a4744', -15, -length - 7, 30, 2)
}

const skulk: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath
  mirror(c, () => {
    S(c, k.dark, 5, 0, 20, 0, 18, -5, 12, -8, 13, -25, 5, -25)
    S(c, k.base, 14, -68 + h, 38, -85 + h, 33, -62 + h, 16, -57 + h)
    S(c, k.dark, 19, -67 + h, 33, -78 + h, 29, -64 + h)
  })
  S(c, k.base, -17, -22, 17, -22, 21, -46 + h, 0, -54 + h, -21, -46 + h)
  S(c, k.dark, -9, -40 + h, 9, -40 + h, 6, -27, -6, -27)
  S(c, k.accent, -16, -25, 16, -25, 11, -10, 3, -15, -2, -9, -11, -13)
  S(c, k.base, -16, -50 + h, 16, -50 + h, 20, -65 + h, 11, -79 + h, -11, -79 + h, -20, -65 + h)
  S(c, k.light, -9, -78 + h, 9, -78 + h, 13, -72 + h, -13, -72 + h)
  S(c, k.dark, -16, -70 + h, -3, -66 + h, 3, -66 + h, 16, -70 + h, 14, -64 + h, -14, -64 + h)
  const glows = eyes(c, k, pose, -64 + h, 4, 6, 4)
  R(c, INK, -8, -57 + h, 16, 5)
  for (const x of [-7, -2, 3]) S(c, k.light, x, -57 + h, x + 4, -57 + h, x + 2, -53 + h)
  S(c, k.base, -15, -46 + h, -26, -42 + h, -33, -27 + h, -30, -14 + h, -25, -15 + h, -25, -28 + h, -16, -36 + h)
  S(c, k.light, -31, -15 + h, -29, -7 + h, -27, -15 + h, -25, -8 + h, -24, -16 + h)
  const handY = m.wind ? -58 + h : -24 + h
  S(c, k.base, 15, -46 + h, 26, -44 + h, 33, handY + 6, 28, handY, 15, -36 + h)
  held(c, 30, handY, m.wind ? 0.5 + Math.sin(pose.time * 22) * 0.06 : 1.0, () => sword(c, 26, 4))
  return { glows, head: [0, -84 + h], hands: [0, -34 + h] }
}

const skeleton: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath * 0.7
  mirror(c, () => {
    S(c, k.base, 5, 0, 16, 0, 15, -4, 10, -6, 11, -40, 5, -40)
    S(c, k.dark, 5, -19, 12, -19, 12, -23, 5, -23)
    S(c, k.base, 17, -82 + h, 27, -84 + h, 30, -76 + h, 22, -72 + h)
  })
  S(c, k.dark, -14, -44, 14, -44, 11, -37, -11, -37)
  R(c, k.base, -2, -82 + h, 4, 40)
  for (let rib = 0; rib < 4; rib += 1) {
    const y = -78 + h + rib * 8
    S(c, k.base, -16 + rib, y, 16 - rib, y, 14 - rib, y + 4, -14 + rib, y + 4)
    S(c, INK, -11 + rib, y + 4, 11 - rib, y + 4, 10 - rib, y + 6, -10 + rib, y + 6)
  }
  S(c, k.accent, -19, -86 + h, 19, -86 + h, 16, -80 + h, -16, -80 + h)
  R(c, k.base, -3, -90 + h, 6, 5)
  S(c, k.base, -12, -90 + h, 12, -90 + h, 14, -104 + h, 9, -113 + h, -9, -113 + h, -14, -104 + h)
  S(c, k.light, -8, -112 + h, 8, -112 + h, 11, -106 + h, -11, -106 + h)
  S(c, k.accent, -15, -106 + h, 15, -106 + h, 11, -117 + h, 0, -121 + h, -11, -117 + h)
  S(c, k.dark, -15, -106 + h, 15, -106 + h, 14, -103 + h, -14, -103 + h)
  S(c, INK, -10, -103 + h, -3, -103 + h, -4, -96 + h, -9, -97 + h)
  S(c, INK, 10, -103 + h, 3, -103 + h, 4, -96 + h, 9, -97 + h)
  S(c, INK, -1, -96 + h, 1, -96 + h, 2, -92 + h, -2, -92 + h)
  const glows: Glow[] = m.blink ? [] : [{ x: -6, y: -100 + h, radius: 7, color: k.eye }, { x: 6, y: -100 + h, radius: 7, color: k.eye }]
  if (!m.blink) { R(c, k.eye, -8, -101 + h, 3, 3); R(c, k.eye, 5, -101 + h, 3, 3) }
  R(c, k.dark, -8, -91 + h, 16, 2)
  for (const x of [-7, -3, 1, 5]) R(c, k.light, x, -93 + h, 2, 3)
  const shieldX = m.guard ? -14 : -27
  const shieldY = m.guard ? -62 + h : -56 + h
  S(c, k.base, -22, -80 + h, -30, -66 + h, -28, -52 + h, -24, -52 + h, -25, -66 + h, -18, -76 + h)
  oval(c, k.dark, shieldX, shieldY, 17, 21)
  oval(c, k.accent, shieldX, shieldY, 14, 18)
  oval(c, k.dark, shieldX, shieldY, 5, 6)
  stroke(c, k.light, 1, shieldX - 9, shieldY - 12, shieldX - 3, shieldY - 16)
  const handY = m.wind ? -96 + h : -50 + h
  S(c, k.base, 22, -80 + h, 30, -68 + h, 31, handY + 4, 27, handY, 25, -66 + h, 18, -76 + h)
  held(c, 29, handY, m.wind ? 0.35 + Math.sin(pose.time * 22) * 0.05 : 0.45, () => sword(c, 44, 5))
  return { glows, head: [0, -122 + h], hands: [0, -60 + h] }
}

const crawler: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath
  const scuttle = Math.sin(pose.time * 7)
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg += 1) {
      const lift = (leg % 2 ? scuttle : -scuttle) * 2
      const x = side * (20 + leg * 8)
      stroke(c, k.dark, 4, x, -20 + h, side * (38 + leg * 9), -34 - leg * 2 + lift, side * (47 + leg * 8), lift < 0 ? 0 : -lift)
      stroke(c, k.light, 1, x, -21 + h, side * (38 + leg * 9), -35 - leg * 2 + lift)
    }
  }
  S(c, k.dark, -34, -8 + h, 34, -8 + h, 30, -2, -30, -2)
  S(c, k.base, -36, -12 + h, -31, -34 + h, -14, -47 + h, 14, -47 + h, 31, -34 + h, 36, -12 + h)
  S(c, k.light, -28, -34 + h, -13, -45 + h, 13, -45 + h, 28, -34 + h, 17, -39 + h, -17, -39 + h)
  for (const [x, y] of [[-20, -30], [-6, -38], [9, -34], [21, -25], [-13, -22]] as const) {
    S(c, k.accent, x - 4, y + 3 + h, x, y - 4 + h, x + 4, y + 3 + h)
  }
  stroke(c, k.dark, 1, 0, -46 + h, 0, -14 + h)
  S(c, k.dark, -17, -16 + h, 17, -16 + h, 14, -2 + h, -14, -2 + h)
  mirror(c, () => {
    S(c, k.light, 6, -6 + h, 15, -4 + h, 12 + m.wind * 4, 9 + h + scuttle, 8, 2 + h)
  })
  const glows: Glow[] = []
  if (!m.blink) {
    for (const [x, y, size] of [[-11, -13, 4], [7, -13, 4], [-4, -9, 2], [2, -9, 2], [-15, -8, 2], [13, -8, 2]] as const) {
      R(c, k.eye, x, y + h, size, size)
      if (size === 4) glows.push({ x: x + 2, y: y + 2 + h, radius: 6, color: k.eye })
    }
  }
  return { glows, head: [0, -52 + h], hands: [0, -6 + h] }
}

const brute: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath
  mirror(c, () => {
    S(c, k.dark, 8, 0, 30, 0, 28, -7, 25, -10, 27, -36, 7, -36)
    S(c, k.base, 9, -12, 25, -12, 26, -34, 8, -34)
  })
  S(c, k.accent, -29, -40, 29, -40, 25, -26, 8, -31, 0, -22, -8, -31, -25, -26)
  S(c, k.base, -33, -38, 33, -38, 44, -78 + h, 30, -98 + h, -30, -98 + h, -44, -78 + h)
  S(c, k.light, -29, -96 + h, 29, -96 + h, 40, -80 + h, 20, -88 + h, -20, -88 + h, -40, -80 + h)
  S(c, k.dark, -22, -62 + h, 22, -62 + h, 26, -42, -26, -42)
  for (const y of [-58, -51]) stroke(c, k.base, 1, -17, y + h, 17, y + h)
  stroke(c, k.dark, 2, -6, -86 + h, -2, -74 + h, -8, -66 + h)
  S(c, k.base, -12, -92 + h, 12, -92 + h, 14, -104 + h, 8, -111 + h, -8, -111 + h, -14, -104 + h)
  S(c, k.dark, -13, -104 + h, 13, -104 + h, 11, -99 + h, -11, -99 + h)
  const glows = eyes(c, k, pose, -100 + h, 3, 4, 3)
  R(c, INK, -6, -95 + h, 12, 3)
  S(c, k.light, -6, -93 + h, -3, -93 + h, -5, -98 + h)
  S(c, k.light, 6, -93 + h, 3, -93 + h, 5, -98 + h)
  S(c, k.base, -38, -92 + h, -55, -80 + h, -60, -44 + h, -56, -16 + h, -42, -14 + h, -44, -46 + h, -40, -70 + h)
  S(c, k.dark, -58, -22 + h, -40, -20 + h, -42, -8 + h, -57, -9 + h)
  S(c, k.light, -52, -78 + h, -40, -88 + h, -42, -74 + h)
  const handY = m.wind ? -104 + h : -22 + h
  const handX = m.wind ? 46 : 52
  S(c, k.base, 38, -92 + h, 55, -82 + h, handX + 9, handY + 8, handX - 8, handY + 6, 40, -70 + h)
  S(c, k.dark, handX - 9, handY - 4, handX + 9, handY - 4, handX + 8, handY + 9, handX - 8, handY + 9)
  held(c, handX, handY, m.wind ? -0.5 + Math.sin(pose.time * 20) * 0.04 : 0.25, () => maul(c, 52))
  return { glows, head: [0, -116 + h], hands: [0, -52 + h] }
}

const bat: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const flap = Math.sin(pose.time * (m.wind ? 16 : 10))
  const y = -72 + m.hover + m.breath
  const tip = y - 8 - flap * 26
  mirror(c, () => {
    S(c, k.dark, 8, y - 6, 34, y - 22 - flap * 8, 66, tip, 58, y + 4 - flap * 10, 46, y - 2 - flap * 6, 40, y + 12 - flap * 4, 28, y + 2, 22, y + 14, 8, y + 6)
    stroke(c, k.light, 1, 9, y - 5, 34, y - 22 - flap * 8, 66, tip)
    stroke(c, k.base, 1, 34, y - 22 - flap * 8, 46, y - 2 - flap * 6)
    stroke(c, k.base, 1, 34, y - 22 - flap * 8, 28, y + 2)
    S(c, k.base, 5, y - 16, 16, y - 36, 13, y - 14)
    S(c, k.accent, 8, y - 17, 14, y - 30, 12, y - 16)
    S(c, k.dark, 3, y + 16, 9, y + 26, 5, y + 28, 1, y + 18)
  })
  S(c, k.base, -11, y - 14, 11, y - 14, 13, y + 4, 7, y + 19, -7, y + 19, -13, y + 4)
  S(c, k.light, -8, y - 13, 8, y - 13, 10, y - 6, -10, y - 6)
  S(c, k.dark, -6, y + 4, 6, y + 4, 4, y + 17, -4, y + 17)
  const glows = eyes(c, k, pose, y - 8, 3, 4, 3)
  S(c, k.accent, -3, y - 3, 3, y - 3, 0, y + 1)
  R(c, INK, -5, y + 1, 10, 3)
  S(c, '#e9e3d0', -5, y + 1, -2, y + 1, -3, y + 7)
  S(c, '#e9e3d0', 5, y + 1, 2, y + 1, 3, y + 7)
  return { glows, head: [0, y - 38], hands: [0, y + 10] }
}

const moth: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const flap = Math.sin(pose.time * (m.wind ? 12 : 6)) * 0.5 + 0.5
  const y = -70 + m.hover + m.breath
  const reach = 58 - flap * 14
  const glows: Glow[] = [{ x: 0, y: y + 22, radius: 26, color: k.accent }]
  mirror(c, () => {
    S(c, k.dark, 6, y - 12, reach * 0.5, y - 44, reach, y - 40, reach + 6, y - 16, reach - 8, y + 2, 8, y)
    S(c, k.base, 7, y - 11, reach * 0.5, y - 40, reach - 4, y - 36, reach, y - 17, reach - 10, y - 2, 8, y - 2)
    oval(c, k.dark, reach * 0.62, y - 22, 9, 9)
    oval(c, k.accent, reach * 0.62, y - 22, 6, 6)
    oval(c, INK, reach * 0.62, y - 22, 2.5, 2.5)
    S(c, k.dark, 6, y + 2, reach - 14, y + 6, reach - 20, y + 30, reach * 0.35, y + 36, 6, y + 16)
    S(c, k.light, 7, y + 4, reach - 17, y + 8, reach - 22, y + 27, reach * 0.36, y + 32, 7, y + 15)
    stroke(c, k.dark, 1, 8, y + 8, reach - 21, y + 24)
    stroke(c, k.dark, 2, 3, y - 24, 12, y - 42, 20, y - 44)
    oval(c, k.accent, 21, y - 44, 2.5, 2.5)
  })
  S(c, k.base, -8, y - 22, 8, y - 22, 10, y - 4, 6, y + 8, -6, y + 8, -10, y - 4)
  for (const fluff of [-18, -11, -4]) stroke(c, k.light, 1, -8, y + fluff, 8, y + fluff)
  S(c, k.accent, -6, y + 8, 6, y + 8, 8, y + 26, 0, y + 40, -8, y + 26)
  S(c, '#fff5cf', -3, y + 12, 3, y + 12, 4, y + 26, 0, y + 33, -4, y + 26)
  for (const band of [16, 23]) stroke(c, k.dark, 1, -7, y + band, 7, y + band)
  oval(c, INK, -4, y - 17, 3, 3.5)
  oval(c, INK, 4, y - 17, 3, 3.5)
  if (!m.blink) { R(c, k.eye, -5, y - 19, 2, 2); R(c, k.eye, 3, y - 19, 2, 2) }
  return { glows, head: [0, y - 50], hands: [0, y - 4] }
}

const hexer: Sprite = (c, k, pose, variant) => {
  const m = motion(pose)
  const h = m.breath
  const drift = Math.sin(pose.time * 1.4) * 2
  S(c, k.dark, -24, 0, 24, 0, 28, -10, 22, -52 + h, -22, -52 + h, -30, -10)
  S(c, k.base, -21, -2, -27, -12, -19, -52 + h, 19, -52 + h, 25, -12, 17, -2, 10, -6, 3, -1, -5, -6, -12, -1)
  stroke(c, k.dark, 1, -8, -50 + h, -11, -8)
  stroke(c, k.dark, 1, 7, -50 + h, 11, -8)
  R(c, k.accent, -17, -40 + h, 34, 3)
  for (const x of [-12, -2, 8]) S(c, k.light, x, -37 + h, x + 4, -37 + h, x + 2, -31 + h)
  S(c, k.base, -26, -58 + h, 26, -58 + h, 30, -46 + h, 20, -40 + h, -20, -40 + h, -30, -46 + h)
  S(c, k.dark, -18, -56 + h, -8, -92 + h, 6, -100 + h, 20, -82 + h, 19, -56 + h)
  S(c, k.base, -20, -58 + h, -11, -90 + h, 4, -98 + h, 18, -84 + h, 20, -58 + h, 12, -64 + h, 10, -80 + h, 0, -86 + h, -9, -78 + h, -12, -62 + h)
  S(c, INK, -11, -62 + h, -8, -78 + h, 0, -85 + h, 9, -79 + h, 11, -62 + h, 0, -58 + h)
  S(c, k.light, -9, -90 + h, 3, -97 + h, 10, -90 + h, 2, -93 + h)
  const glows = eyes(c, k, pose, -74 + h, 2, 4, 3)
  S(c, k.light, -4, -64 + h, 4, -64 + h, 2, -56 + h, 0, -52 + h, -2, -56 + h)
  const castY = pose.intent === 'hex' ? -66 + h : -44 + h
  S(c, k.base, -22, -56 + h, -32, -48 + h, -30, castY + 6, -24, castY, -22, -44 + h)
  S(c, k.light, -31, castY + 4, -24, castY - 2, -22, castY + 3, -27, castY + 8)
  const staffX = 31 + drift * 0.4
  const top = -112 + h - m.wind * 8
  R(c, '#4a3b2c', staffX - 1.5, top + 8, 3, 112 - h + m.wind * 8)
  S(c, k.base, 22, -56 + h, 33, -52 + h, staffX + 4, -40 + h, staffX - 4, -36 + h, 22, -44 + h)
  if (variant === 0) {
    S(c, '#d9d2b8', staffX - 7, top + 10, staffX - 8, top, staffX - 4, top - 6, staffX + 4, top - 6, staffX + 8, top, staffX + 7, top + 10)
    R(c, INK, staffX - 5, top, 3, 4)
    R(c, INK, staffX + 2, top, 3, 4)
    R(c, INK, staffX - 3, top + 7, 6, 2)
    glows.push({ x: staffX, y: top + 2, radius: 12, color: k.eye })
  } else {
    stroke(c, '#8a7a5c', 1, staffX, top + 8, staffX - 9 + drift, top + 24)
    S(c, '#8a7a5c', staffX - 14 + drift, top + 24, staffX - 4 + drift, top + 24, staffX - 6 + drift, top + 36, staffX - 12 + drift, top + 36)
    R(c, k.eye, staffX - 12 + drift, top + 27, 6, 3)
    S(c, '#b3a070', staffX - 4, top + 8, staffX, top, staffX + 4, top + 8)
    glows.push({ x: staffX - 9 + drift, y: top + 28, radius: 16, color: k.eye })
  }
  return { glows, head: [0, -104 + h], hands: [-27, castY - 4] }
}

const hound: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath
  const crouch = m.wind * 6
  const glows: Glow[] = []
  S(c, k.dark, 22, -38 + h, 50, -42 + h, 62, -22, 60, 0, 48, 0, 50, -18, 40, -22, 28, -18)
  S(c, k.dark, 58, -40 + h, 74, -52 + h + Math.sin(pose.time * 3) * 4, 70, -34 + h)
  mirror(c, () => {
    S(c, k.base, 12, -40 + h + crouch, 26, -40 + h + crouch, 27, -8, 31, -3, 31, 0, 12, 0, 15, -8)
    S(c, k.light, 14, 0, 18, -4, 21, 0, 24, -4, 27, 0)
  })
  S(c, k.base, -30, -34 + h + crouch, 30, -34 + h + crouch, 34, -58 + h + crouch, 20, -72 + h + crouch, -20, -72 + h + crouch, -34, -58 + h + crouch)
  S(c, k.dark, -18, -40 + h + crouch, 18, -40 + h + crouch, 12, -26 + crouch, -12, -26 + crouch)
  for (const [x, size] of [[-22, 12], [-8, 16], [8, 15], [22, 11]] as const) {
    flame(c, x, -68 + h + crouch, size, pose.time + x, [k.accent, '#f7c56a', '#fff0b8'])
  }
  glows.push({ x: 0, y: -80 + h + crouch, radius: 34, color: k.accent })
  const y = -30 + h + crouch * 1.5
  S(c, k.base, -19, y - 22, 19, y - 22, 22, y - 6, 13, y + 10, -13, y + 10, -22, y - 6)
  mirror(c, () => {
    S(c, k.base, 12, y - 20, 25, y - 38, 22, y - 14)
    S(c, k.dark, 15, y - 21, 23, y - 33, 21, y - 17)
  })
  S(c, k.light, -12, y - 21, 12, y - 21, 15, y - 14, -15, y - 14)
  S(c, k.dark, -18, y - 14, -4, y - 10, 4, y - 10, 18, y - 14, 15, y - 8, -15, y - 8)
  glows.push(...eyes(c, k, pose, y - 9, 5, 6, 3))
  S(c, k.dark, -11, y - 2, 11, y - 2, 9, y + 10, -9, y + 10)
  S(c, INK, -3, y - 4, 3, y - 4, 2, y, -2, y)
  const jaw = m.wind ? 6 : 2 + Math.sin(pose.time * 3)
  S(c, k.accent, -8, y + 3, 8, y + 3, 7, y + 5 + jaw, -7, y + 5 + jaw)
  for (const x of [-8, -3, 2, 6]) S(c, '#ece4c8', x, y + 3, x + 3, y + 3, x + 1.5, y + 7)
  S(c, k.base, -9, y + 5 + jaw, 9, y + 5 + jaw, 6, y + 10 + jaw, -6, y + 10 + jaw)
  glows.push({ x: 0, y: y + 5, radius: 12 + jaw, color: k.accent })
  return { glows, head: [0, -96 + h], hands: [0, y + 4] }
}

// variant 0: hollow forge armor, 1: crescent knight, 2: oathbound tower shield
const knight: Sprite = (c, k, pose, variant) => {
  const m = motion(pose)
  const h = m.breath * 0.6
  const glows: Glow[] = []
  if (variant === 2) S(c, k.accent, -26, -92 + h, 26, -92 + h, 34, -8, 20, -14, 8, -6, -8, -14, -20, -6, -34, -12)
  mirror(c, () => {
    S(c, k.dark, 5, 0, 22, 0, 21, -6, 17, -9, 18, -44, 5, -44)
    S(c, k.base, 6, -12, 17, -12, 18, -42, 6, -42)
    S(c, k.light, 6, -30, 17, -30, 18, -24, 6, -24)
    S(c, k.light, 8, -12, 12, -12, 12, -42, 8, -42)
  })
  S(c, k.dark, -19, -50, 19, -50, 22, -38, 0, -30, -22, -38)
  S(c, k.base, -22, -48, 22, -48, 26, -88 + h, 0, -94 + h, -26, -88 + h)
  S(c, k.light, -24, -86 + h, 0, -92 + h, 24, -86 + h, 18, -76 + h, 0, -82 + h, -18, -76 + h)
  S(c, k.dark, -3, -90 + h, 3, -90 + h, 2, -50, -2, -50)
  R(c, k.accent, -22, -52, 44, 4)
  if (variant === 0) {
    S(c, INK, -11, -76 + h, 11, -76 + h, 8, -58 + h, -8, -58 + h)
    flame(c, 0, -59 + h, 13, pose.time, [k.accent, '#f7c56a', '#fff0b8'])
    for (const x of [-7, 0, 7]) R(c, k.dark, x - 1, -76 + h, 2, 18)
    glows.push({ x: 0, y: -66 + h, radius: 24, color: k.accent })
  } else {
    S(c, k.accent, 0, -76 + h, 7, -68 + h, 0, -58 + h, -7, -68 + h)
    S(c, k.dark, 0, -72 + h, 4, -68 + h, 0, -63 + h, -4, -68 + h)
  }
  mirror(c, () => {
    S(c, k.base, 20, -94 + h, 38, -90 + h, 40, -76 + h, 24, -74 + h)
    S(c, k.light, 21, -93 + h, 37, -89 + h, 36, -85 + h, 22, -88 + h)
    R(c, k.accent, 29, -84 + h, 3, 3)
  })
  S(c, k.base, -11, -94 + h, 11, -94 + h, 13, -110 + h, 8, -119 + h, -8, -119 + h, -13, -110 + h)
  S(c, k.light, -7, -118 + h, 7, -118 + h, 11, -111 + h, -11, -111 + h)
  S(c, INK, -10, -108 + h, 10, -108 + h, 9, -103 + h, -9, -103 + h)
  R(c, INK, -1, -103 + h, 2, 8)
  if (variant === 0) {
    flame(c, 0, -117 + h, 12, pose.time + 3, [k.accent, '#f7c56a', '#fff0b8'])
    glows.push({ x: 0, y: -124 + h, radius: 18, color: k.accent })
  } else if (variant === 1) {
    S(c, k.accent, -12, -120 + h, -8, -134 + h, 0, -126 + h, 8, -134 + h, 12, -120 + h, 7, -124 + h, 0, -120 + h, -7, -124 + h)
  } else {
    S(c, k.accent, -3, -119 + h, 3, -119 + h, 5, -140 + h, 0, -146 + h, -5, -140 + h)
    S(c, k.dark, -1, -119 + h, 1, -119 + h, 1, -141 + h, -1, -141 + h)
  }
  if (!m.blink) {
    R(c, k.eye, -7, -107 + h, 4, 3)
    R(c, k.eye, 3, -107 + h, 4, 3)
    glows.push({ x: -5, y: -105 + h, radius: 7, color: k.eye }, { x: 5, y: -105 + h, radius: 7, color: k.eye })
  }
  S(c, k.base, -40, -78 + h, -27, -80 + h, -26, -52 + h, -38, -50 + h)
  if (variant === 2 || m.guard) {
    const x = m.guard ? -22 : -36
    const y = -52 + h
    S(c, k.dark, x - 16, y - 28, x + 16, y - 28, x + 16, y + 12, x, y + 26, x - 16, y + 12)
    S(c, k.base, x - 13, y - 25, x + 13, y - 25, x + 13, y + 10, x, y + 22, x - 13, y + 10)
    S(c, k.accent, x - 2, y - 25, x + 2, y - 25, x + 2, y + 20, x, y + 22, x - 2, y + 20)
    R(c, k.accent, x - 13, y - 8, 26, 3)
  } else {
    S(c, k.dark, -41, -54 + h, -26, -54 + h, -27, -42 + h, -40, -42 + h)
  }
  const handY = m.wind ? -112 + h : -46 + h
  const handX = m.wind ? 30 : 34
  S(c, k.base, 27, -80 + h, 40, -78 + h, handX + 6, handY + 6, handX - 7, handY + 4)
  S(c, k.dark, handX - 7, handY - 5, handX + 7, handY - 5, handX + 6, handY + 6, handX - 6, handY + 6)
  held(c, handX, handY, m.wind ? -0.25 + Math.sin(pose.time * 22) * 0.04 : variant === 2 ? 0.2 : 0.5, () => sword(c, variant === 2 ? 62 : 52, variant === 2 ? 7 : 5))
  return { glows, head: [0, -126 + h], hands: [0, -60 + h] }
}

const imp: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const flap = Math.sin(pose.time * 14)
  const y = -46 + m.hover * 0.8 + m.breath
  const glows: Glow[] = []
  mirror(c, () => {
    S(c, k.dark, 10, y - 14, 30, y - 30 - flap * 8, 44, y - 22 - flap * 12, 38, y - 10 - flap * 5, 30, y - 14 - flap * 4, 26, y - 2, 12, y - 4)
    stroke(c, k.light, 1, 10, y - 13, 30, y - 30 - flap * 8, 44, y - 22 - flap * 12)
    S(c, k.base, 6, y + 14, 15, y + 22, 13, y + 32, 7, y + 34, 9, y + 24, 3, y + 18)
    S(c, k.base, 8, y - 30, 15, y - 46, 14, y - 28)
    S(c, k.light, 10, y - 32, 14, y - 42, 13, y - 30)
  })
  const tail = Math.sin(pose.time * 3) * 5
  stroke(c, k.dark, 3, 6, y + 14, 22, y + 20, 30 + tail, y + 8, 26 + tail, y - 2)
  S(c, k.accent, 21 + tail, y - 2, 26 + tail, y - 12, 31 + tail, y - 2)
  oval(c, k.base, 0, y + 4, 13, 14)
  oval(c, k.dark, 0, y + 9, 8, 8)
  oval(c, k.accent, 0, y + 9, 5, 5)
  glows.push({ x: 0, y: y + 9, radius: 14, color: k.accent })
  oval(c, k.base, 0, y - 20, 14, 13)
  S(c, k.light, -9, y - 30, 9, y - 30, 12, y - 24, -12, y - 24)
  S(c, k.dark, -13, y - 25, -3, y - 20, 3, y - 20, 13, y - 25, 11, y - 19, -11, y - 19)
  glows.push(...eyes(c, k, pose, y - 20, 3, 5, 4))
  S(c, INK, -8, y - 13, 8, y - 13, 5, y - 8, -5, y - 8)
  for (const x of [-6, -2, 2]) S(c, '#f3ecd2', x, y - 13, x + 4, y - 13, x + 2, y - 10)
  const armY = m.wind ? y - 26 : y + 6
  mirror(c, () => {
    S(c, k.base, 10, y - 4, 19, y - 2, 21, armY + 4, 17, armY + 8, 14, y + 4)
    S(c, k.light, 16, armY + 6, 19, armY + 13, 21, armY + 6, 23, armY + 12, 23, armY + 4)
  })
  if (m.wind) {
    flame(c, 20, armY + 2, 11, pose.time, [k.accent, '#f7c56a', '#fff0b8'])
    glows.push({ x: 20, y: armY - 6, radius: 16, color: k.accent })
  }
  return { glows, head: [0, y - 50], hands: [0, y + 2] }
}

const golem: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const h = m.breath * 0.5
  const pulse = 0.5 + Math.sin(pose.time * 2.4) * 0.5
  const glows: Glow[] = []
  mirror(c, () => {
    S(c, k.dark, 6, 0, 32, 0, 32, -10, 28, -14, 28, -40, 6, -40)
    S(c, k.base, 8, -14, 26, -14, 26, -38, 8, -38)
    S(c, k.light, 8, -38, 26, -38, 26, -34, 8, -34)
  })
  S(c, k.dark, -30, -42, 30, -42, 26, -34, -26, -34)
  S(c, k.base, -36, -44, 36, -44, 40, -94 + h, -40, -94 + h)
  S(c, k.light, -40, -94 + h, 40, -94 + h, 38, -86 + h, -38, -86 + h)
  S(c, k.dark, -36, -44, -30, -44, -34, -86 + h, -40, -86 + h)
  for (const [x, y] of [[-26, -80], [20, -76], [-30, -56], [24, -54]] as const) R(c, k.dark, x, y + h, 6, 4)
  stroke(c, k.accent, 2, -14, -86 + h, -6, -74 + h, -12, -64 + h, -2, -52 + h)
  stroke(c, k.accent, 2, 16, -88 + h, 10, -72 + h, 18, -62 + h)
  stroke(c, k.accent, 1, -6, -74 + h, 6, -70 + h, 10, -72 + h)
  stroke(c, '#ffe2a0', 1, -13, -84 + h, -6, -74 + h, -11, -65 + h)
  glows.push({ x: 0, y: -70 + h, radius: 26 + pulse * 6, color: k.accent })
  S(c, k.base, -15, -94 + h, 15, -94 + h, 17, -116 + h, -17, -116 + h)
  S(c, k.light, -17, -116 + h, 17, -116 + h, 15, -111 + h, -15, -111 + h)
  S(c, INK, -12, -108 + h, 12, -108 + h, 11, -101 + h, -11, -101 + h)
  if (!m.blink) {
    const look = Math.sin(pose.time * 0.8) * 4
    R(c, k.eye, look - 4, -107 + h, 8, 4)
    glows.push({ x: look, y: -105 + h, radius: 12, color: k.eye })
  }
  const raise = m.wind * 44
  mirror(c, () => {
    S(c, k.base, 38, -98 + h, 58, -96 + h, 60, -76 + h, 40, -74 + h)
    S(c, k.light, 38, -98 + h, 58, -96 + h, 57, -91 + h, 39, -93 + h)
    S(c, k.dark, 44, -76 + h, 56, -76 + h, 57, -46 + h - raise, 45, -46 + h - raise)
    S(c, k.base, 39, -48 + h - raise, 63, -48 + h - raise, 64, -24 + h - raise, 40, -24 + h - raise)
    S(c, k.light, 39, -48 + h - raise, 63, -48 + h - raise, 62, -43 + h - raise, 40, -43 + h - raise)
    stroke(c, k.accent, 1, 46, -44 + h - raise, 52, -36 + h - raise, 48, -28 + h - raise)
  })
  return { glows, head: [0, -122 + h], hands: [0, -52 + h] }
}

const ooze: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const wobble = Math.sin(pose.time * 2.6)
  const rise = m.wind * 14
  const glows: Glow[] = []
  const top = -50 - wobble * 3 - rise
  const half = 44 + wobble * 3 - rise * 0.4
  S(c, k.dark, -half - 8, 0, half + 8, 0, half + 2, -8, -half - 2, -8)
  S(c, k.base, -half, -2, -half - 2, -18, -half + 10, top + 16, -14, top, 14, top, half - 10, top + 16, half + 2, -18, half, -2)
  S(c, k.light, -half + 12, top + 16, -13, top + 2, 6, top + 2, -6, top + 8, -half + 18, top + 20)
  for (const [x, y, size] of [[-24, top + 10, 9], [18, top + 8, 11], [0, top + 1, 8]] as const) {
    S(c, k.dark, x - size, y + 4, x - size * 0.6, y - 4, x + size * 0.5, y - 5, x + size, y + 3, x + size * 0.4, y + 7, x - size * 0.5, y + 7)
  }
  stroke(c, k.accent, 2, -half + 6, -12, -half + 16, -22, -half + 12, -32)
  stroke(c, k.accent, 2, half - 8, -10, half - 18, -24)
  for (const x of [-30, 26]) {
    const drip = (pose.time * 14 + x * 3) % 16
    R(c, k.accent, x, -4 - drip * 0.3, 3, 4 + drip * 0.2)
  }
  const eyeY = top + 26
  oval(c, INK, 0, eyeY, 15, 12)
  oval(c, k.accent, 0, eyeY, 12, m.blink ? 1 : 9)
  if (!m.blink) {
    oval(c, k.eye, 0, eyeY, 7, 7)
    S(c, INK, -1.5, eyeY - 7, 1.5, eyeY - 7, 2, eyeY, 1.5, eyeY + 7, -1.5, eyeY + 7, -2, eyeY)
    glows.push({ x: 0, y: eyeY, radius: 22, color: k.accent })
  }
  S(c, INK, -16, eyeY + 16, 16, eyeY + 16, 12, eyeY + 20 + m.wind * 5, -12, eyeY + 20 + m.wind * 5)
  for (let bubble = 0; bubble < 3; bubble += 1) {
    const life = (pose.time * 0.7 + bubble * 0.37) % 1
    oval(c, k.accent, -26 + bubble * 26, top + 4 - life * 18, 2.5 * (1 - life) + 1, 2.5 * (1 - life) + 1)
  }
  glows.push({ x: 0, y: -14, radius: 34, color: k.accent })
  return { glows, head: [0, top - 8], hands: [0, eyeY + 18] }
}

// variant 0: mist wraith with reaching claws, 1: a mirrored swordsman
const wraith: Sprite = (c, k, pose, variant) => {
  const m = motion(pose)
  const y = m.hover + m.breath
  const glows: Glow[] = []
  const hem: number[] = [-26, -70 + y]
  for (let step = 0; step <= 8; step += 1) {
    const x = -30 + step * 7.5
    hem.push(x, -14 + y + (step % 2 ? 12 : 0) + Math.sin(pose.time * 3 + step) * 4)
  }
  hem.push(26, -70 + y)
  S(c, k.dark, ...hem.map((value, index) => index % 2 ? value + 3 : value * 1.1))
  S(c, k.base, ...hem)
  S(c, k.light, -6, -78 + y, 6, -78 + y, 10, -30 + y, 0, -22 + y, -10, -30 + y)
  S(c, k.dark, -3, -70 + y, 3, -70 + y, 5, -34 + y, 0, -28 + y, -5, -34 + y)
  S(c, k.base, -30, -92 + y, 30, -92 + y, 34, -76 + y, 22, -66 + y, -22, -66 + y, -34, -76 + y)
  S(c, k.dark, -16, -86 + y, -12, -112 + y, 0, -122 + y, 12, -112 + y, 16, -86 + y, 0, -78 + y)
  S(c, k.base, -18, -88 + y, -14, -114 + y, 0, -125 + y, 14, -114 + y, 18, -88 + y, 11, -92 + y, 9, -108 + y, 0, -115 + y, -9, -108 + y, -11, -92 + y)
  S(c, INK, -10, -91 + y, -8, -107 + y, 0, -114 + y, 8, -107 + y, 10, -91 + y, 0, -82 + y)
  if (variant === 1) {
    stroke(c, k.accent, 1, -2, -112 + y, 2, -102 + y, -3, -96 + y, 1, -86 + y)
    stroke(c, k.accent, 1, 2, -102 + y, 7, -98 + y)
  }
  if (!m.blink) {
    S(c, k.eye, -7, -103 + y, -2, -101 + y, -3, -97 + y, -7, -99 + y)
    S(c, k.eye, 7, -103 + y, 2, -101 + y, 3, -97 + y, 7, -99 + y)
    glows.push({ x: -5, y: -100 + y, radius: 9, color: k.eye }, { x: 5, y: -100 + y, radius: 9, color: k.eye })
  }
  S(c, INK, -3, -93 + y, 3, -93 + y, 2, -86 + y + m.wind * 4, -2, -86 + y + m.wind * 4)
  const reach = m.wind * 12 + Math.sin(pose.time * 1.5) * 3
  S(c, k.base, -30, -88 + y, -44, -76 + y, -50 - reach, -50 + y - reach, -42 - reach, -46 + y - reach, -36, -70 + y, -26, -72 + y)
  for (const finger of [0, 5, 10]) stroke(c, k.light, 2, -47 - reach + finger * 0.6, -49 + y - reach, -52 - reach + finger, -34 + y - reach)
  if (variant === 1) {
    const handY = m.wind ? -104 + y : -52 + y
    S(c, k.base, 30, -88 + y, 44, -78 + y, 44, handY + 6, 36, handY + 4, 26, -72 + y)
    held(c, 40, handY, m.wind ? -0.3 : 0.55, () => sword(c, 52, 5))
  } else {
    S(c, k.base, 30, -88 + y, 44, -76 + y, 50 + reach, -50 + y - reach, 42 + reach, -46 + y - reach, 36, -70 + y, 26, -72 + y)
    for (const finger of [0, 5, 10]) stroke(c, k.light, 2, 47 + reach - finger * 0.6, -49 + y - reach, 52 + reach - finger, -34 + y - reach)
  }
  glows.push({ x: 0, y: -60 + y, radius: 40, color: k.accent })
  return { glows, head: [0, -130 + y], hands: [0, -58 + y] }
}

const king: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const risen = pose.phase === 2
  const lift = risen ? -10 + m.hover : 0
  const h = m.breath * 0.6 + lift
  const glows: Glow[] = []
  if (!risen) {
    S(c, '#3a3540', -40, 0, 40, 0, 40, -112, 28, -136, 14, -124, 0, -144, -14, -124, -28, -136, -40, -112)
    S(c, '#4b4552', -36, -4, 36, -4, 36, -110, 26, -128, 14, -118, 0, -136, -14, -118, -26, -128, -36, -110)
    for (const y of [-100, -70, -40]) R(c, '#3a3540', -36, y, 72, 2)
    mirror(c, () => { S(c, '#5a5360', 36, -52, 52, -52, 52, 0, 36, 0); oval(c, '#cfc6a8', 44, -56, 6, 6); R(c, INK, 41, -58, 2, 2); R(c, INK, 45, -58, 2, 2) })
  } else {
    for (const x of [-44, 44]) { flame(c, x, -30 + m.hover, 14, pose.time + x, ['#4f7fa8', '#9fd6ff', '#e8f6ff']); glows.push({ x, y: -40 + m.hover, radius: 20, color: '#9fd6ff' }) }
  }
  const hemY = risen ? -6 + lift : 0
  S(c, k.accent, -30, hemY, 30, hemY, 26, -52 + h, -26, -52 + h)
  S(c, '#5a2c44', -30, hemY, -20, hemY, -14, -52 + h, -26, -52 + h)
  S(c, '#5a2c44', 30, hemY, 20, hemY, 14, -52 + h, 26, -52 + h)
  if (risen) for (let rag = 0; rag < 6; rag += 1) S(c, k.accent, -30 + rag * 10, hemY, -20 + rag * 10, hemY, -25 + rag * 10, hemY + 10 + Math.sin(pose.time * 3 + rag) * 3)
  R(c, '#c9a85a', -3, -50 + h, 6, 50 - h + hemY)
  S(c, k.accent, -26, -50 + h, 26, -50 + h, 28, -86 + h, -28, -86 + h)
  for (let rib = 0; rib < 3; rib += 1) {
    S(c, k.base, -12, -80 + h + rib * 8, 12, -80 + h + rib * 8, 10, -76 + h + rib * 8, -10, -76 + h + rib * 8)
  }
  R(c, k.base, -1.5, -84 + h, 3, 30)
  S(c, '#d9d4c4', -34, -96 + h, 34, -96 + h, 38, -82 + h, 20, -76 + h, 0, -82 + h, -20, -76 + h, -38, -82 + h)
  for (const x of [-28, -14, 0, 14, 28]) R(c, '#8f8a7e', x - 1, -90 + h, 2, 6)
  S(c, k.base, -11, -96 + h, 11, -96 + h, 13, -112 + h, 8, -121 + h, -8, -121 + h, -13, -112 + h)
  S(c, k.light, -7, -120 + h, 7, -120 + h, 11, -113 + h, -11, -113 + h)
  S(c, INK, -9, -112 + h, -3, -111 + h, -4, -104 + h, -9, -105 + h)
  S(c, INK, 9, -112 + h, 3, -111 + h, 4, -104 + h, 9, -105 + h)
  S(c, INK, -1, -104 + h, 1, -104 + h, 2, -100 + h, -2, -100 + h)
  R(c, k.dark, -7, -99 + h, 14, 2)
  for (const x of [-6, -2, 2]) R(c, k.light, x, -100 + h, 2, 3)
  const eyeColor = risen ? '#9fd6ff' : k.eye
  if (!m.blink) {
    R(c, eyeColor, -8, -110 + h, 3, 3)
    R(c, eyeColor, 5, -110 + h, 3, 3)
    glows.push({ x: -6, y: -108 + h, radius: risen ? 12 : 8, color: eyeColor }, { x: 6, y: -108 + h, radius: risen ? 12 : 8, color: eyeColor })
  }
  if (!risen) {
    S(c, '#c9a85a', -14, -118 + h, -16, -138 + h, -9, -128 + h, -5, -142 + h, 0, -130 + h, 5, -142 + h, 9, -128 + h, 16, -138 + h, 14, -118 + h)
    S(c, '#f0d68f', -14, -118 + h, 14, -118 + h, 13, -122 + h, -13, -122 + h)
    R(c, '#b04a5a', -2, -127 + h, 4, 4)
    glows.push({ x: 0, y: -125 + h, radius: 8, color: '#f0d68f' })
  } else {
    S(c, '#c9a85a', -14, -118 + h, -16, -134 + h, -9, -126 + h, -6, -119 + h)
    S(c, '#c9a85a', 14, -118 + h, 16, -130 + h, 10, -124 + h, 8, -119 + h)
    flame(c, 0, -119 + h, 15, pose.time, ['#4f7fa8', '#9fd6ff', '#e8f6ff'])
    glows.push({ x: 0, y: -128 + h, radius: 22, color: '#9fd6ff' })
  }
  if (risen) {
    const handY = m.wind ? -136 + h : -100 + h
    S(c, k.base, -30, -92 + h, -46, -84 + h, -52, -60 + h, -46, -58 + h, -40, -78 + h, -28, -80 + h)
    S(c, k.light, -52, -62 + h, -56, -50 + h, -50, -58 + h, -48, -48 + h, -45, -60 + h)
    S(c, k.base, 30, -92 + h, 44, -92 + h, 50, handY + 6, 42, handY + 2, 28, -80 + h)
    held(c, 46, handY, m.wind ? -0.2 + Math.sin(pose.time * 22) * 0.04 : 0.35, () => sword(c, 70, 8))
    return { glows, head: [0, -146 + h], hands: [-50, -66 + h] }
  }
  mirror(c, () => {
    S(c, k.base, 30, -92 + h, 40, -84 + h, 30, -58 + h - m.wind * 20, 8, -50 + h - m.wind * 20, 6, -58 + h - m.wind * 20, 24, -66 + h, 26, -80 + h)
  })
  held(c, 0, -52 + h - m.wind * 20, Math.PI + (m.wind ? Math.sin(pose.time * 22) * 0.03 : 0), () => { sword(c, 50 - m.wind * 16, 8) })
  return { glows, head: [0, -146 + h], hands: [0, -66 + h] }
}

const drake: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const wild = pose.phase === 2
  const h = m.breath
  const flap = Math.sin(pose.time * (wild ? 3.2 : 1.6)) * (wild ? 10 : 4)
  const glows: Glow[] = []
  mirror(c, () => {
    S(c, k.dark, 16, -78 + h, 44, -112 + h - flap, 92, -132 + h - flap * 1.6, 88, -98 + h - flap, 96, -70 + h - flap * 0.6, 76, -74 + h, 72, -48 + h, 54, -62 + h, 44, -40 + h, 24, -50 + h)
    stroke(c, k.light, 2, 16, -78 + h, 44, -112 + h - flap, 92, -132 + h - flap * 1.6)
    stroke(c, k.base, 1, 44, -112 + h - flap, 76, -74 + h)
    stroke(c, k.base, 1, 44, -112 + h - flap, 54, -62 + h)
    S(c, k.light, 90, -134 + h - flap * 1.6, 98, -142 + h - flap * 1.6, 94, -128 + h - flap * 1.6)
    if (wild) {
      for (const [x, y, size] of [[52, -108, 12], [72, -116, 14], [88, -122, 10]] as const) flame(c, x, y + h - flap * 1.3, size, pose.time + x, [k.accent, '#f7c56a', '#fff0b8'])
      glows.push({ x: 70, y: -120 + h - flap, radius: 34, color: k.accent })
    }
    S(c, k.dark, 14, 0, 44, 0, 42, -8, 36, -12, 34, -40 + h, 14, -44 + h)
    S(c, k.base, 16, -12, 34, -12, 32, -40 + h, 16, -42 + h)
    for (const claw of [16, 25, 34]) S(c, '#e9dfc0', claw, 0, claw + 4, -7, claw + 8, 0)
  })
  S(c, k.base, -30, -24, 30, -24, 34, -70 + h, 18, -92 + h, -18, -92 + h, -34, -70 + h)
  S(c, '#c9a36a', -16, -26, 16, -26, 18, -70 + h, 10, -86 + h, -10, -86 + h, -18, -70 + h)
  for (let plate = 0; plate < 6; plate += 1) stroke(c, '#8f6a44', 1, -17 + plate * 0.4, -34 - plate * 9 + h * (plate / 6), 17 - plate * 0.4, -34 - plate * 9 + h * (plate / 6))
  if (wild) { stroke(c, k.accent, 2, -6, -80 + h, 0, -60 + h, -4, -44 + h); glows.push({ x: 0, y: -60 + h, radius: 26, color: k.accent }) }
  const lunge = m.wind * 10
  const y = -92 + h + lunge
  S(c, k.base, -15, -86 + h, 15, -86 + h, 12, y - 6, -12, y - 6)
  S(c, k.base, -17, y - 30, 17, y - 30, 22, y - 14, 13, y + 12, -13, y + 12, -22, y - 14)
  mirror(c, () => {
    S(c, '#d8cba6', 10, y - 28, 24, y - 56, 30, y - 52, 19, y - 22)
    S(c, k.dark, 19, y - 18, 30, y - 24, 24, y - 8)
  })
  S(c, k.light, -11, y - 29, 11, y - 29, 14, y - 20, -14, y - 20)
  S(c, k.dark, -18, y - 20, -5, y - 14, 5, y - 14, 18, y - 20, 15, y - 12, -15, y - 12)
  if (!m.blink) {
    S(c, k.eye, -15, y - 14, -6, y - 12, -7, y - 8, -14, y - 9)
    S(c, k.eye, 15, y - 14, 6, y - 12, 7, y - 8, 14, y - 9)
    R(c, INK, -11, y - 13, 2, 4)
    R(c, INK, 9, y - 13, 2, 4)
    glows.push({ x: -10, y: y - 11, radius: 10, color: k.eye }, { x: 10, y: y - 11, radius: 10, color: k.eye })
  }
  S(c, k.dark, -10, y - 4, 10, y - 4, 9, y + 12, -9, y + 12)
  R(c, INK, -6, y - 2, 3, 2)
  R(c, INK, 3, y - 2, 3, 2)
  const jaw = wild || m.wind ? 9 : 2
  S(c, k.accent, -9, y + 6, 9, y + 6, 8, y + 8 + jaw, -8, y + 8 + jaw)
  for (const x of [-9, -4, 1, 6]) S(c, '#f3ecd2', x, y + 6, x + 3, y + 6, x + 1.5, y + 11)
  S(c, k.base, -10, y + 8 + jaw, 10, y + 8 + jaw, 6, y + 14 + jaw, -6, y + 14 + jaw)
  glows.push({ x: 0, y: y + 10, radius: 10 + jaw * 1.6, color: k.accent })
  return { glows, head: [0, y - 60], hands: [0, y + 12] }
}

const warden: Sprite = (c, k, pose) => {
  const m = motion(pose)
  const unbound = pose.phase === 2
  const y = m.hover * 0.6 + m.breath * 0.5
  const glows: Glow[] = []
  const halo = unbound ? k.accent : '#e8dcae'
  const spin = unbound ? pose.time * 0.3 : 0
  ring(c, halo, 0, -122 + y, 24, spin + (unbound ? 0.5 : 0), spin + Math.PI * (unbound ? 1.6 : 2))
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = ray * Math.PI / 4 + spin
    stroke(c, halo, 2, Math.cos(angle) * 27, -122 + y + Math.sin(angle) * 27, Math.cos(angle) * 33, -122 + y + Math.sin(angle) * 33)
  }
  glows.push({ x: 0, y: -122 + y, radius: 40, color: halo })
  if (unbound) {
    for (const side of [-1, 1]) {
      for (let arm = 0; arm < 3; arm += 1) {
        const wave = Math.sin(pose.time * 2 + arm + side) * 8
        stroke(c, '#2a2438', 4, side * 14, -70 + y + arm * 12, side * (40 + arm * 6), -86 + y + arm * 18 + wave, side * (58 + arm * 6), -70 + y + arm * 22 - wave)
        stroke(c, k.accent, 1, side * 14, -71 + y + arm * 12, side * (40 + arm * 6), -87 + y + arm * 18 + wave)
      }
    }
  }
  const hem: number[] = [-18, -96 + y]
  for (let step = 0; step <= 6; step += 1) hem.push(-30 + step * 10, -2 + y + (step % 2 ? 8 : 0) + Math.sin(pose.time * 2 + step) * 2)
  hem.push(18, -96 + y)
  S(c, k.dark, ...hem.map((value, index) => index % 2 ? value + 2 : value * 1.12))
  S(c, k.base, ...hem)
  S(c, k.light, -5, -94 + y, 5, -94 + y, 9, -12 + y, -9, -12 + y)
  S(c, k.accent, -2, -92 + y, 2, -92 + y, 3, -14 + y, -3, -14 + y)
  for (const mark of [-76, -58, -40]) S(c, k.accent, 0, mark + y - 5, 5, mark + y, 0, mark + y + 5, -5, mark + y)
  S(c, k.base, -26, -104 + y, 26, -104 + y, 30, -90 + y, 16, -82 + y, -16, -82 + y, -30, -90 + y)
  S(c, k.dark, -26, -104 + y, -18, -104 + y, -22, -86 + y, -30, -90 + y)
  S(c, k.dark, -13, -100 + y, -11, -126 + y, 0, -136 + y, 11, -126 + y, 13, -100 + y)
  if (unbound) {
    S(c, '#2a2438', -10, -102 + y, -9, -124 + y, 0, -132 + y, 9, -124 + y, 10, -102 + y, 0, -96 + y)
    S(c, k.light, -10, -102 + y, -9, -124 + y, -2, -130 + y, -4, -116 + y, -1, -108 + y, -6, -100 + y)
    if (!m.blink) {
      for (const [x, ey] of [[3, -122], [6, -114], [2, -106]] as const) { R(c, k.accent, x, ey + y, 4, 3); glows.push({ x: x + 2, y: ey + y + 1, radius: 8, color: k.accent }) }
      R(c, INK, -7, -118 + y, 3, 5)
    }
  } else {
    S(c, k.light, -10, -102 + y, -9, -124 + y, 0, -132 + y, 9, -124 + y, 10, -102 + y, 0, -96 + y)
    S(c, k.base, 0, -132 + y, 9, -124 + y, 10, -102 + y, 0, -96 + y)
    R(c, INK, -1, -126 + y, 2, 22)
    if (!m.blink) { R(c, INK, -7, -118 + y, 4, 2); R(c, INK, 3, -118 + y, 4, 2) }
    glows.push({ x: 0, y: -116 + y, radius: 14, color: k.accent })
  }
  const keyX = 36
  const keyTop = -140 + y - m.wind * 12
  S(c, k.base, 24, -100 + y, 34, -96 + y, keyX + 5, -70 + y, keyX - 5, -66 + y, 24, -86 + y)
  R(c, '#b9a36b', keyX - 1.5, keyTop + 14, 3, -keyTop - 14 + y)
  ring(c, '#d9c489', keyX, keyTop + 6, 8)
  R(c, '#d9c489', keyX + 1, -22 + y, 9, 3)
  R(c, '#d9c489', keyX + 1, -14 + y, 6, 3)
  glows.push({ x: keyX, y: keyTop + 6, radius: 14, color: '#d9c489' })
  S(c, k.base, -24, -100 + y, -36, -92 + y, -38 - m.guard * 4, -64 + y, -30, -62 + y, -24, -84 + y)
  S(c, k.light, -39, -66 + y, -42, -54 + y, -36, -62 + y, -34, -52 + y, -31, -64 + y)
  return { glows, head: [0, -152 + y], hands: [-36, -58 + y] }
}

const CREATURES: Record<BattleRoomId, { sprite: Sprite; variant: number; tones: Tones }> = {
  'crypt-skulk': { sprite: skulk, variant: 0, tones: { base: '#6f7a55', dark: '#3f4a37', light: '#a9b07d', accent: '#7d5a3c', eye: '#e9d27a' } },
  'mist-skulk': { sprite: skulk, variant: 1, tones: { base: '#7d8fa3', dark: '#46536a', light: '#c4d3dc', accent: '#5d6c85', eye: '#bfe9f2' } },
  'bone-sentry': { sprite: skeleton, variant: 0, tones: { base: '#cfc7ad', dark: '#7d7868', light: '#efe9d2', accent: '#6b7a86', eye: '#7fd6c9' } },
  'moss-crawler': { sprite: crawler, variant: 0, tones: { base: '#55703f', dark: '#2f4029', light: '#93b066', accent: '#b6884a', eye: '#f0c95a' } },
  'grave-brute': { sprite: brute, variant: 0, tones: { base: '#7c7468', dark: '#47423d', light: '#b0a792', accent: '#5c6b4a', eye: '#e0714f' } },
  'gloom-bat': { sprite: bat, variant: 0, tones: { base: '#5b5274', dark: '#322c44', light: '#9389b5', accent: '#a8566a', eye: '#f06a6a' } },
  'bog-hexer': { sprite: hexer, variant: 0, tones: { base: '#4d5a45', dark: '#2a3229', light: '#8fa07a', accent: '#b9a36b', eye: '#a5f07a' } },
  'cinder-hound': { sprite: hound, variant: 0, tones: { base: '#6a443c', dark: '#382527', light: '#a3604a', accent: '#f0913f', eye: '#ffd27a' } },
  'forge-guardian': { sprite: knight, variant: 0, tones: { base: '#6d625c', dark: '#3a3433', light: '#a8998a', accent: '#f08a3c', eye: '#ffb85a' } },
  'coal-imp': { sprite: imp, variant: 0, tones: { base: '#8a3f33', dark: '#4a2424', light: '#d06a45', accent: '#f7b34d', eye: '#ffe08a' } },
  'slag-sentry': { sprite: golem, variant: 0, tones: { base: '#5c5a60', dark: '#2f2e36', light: '#8f8c93', accent: '#ff8a3d', eye: '#ffc06a' } },
  'cinder-ooze': { sprite: ooze, variant: 0, tones: { base: '#4f3c39', dark: '#2a2023', light: '#7a5a4c', accent: '#ff7a2f', eye: '#ffd98a' } },
  'ash-acolyte': { sprite: hexer, variant: 1, tones: { base: '#6b5f5c', dark: '#3a3233', light: '#a8958a', accent: '#e0703c', eye: '#ff9a5a' } },
  'veil-wraith': { sprite: wraith, variant: 0, tones: { base: '#8fa0b4', dark: '#4c5a72', light: '#d5e1ea', accent: '#6c7fa0', eye: '#e9fbff' } },
  'moon-knight': { sprite: knight, variant: 1, tones: { base: '#9aa6b8', dark: '#525e75', light: '#dfe7f0', accent: '#c8d4ff', eye: '#bfe0ff' } },
  'oath-knight': { sprite: knight, variant: 2, tones: { base: '#7f8798', dark: '#3f4658', light: '#c2cad8', accent: '#b08a52', eye: '#ffd27a' } },
  'lantern-moth': { sprite: moth, variant: 0, tones: { base: '#cfc9b4', dark: '#7d7a70', light: '#f3efdf', accent: '#f2c66a', eye: '#ffe9a8' } },
  'mirror-shade': { sprite: wraith, variant: 1, tones: { base: '#4a5270', dark: '#262a3f', light: '#8793b3', accent: '#cfe0ff', eye: '#ffffff' } },
  'hollow-king': { sprite: king, variant: 0, tones: { base: '#b5ad94', dark: '#5a554c', light: '#e3dcc0', accent: '#7a3f5a', eye: '#7fe0d0' } },
  'cinder-drake': { sprite: drake, variant: 0, tones: { base: '#8a4336', dark: '#452426', light: '#c0613f', accent: '#f3a13e', eye: '#ffe27a' } },
  'pale-warden': { sprite: warden, variant: 0, tones: { base: '#d9d6cc', dark: '#8a8794', light: '#ffffff', accent: '#9d82e8', eye: '#2a2438' } },
}

// Draws the creature standing on the origin; returns its lights and anchors.
export function drawCreature(context: Context, id: BattleRoomId, pose: Pose): Marks {
  const creature = CREATURES[id]
  return creature.sprite(context, creature.tones, pose, creature.variant)
}
