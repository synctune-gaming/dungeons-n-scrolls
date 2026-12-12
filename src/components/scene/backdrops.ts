import type { Room } from '../../game/types'
import { flame, glow, line, noise, oval, polygon, rect, shape, stroke, HEIGHT, WIDTH } from './draw'
import type { Context } from './draw'

export interface View { left: number; right: number }
type Flames = readonly [string, string, string]

export interface Theme {
  sky: readonly [string, string, string]
  far: string
  mid: string
  ground: string
  path: string
  pathLight: string
  tree: string
  leaf: string
  wall: string
  wallDark: string
  wallLight: string
  floor: string
  seam: string
  accent: string
  cloth: string
  light: string
  flames: Flames
  mote: string
}

export const THEMES: readonly Theme[] = [
  {
    sky: ['#2b2a38', '#5d5a52', '#434b43'], far: '#3d423f', mid: '#2c3631', ground: '#2f3a30', path: '#6f6652', pathLight: '#8a7b5c',
    tree: '#20262a', leaf: '#44513a', wall: '#57525d', wallDark: '#25232c', wallLight: '#7d7479', floor: '#3a3840', seam: '#211f28',
    accent: '#59693f', cloth: '#6e3b46', light: '#d4a85b', flames: ['#cd753d', '#edb45f', '#f7df9b'], mote: '#cfe08a',
  },
  {
    sky: ['#2c1d24', '#7a3f30', '#4a2f2a'], far: '#3a2529', mid: '#2e2224', ground: '#33282a', path: '#5f4a44', pathLight: '#7d5f52',
    tree: '#1d1719', leaf: '#3d2c2a', wall: '#63504d', wallDark: '#2a2026', wallLight: '#8a6c62', floor: '#3b2f32', seam: '#201a1f',
    accent: '#ff7a2f', cloth: '#7a4a2c', light: '#e8a259', flames: ['#c9542d', '#f08a3c', '#ffd98a'], mote: '#ff9a4a',
  },
  {
    sky: ['#1d2438', '#4a5672', '#3a4458'], far: '#3b4660', mid: '#2d364a', ground: '#343e52', path: '#7d8698', pathLight: '#a8b0c0',
    tree: '#1c2233', leaf: '#56627a', wall: '#6a7284', wallDark: '#262c3d', wallLight: '#9aa3b6', floor: '#3b4254', seam: '#1e2333',
    accent: '#bcd3e6', cloth: '#5a5f8a', light: '#a9cad0', flames: ['#5f8fb8', '#a9d6f0', '#eefaff'], mote: '#e3eef5',
  },
]

export function themeFor(floor: number) {
  const theme = THEMES[floor - 1]
  if (!theme) throw new Error(`No artwork theme exists for floor ${floor}.`)
  return theme
}

export function sceneCamera(height: number) {
  const scale = Math.max(1, height / HEIGHT)
  const x = (WIDTH - WIDTH * scale) / 2
  const view: View = { left: -x / scale, right: (WIDTH - x) / scale }
  return { scale, x, y: (height - HEIGHT * scale) / 2, view, torchXs: [Math.max(43, view.left + 43 / scale), Math.min(275, view.right - 45 / scale)] }
}

export type OverworldScene = 'gate' | 'trail' | 'clearing'
export function overworldScene(room: Room): OverworldScene {
  if (room.kind === 'passage') return /trail/.test(room.id) ? 'trail' : 'gate'
  return 'clearing'
}

export function sconce(context: Context, x: number, y: number, size: number, time: number, flames: Flames) {
  context.save()
  context.translate(x, y)
  context.scale(size, size)
  glow(context, 0, -9, 42, `${flames[1]}40`)
  shape(context, '#1f1c22', -6, 2, 6, 2, 3, 26, -2, 26)
  rect(context, '#8b7250', -4, 0, 8, 4)
  rect(context, '#5c4a38', -3, 8, 6, 3)
  flame(context, 0, 1, 17, time, flames)
  context.restore()
}

function banner(context: Context, x: number, y: number, theme: Theme, floor: number, seed: number) {
  rect(context, '#1c1a20', x - 9, y - 2, 18, 2)
  shape(context, theme.cloth, x - 7, y, x + 7, y, x + 7, y + 34, x + 3, y + 29 + noise(x, 3, seed) * 5, x, y + 38, x - 3, y + 30, x - 7, y + 35)
  shape(context, '#00000030', x + 2, y, x + 7, y, x + 7, y + 34, x + 3, y + 29)
  const mark = floor === 3 ? '#dfe7f0' : '#d9be77'
  if (floor === 1) shape(context, mark, x - 4, y + 16, x - 4, y + 9, x - 2, y + 12, x, y + 8, x + 2, y + 12, x + 4, y + 9, x + 4, y + 16)
  else if (floor === 2) { rect(context, mark, x - 1, y + 9, 2, 11); rect(context, mark, x - 4, y + 8, 8, 4) } else { oval(context, mark, x, y + 13, 4, 4); oval(context, theme.cloth, x + 2, y + 12, 3.2, 3.2) }
}

function prop(context: Context, kind: number, x: number, y: number, theme: Theme, floor: number) {
  if (floor === 1) {
    if (kind === 0) {
      shape(context, '#5c4633', x - 8, y, x - 9, y - 12, x - 6, y - 19, x + 6, y - 19, x + 9, y - 12, x + 8, y)
      for (const band of [-4, -15]) rect(context, '#8a8275', x - 9, y + band, 18, 2)
      stroke(context, '#3c2d22', 1, x - 3, y - 18, x - 3, y - 1)
      stroke(context, '#3c2d22', 1, x + 3, y - 18, x + 3, y - 1)
    } else if (kind === 1) {
      for (const [dx, dy] of [[-7, 0], [2, -1], [-2, -6], [7, -3]] as const) oval(context, '#cfc7ad', x + dx, y - 3 + dy, 4, 3.4)
      for (const [dx, dy] of [[-8, 0], [1, -1], [-3, -6]] as const) { rect(context, '#17161c', x + dx - 1, y - 4 + dy, 1, 1); rect(context, '#17161c', x + dx + 1, y - 4 + dy, 1, 1) }
      stroke(context, '#cfc7ad', 2, x - 12, y - 1, x + 12, y - 2)
    } else {
      for (const [dx, size, color] of [[-6, 6, '#b05a4a'], [3, 8, '#c9a35a'], [9, 5, '#b05a4a']] as const) {
        rect(context, '#d8d2bf', x + dx - 1, y - size, 2, size)
        shape(context, color, x + dx - size * 0.8, y - size, x + dx, y - size * 1.7, x + dx + size * 0.8, y - size)
        glow(context, x + dx, y - size, 9, `${theme.mote}30`)
      }
    }
  } else if (floor === 2) {
    if (kind === 0) {
      shape(context, '#3a3438', x - 9, y, x - 6, y - 7, x + 6, y - 7, x + 9, y)
      shape(context, '#5a5257', x - 12, y - 7, x + 14, y - 7, x + 10, y - 13, x - 8, y - 13)
      shape(context, '#7d7479', x - 8, y - 13, x + 10, y - 13, x + 9, y - 15, x - 7, y - 15)
    } else if (kind === 1) {
      shape(context, '#3d3233', x - 10, y - 2, x - 12, y - 13, x + 12, y - 13, x + 10, y - 2)
      for (const dx of [-7, -1, 5]) oval(context, '#211c20', x + dx, y - 14, 4, 3)
      for (const dx of [-5, 4]) { rect(context, theme.accent, x + dx, y - 16, 2, 2); glow(context, x + dx, y - 15, 8, `${theme.accent}50`) }
      for (const dx of [-7, 7]) oval(context, '#17161c', x + dx, y - 1, 3, 3)
    } else {
      for (const [dx, dy] of [[-8, 0], [0, 0], [8, 0], [-4, -5], [4, -5], [0, -10]] as const) {
        shape(context, '#a08a5a', x + dx - 4, y + dy, x + dx - 3, y + dy - 4, x + dx + 3, y + dy - 4, x + dx + 4, y + dy)
        rect(context, '#d9c489', x + dx - 3, y + dy - 4, 6, 1)
      }
    }
  } else if (kind === 0) {
    rect(context, '#8f97a8', x - 1, y - 24, 2, 24)
    shape(context, '#8f97a8', x - 6, y, x + 6, y, x + 3, y - 3, x - 3, y - 3)
    stroke(context, '#8f97a8', 2, x - 8, y - 18, x - 8, y - 22, x + 8, y - 22, x + 8, y - 18)
    for (const dx of [-8, 0, 8]) { rect(context, '#f3efdf', x + dx - 1, y - 27 + Math.abs(dx) * 0.4, 2, 5); flame(context, x + dx, y - 27 + Math.abs(dx) * 0.4, 5, dx, theme.flames); glow(context, x + dx, y - 30, 10, `${theme.flames[1]}40`) }
  } else if (kind === 1) {
    shape(context, '#7c8496', x - 8, y, x + 8, y, x + 6, y - 5, x - 6, y - 5)
    shape(context, '#9aa3b6', x - 5, y - 5, x + 5, y - 5, x + 6, y - 20, x + 2, y - 24, x - 5, y - 21)
    shape(context, '#c9d1de', x - 4, y - 20, x + 2, y - 23, x + 1, y - 17, x - 4, y - 16)
    stroke(context, '#4a5266', 1, x - 2, y - 21, x + 1, y - 12, x - 2, y - 6)
  } else {
    shape(context, '#8f97a8', x - 6, y, x - 8, y - 9, x - 4, y - 15, x + 4, y - 15, x + 8, y - 9, x + 6, y)
    rect(context, '#c9d1de', x - 5, y - 17, 10, 2)
    stroke(context, theme.cloth, 2, x - 7, y - 8, x + 7, y - 8)
  }
}

function archway(context: Context, theme: Theme, floor: number, seed: number, boss: boolean) {
  const inner = context.createLinearGradient(0, 84, 0, 209)
  inner.addColorStop(0, '#0b0c11')
  inner.addColorStop(1, floor === 2 ? '#2a1612' : floor === 3 ? '#161c2b' : '#12161a')
  context.fillStyle = inner
  context.fillRect(122, 84, 78, 125)
  glow(context, 160, 190, 46, floor === 2 ? '#ff7a2f38' : floor === 3 ? '#a9cad030' : '#6a7f6a30')
  shape(context, '#0e0f14', 136, 209, 138, 150, 148, 136, 172, 136, 182, 150, 184, 209)
  for (let step = 0; step < 4; step += 1) rect(context, step % 2 ? '#1c1d24' : '#24252d', 140 + step * 3, 203 - step * 4, 40 - step * 6, 4)
  if (floor === 2) { rect(context, '#ff9a4a', 152, 168, 16, 2); glow(context, 160, 170, 22, '#ff7a2f55') }
  if (floor === 3) for (const [x, y] of [[150, 150], [168, 158], [158, 142], [174, 146]] as const) rect(context, '#dfe9f5', x, y, 1, 1)
  shape(context, theme.wall, 113, 209, 113, 107, 127, 82, 147, 72, 174, 72, 197, 85, 208, 108, 208, 209, 200, 209, 200, 110, 189, 94, 171, 84, 149, 84, 132, 96, 122, 111, 122, 209)
  shape(context, theme.wallLight, 113, 107, 127, 82, 147, 72, 174, 72, 197, 85, 208, 108, 205, 108, 195, 88, 173, 75, 148, 75, 129, 85, 116, 108)
  for (const [x, y] of [[118, 127], [118, 156], [118, 185], [203, 127], [203, 156], [203, 185]] as const) rect(context, theme.seam, x - 5, y, 11, 2)
  for (const [x1, y1, x2, y2] of [[128, 82, 133, 95], [147, 72, 149, 84], [174, 72, 172, 84], [196, 85, 189, 95]] as const) line(context, [[x1, y1], [x2, y2]], theme.seam, 2)
  shape(context, theme.wallLight, 153, 70, 168, 70, 166, 86, 155, 86)
  if (floor === 1) { shape(context, '#d9be77', 156, 82, 156, 75, 158, 78, 160.5, 74, 163, 78, 165, 75, 165, 82) } else if (floor === 2) { shape(context, theme.accent, 160.5, 73, 164, 80, 160.5, 84, 157, 80); glow(context, 160, 78, 12, `${theme.accent}50`) } else { oval(context, '#eef3fa', 160.5, 78, 4, 4); oval(context, theme.wallLight, 162.5, 77, 3.2, 3.2) }
  if (boss) {
    shape(context, theme.cloth, 147, 209, 174, 209, 196, HEIGHT, 125, HEIGHT)
    shape(context, '#00000028', 147, 209, 152, 209, 137, HEIGHT, 125, HEIGHT)
    shape(context, '#00000028', 174, 209, 169, 209, 184, HEIGHT, 196, HEIGHT)
  }
  if (floor === 1) {
    for (const [x, length] of [[126, 26], [139, 14], [185, 20], [197, 32]] as const) {
      const sway = noise(x, 9, seed) * 4 - 2
      stroke(context, theme.accent, 2, x, 84 + Math.abs(160 - x) * 0.3, x + sway, 84 + length)
      for (let leaf = 6; leaf < length; leaf += 6) rect(context, '#7b8c55', x + sway * (leaf / length) - 2, 84 + leaf, 3, 2)
    }
  }
}

export function dungeon(context: Context, floor: number, seed: number, view: View, room: Room) {
  const theme = themeFor(floor)
  const boss = room.kind === 'boss'
  rect(context, '#0f1016', 0, 0, WIDTH, HEIGHT)
  polygon(context, [[0, 0], [320, 0], [210, 108], [110, 108]], theme.wallDark)
  polygon(context, [[0, 0], [112, 103], [114, 211], [0, 300]], theme.wall)
  polygon(context, [[320, 0], [208, 103], [206, 211], [320, 300]], theme.wall)
  polygon(context, [[0, 300], [114, 208], [206, 208], [320, 300]], theme.floor)

  for (const side of [-1, 1]) {
    context.save()
    if (side === 1) { context.translate(320, 0); context.scale(-1, 1) }
    for (let row = 0; row < 10; row += 1) {
      const outer = -12 + row * 36
      const inner = 106 + (outer - 106) * 0.36
      line(context, [[0, outer], [112, inner]], theme.seam, 2)
      line(context, [[0, outer + 3], [112, inner + 1]], `${theme.wallLight}70`)
      for (let block = 0; block < 3; block += 1) {
        const x = 12 + block * 39 + (row % 2) * 14
        const start = outer + (inner - outer) * (x / 112)
        const end = outer + 36 + (inner - outer - 23) * (x / 112)
        line(context, [[x, start], [x, end]], theme.seam, 2)
      }
    }
    for (let index = 0; index < 260; index += 1) {
      const x = Math.floor(noise(index, 1, seed + side) * 109)
      const y = Math.floor(noise(index, 2, seed + side) * 300)
      if (y < x * 0.93 || y > 300 - x * 0.8) continue
      context.fillStyle = noise(index, 3, seed) > 0.5 ? `${theme.wallLight}30` : '#14161d50'
      context.fillRect(x, y, 1 + index % 4, 1 + index % 2)
    }
    line(context, [[38, 29], [44, 48], [39, 60], [48, 76], [43, 96]], theme.seam, 2)
    line(context, [[94, 192], [85, 199], [86, 214], [74, 221]], theme.seam, 2)
    if (floor === 1) {
      for (let patch = 0; patch < 7; patch += 1) {
        const x = 20 + patch * 14 + noise(patch, 4, seed + side) * 8
        const y = 300 - x * 0.8 - 2
        shape(context, theme.accent, x - 9, y + 2, x - 5, y - 6 - noise(patch, 5, seed) * 9, x + 3, y - 9, x + 9, y - 2, x + 10, y + 3)
      }
      shape(context, '#d8d2bf40', 104, 104, 112, 103, 112, 118, 106, 110)
      stroke(context, '#d8d2bf60', 1, 100, 100, 112, 112)
      stroke(context, '#d8d2bf60', 1, 106, 98, 112, 106)
    } else if (floor === 2) {
      line(context, [[0, 298], [113, 209]], theme.accent, 3)
      line(context, [[0, 296], [113, 208]], '#ffd98a', 1)
      for (let pool = 0; pool < 4; pool += 1) glow(context, 14 + pool * 28, 289 - pool * 22, 26, `${theme.accent}38`)
      line(context, [[58, 120], [64, 134], [60, 148], [68, 160]], theme.accent, 2)
      glow(context, 63, 140, 16, `${theme.accent}30`)
      line(context, [[0, 22], [112, 100]], '#1c1a20', 5)
      line(context, [[0, 20], [112, 99]], '#4d4347', 1)
      for (const x of [26, 62, 96]) rect(context, '#6b5a4a', x, 18 + x * 0.71, 3, 9)
    } else {
      shape(context, theme.wallLight, 92, 226, 92, 92, 104, 96, 104, 216)
      shape(context, '#c9d1de', 92, 92, 95, 92, 95, 224, 92, 226)
      shape(context, theme.wallLight, 88, 92, 108, 98, 108, 90, 88, 84)
      shape(context, theme.wallLight, 88, 228, 108, 216, 108, 222, 88, 236)
      for (const y of [120, 150, 180]) rect(context, theme.seam, 96, y, 7, 1)
    }
    context.restore()
  }

  for (let depth = 0; depth < 6; depth += 1) {
    const y = 214 + depth * depth * 3
    const spread = 30 + (y - 208) * 1.3
    line(context, [[160 - spread, y], [160 + spread, y]], theme.seam, 2)
  }
  for (const x of [-80, 40, 160, 280, 400]) line(context, [[160, 205], [x, 300]], theme.seam)
  for (let row = 0; row < 5; row += 1) line(context, [[row * 30, row * 15], [320 - row * 30, row * 15]], '#131419', 2)
  for (let beam = 0; beam < 3; beam += 1) {
    const y = 26 + beam * 28
    const inset = y * 1.03
    shape(context, '#2b2228', inset, y, 320 - inset, y, 320 - inset - 3, y + 6, inset + 3, y + 6)
    line(context, [[inset, y], [320 - inset, y]], '#4a3d3c')
  }

  archway(context, theme, floor, seed, boss)
  banner(context, 100, 112, theme, floor, seed)
  banner(context, 221, 112, theme, floor, seed + 5)

  if (floor === 1) {
    oval(context, '#1d2630', 138, 238, 22, 5)
    oval(context, '#3f5560', 134, 237, 12, 2)
    for (const x of [142, 178]) { stroke(context, '#2a2730', 1, x, 0, x, 40 + noise(x, 2, seed) * 18); rect(context, '#3a3640', x - 2, 40 + noise(x, 2, seed) * 18, 4, 5) }
  } else if (floor === 2) {
    shape(context, '#17141a', 140, 236, 180, 236, 186, 250, 134, 250)
    for (let bar = 0; bar < 5; bar += 1) line(context, [[143 + bar * 8.5, 237], [139 + bar * 10.5, 249]], '#4d4347', 2)
    glow(context, 160, 243, 30, `${theme.accent}45`)
    for (const x of [136, 184]) { stroke(context, '#2a2228', 1, x, 0, x, 52); stroke(context, '#6b5a4a', 2, x, 52, x + 3, 57, x, 61) }
  } else {
    polygon(context, [[150, 0], [176, 0], [214, 300], [120, 300]], '#cfe2f512')
    polygon(context, [[157, 0], [168, 0], [190, 300], [140, 300]], '#cfe2f514')
    for (let star = 0; star < 9; star += 1) {
      const x = 118 + noise(star, 1, seed) * 86
      const y = 76 + noise(star, 2, seed) * 20
      if (x > 124 && x < 198 && y > 86) continue
      rect(context, '#eef3fa', x, y, 1, 1)
    }
    for (let puff = 0; puff < 5; puff += 1) glow(context, 40 + puff * 60, 236 + noise(puff, 3, seed) * 20, 44, '#a9cad016')
  }

  const left = Math.min(98, Math.max(22, view.left + 14))
  const right = Math.max(222, Math.min(298, view.right - 14))
  prop(context, Math.floor(noise(1, 7, seed) * 3), left, 222 + (98 - left) * 0.5, theme, floor)
  prop(context, Math.floor(noise(2, 8, seed) * 3), right, 222 + (right - 222) * 0.5, theme, floor)
  if (boss) {
    for (const x of [left + 14, right - 14]) {
      shape(context, '#1c1a20', x - 5, 234, x + 5, 234, x + 3, 222, x - 3, 222)
      shape(context, '#3a3438', x - 8, 222, x + 8, 222, x + 6, 216, x - 6, 216)
    }
  }
  glow(context, 160, 225, 84, `${theme.light}26`)
}

function tree(context: Context, x: number, y: number, scale: number, trunk: string, theme: Theme, floor: number, seed: number) {
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)
  shape(context, trunk, -9, 0, -6, -61, -12, -101, -4, -137, 2, -117, 5, -74, 12, 0)
  stroke(context, trunk, 5, 0, -72, -21, -97, -28, -130)
  stroke(context, trunk, 4, 1, -100, 23, -123, 34, -155)
  stroke(context, trunk, 3, -16, -92, -41, -106, -51, -101)
  if (floor === 3) {
    for (const mark of [-30, -58, -88]) rect(context, '#10131c', -5 + noise(mark, 1, seed) * 6, mark, 5, 2)
    for (let tuft = 0; tuft < 8; tuft += 1) oval(context, '#c9d6e440', -40 + noise(tuft, x, 3) * 80, -150 + noise(tuft, y, 5) * 44, 12, 5)
  } else if (floor === 1) {
    shape(context, theme.leaf, -62, -101, -49, -125, -31, -133, -8, -162, 14, -161, 35, -145, 58, -123, 45, -109, 14, -122, -17, -114, -40, -100)
    shape(context, '#56633f', -50, -122, -31, -133, -8, -160, 12, -158, -6, -140, -30, -126)
    for (let leaf = 0; leaf < 14; leaf += 1) {
      rect(context, leaf % 2 ? '#76694a' : '#8b7751', -42 + noise(leaf, x, 8) * 80, -150 + noise(leaf, y, 16) * 40, 3, 2)
    }
  } else {
    for (let ember = 0; ember < 4; ember += 1) rect(context, '#ff9a4a', -30 + noise(ember, x, 2) * 60, -150 + noise(ember, y, 4) * 60, 2, 2)
  }
  context.restore()
}

function landmark(context: Context, floor: number, theme: Theme) {
  if (floor === 1) {
    shape(context, '#2a2f33', 132, 150, 132, 112, 138, 112, 138, 104, 144, 104, 144, 96, 150, 90, 156, 96, 156, 118, 166, 118, 166, 100, 172, 94, 178, 100, 178, 124, 188, 124, 188, 150)
    for (const [x, y] of [[148, 104], [170, 108], [160, 130]] as const) { rect(context, '#d4a85b', x, y, 2, 3); glow(context, x + 1, y + 1, 6, '#d4a85b40') }
  } else if (floor === 2) {
    shape(context, '#2a1d21', 96, 152, 132, 92, 146, 96, 152, 88, 168, 88, 174, 96, 190, 92, 226, 152)
    shape(context, theme.accent, 150, 90, 170, 90, 166, 96, 154, 96)
    glow(context, 160, 86, 34, `${theme.accent}60`)
    stroke(context, theme.accent, 2, 158, 96, 154, 112, 160, 124, 156, 140)
    for (let puff = 0; puff < 5; puff += 1) oval(context, '#4a383a70', 160 + puff * 9, 74 - puff * 11, 12 + puff * 4, 7 + puff * 2)
  } else {
    shape(context, '#46516a', 120, 152, 120, 110, 130, 110, 130, 96, 140, 96, 140, 78, 150, 70, 160, 54, 170, 70, 180, 78, 180, 96, 190, 96, 190, 110, 200, 110, 200, 152)
    shape(context, '#5f6b86', 150, 70, 160, 54, 160, 152, 150, 152)
    rect(context, '#eef3fa', 158, 100, 4, 10)
    glow(context, 160, 104, 16, '#dfe9f550')
  }
}

function lantern(context: Context, x: number, y: number, theme: Theme) {
  rect(context, '#1f1c22', x - 1, y - 40, 3, 40)
  stroke(context, '#1f1c22', 2, x, y - 40, x + 9, y - 42, x + 9, y - 36)
  shape(context, '#2a262c', x + 5, y - 36, x + 13, y - 36, x + 12, y - 26, x + 6, y - 26)
  rect(context, theme.flames[2], x + 7, y - 34, 4, 6)
  glow(context, x + 9, y - 31, 26, `${theme.flames[1]}55`)
}

export function overworld(context: Context, floor: number, seed: number, view: View, room: Room) {
  const theme = themeFor(floor)
  const scene = overworldScene(room)
  const sky = context.createLinearGradient(0, 0, 0, 200)
  sky.addColorStop(0, theme.sky[0])
  sky.addColorStop(0.72, theme.sky[1])
  sky.addColorStop(1, theme.sky[2])
  context.fillStyle = sky
  context.fillRect(0, 0, WIDTH, HEIGHT)
  for (let star = 0; star < (floor === 3 ? 70 : floor === 1 ? 28 : 8); star += 1) {
    rect(context, noise(star, 3, seed) > 0.8 ? '#ffffff' : '#c9d1de90', noise(star, 1, seed) * WIDTH, noise(star, 2, seed) * 120, 1, 1)
  }
  const moonX = scene === 'gate' ? 216 : 190
  if (floor === 2) {
    glow(context, 160, 150, 150, '#ff7a2f30')
  } else {
    oval(context, floor === 3 ? '#e6edf2' : '#d6c79b', moonX, 48, floor === 3 ? 20 : 15, floor === 3 ? 20 : 15)
    for (const [dx, dy, size] of [[-5, -4, 4], [6, 3, 3], [-2, 7, 2]] as const) oval(context, floor === 3 ? '#c4cfda' : '#b9aa80', moonX + dx, 48 + dy, size, size)
    glow(context, moonX, 48, 52, floor === 3 ? '#dfe9f52a' : '#dfd6b320')
  }
  for (let band = 0; band < 3; band += 1) {
    const y = 60 + band * 22 + noise(band, 6, seed) * 10
    const x = noise(band, 7, seed) * 240
    shape(context, `${theme.sky[1]}55`, x, y, x + 30, y - 5, x + 78, y - 3, x + 104, y + 2, x + 60, y + 5, x + 18, y + 4)
  }
  shape(context, theme.far, 0, 157, 43, 83, 66, 111, 104, 65, 141, 129, 190, 104, 223, 79, 275, 124, 320, 83, 320, 220, 0, 220)
  if (floor === 3) for (const [x, y] of [[104, 65], [223, 79], [43, 83]] as const) shape(context, '#dfe7f0', x, y, x - 10, y + 16, x - 3, y + 12, x + 2, y + 18, x + 9, y + 13)
  if (scene !== 'gate') landmark(context, floor, theme)
  shape(context, theme.mid, 0, 196, 75, 137, 136, 157, 180, 140, 236, 150, 320, 118, 320, 300, 0, 300)
  shape(context, theme.ground, 0, 208, 80, 178, 160, 184, 240, 178, 320, 204, 320, 300, 0, 300)
  if (scene === 'clearing') {
    shape(context, theme.path, 96, 222, 224, 222, 262, 300, 58, 300)
    shape(context, theme.pathLight, 120, 226, 200, 226, 224, 300, 96, 300)
  } else {
    const bend = scene === 'trail' ? 18 : 0
    shape(context, theme.path, 150 + bend, 172, 170 + bend, 172, 196, 222, 272, 300, 51, 300, 124, 222)
    shape(context, theme.pathLight, 154 + bend, 174, 166 + bend, 174, 180, 222, 221, 300, 96, 300, 140, 222)
  }
  for (let index = 0; index < 150; index += 1) {
    context.fillStyle = index % 3 ? `${theme.pathLight}40` : `${theme.tree}90`
    context.fillRect(noise(index, 1, seed) * WIDTH, 193 + noise(index, 3, seed) * 107, 3 + index % 5, 2)
  }
  for (let tuft = 0; tuft < 26; tuft += 1) {
    const x = noise(tuft, 11, seed) * WIDTH
    const y = 200 + noise(tuft, 12, seed) * 90
    if (Math.abs(x - 160) < 30 + (y - 180) * 0.5) continue
    shape(context, floor === 2 ? '#4a383a' : floor === 3 ? '#8f9cb0' : '#5c6e45', x - 3, y, x - 2, y - 6, x, y - 2, x + 1, y - 8, x + 3, y - 1, x + 4, y - 5, x + 5, y)
  }
  for (let depth = 0; depth < 5; depth += 1) {
    tree(context, 27 + depth * 13, 216 - depth * 10, 0.62 - depth * 0.07, theme.mid, theme, floor, seed)
    tree(context, 295 - depth * 12, 219 - depth * 10, 0.65 - depth * 0.07, theme.mid, theme, floor, seed + 3)
  }
  tree(context, Math.max(12, view.left - 6), 294, 1.9, theme.tree, theme, floor, seed)
  tree(context, Math.min(313, view.right + 4), 298, 1.85, theme.tree, theme, floor, seed + 9)

  if (scene === 'gate') {
    rect(context, theme.wall, 104, 94, 26, 113)
    rect(context, theme.wall, 191, 94, 26, 113)
    shape(context, theme.wall, 103, 95, 111, 60, 134, 43, 186, 43, 209, 60, 217, 95, 191, 95, 183, 74, 170, 66, 149, 66, 134, 78, 130, 95)
    shape(context, theme.wallLight, 111, 60, 134, 43, 186, 43, 209, 60, 205, 62, 184, 47, 136, 47, 115, 62)
    rect(context, '#16191d', 133, 94, 56, 107)
    shape(context, '#16191d', 133, 96, 141, 79, 152, 71, 169, 71, 181, 80, 189, 96)
    glow(context, 160, 162, 38, floor === 2 ? '#ff7a2f48' : floor === 3 ? '#a9cad040' : '#d2a75e38')
    for (let bar = 0; bar < 5; bar += 1) rect(context, '#2a2c33', 138 + bar * 11, 74, 2, 22)
    for (let tooth = 0; tooth < 5; tooth += 1) shape(context, '#2a2c33', 136 + tooth * 11, 96, 142 + tooth * 11, 96, 139 + tooth * 11, 102)
    for (let row = 0; row < 7; row += 1) {
      line(context, [[104, 102 + row * 16], [130, 102 + row * 16]], theme.seam, 2)
      line(context, [[191, 102 + row * 16], [217, 102 + row * 16]], theme.seam, 2)
      rect(context, theme.seam, row % 2 ? 112 : 120, 102 + row * 16, 2, 16)
      rect(context, theme.seam, row % 2 ? 199 : 207, 102 + row * 16, 2, 16)
    }
    for (let step = 0; step < 4; step += 1) rect(context, step % 2 ? '#59575b' : '#79756c', 129 - step * 4, 198 + step * 6, 63 + step * 8, 6)
    shape(context, theme.wallLight, 152, 40, 169, 40, 167, 56, 154, 56)
    if (floor === 1) {
      line(context, [[118, 63], [125, 74], [116, 97], [122, 112], [113, 132], [116, 165]], theme.accent, 4)
      line(context, [[207, 72], [199, 94], [205, 126], [194, 147]], theme.accent, 4)
      for (const [x, y] of [[122, 78], [116, 104], [120, 140], [203, 96], [200, 130]] as const) rect(context, '#7b8c55', x, y, 4, 3)
    } else if (floor === 2) {
      for (const [x, y] of [[110, 120], [124, 160], [196, 110], [212, 150]] as const) { stroke(context, theme.accent, 2, x, y, x + 3, y + 10, x - 2, y + 18); glow(context, x, y + 9, 12, `${theme.accent}40`) }
    } else {
      for (const x of [104, 191]) { shape(context, '#eef3fa', x, 94, x + 26, 94, x + 22, 100, x + 4, 100); rect(context, '#eef3fa60', x + 2, 100, 3, 100) }
    }
  } else if (scene === 'trail') {
    lantern(context, 120, 226, theme)
    context.save()
    context.translate(320, 0)
    context.scale(-1, 1)
    lantern(context, 112, 234, theme)
    context.restore()
    rect(context, '#3a2f28', 222, 190, 3, 30)
    shape(context, '#6b5a44', 208, 192, 236, 192, 241, 197, 236, 202, 208, 202)
    for (const x of [214, 220, 226]) rect(context, '#3a2f28', x, 196, 4, 2)
  } else {
    for (const [x, height] of [[104, 30], [214, 38]] as const) {
      shape(context, theme.wall, x - 7, 214, x - 5, 214 - height, x + 2, 211 - height, x + 7, 214 - height * 0.85, x + 8, 214)
      shape(context, theme.wallLight, x - 5, 214 - height, x + 2, 211 - height, x, 214, x - 4, 214)
      stroke(context, theme.seam, 1, x - 2, 214 - height * 0.7, x + 3, 214 - height * 0.5)
    }
    shape(context, '#3a2f28', 226, 232, 262, 226, 264, 234, 228, 241)
    oval(context, '#5c4a38', 227, 236, 3, 4.5)
  }
  glow(context, 160, 232, 90, `${theme.light}18`)
}

export function campfire(context: Context, x: number, y: number, time: number, flames: Flames) {
  glow(context, x, y - 10, 70, `${flames[1]}40`)
  for (let stone = 0; stone < 7; stone += 1) {
    const angle = stone / 7 * Math.PI * 2
    oval(context, stone % 2 ? '#5a5560' : '#6d6772', x + Math.cos(angle) * 17, y + Math.sin(angle) * 5, 5, 3.5)
  }
  stroke(context, '#3a2a20', 4, x - 13, y - 1, x + 11, y - 8)
  stroke(context, '#4a3626', 4, x + 13, y - 1, x - 11, y - 8)
  flame(context, x, y - 3, 22, time, flames)
  flame(context, x - 7, y - 2, 11, time + 2, flames)
  flame(context, x + 8, y - 2, 12, time + 4, flames)
}
