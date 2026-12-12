import type { BattleRoomId } from '../../game/types'
import { drawCreature } from './creatures'
import type { Marks, Pose } from './creatures'
import { glow, noise, oval } from './draw'
import type { Context } from './draw'

const SPRITE_WIDTH = 300
const SPRITE_HEIGHT = 270
const ORIGIN_X = 150
const ORIGIN_Y = 248

export interface SpriteLook {
  scale: number
  flash?: number
  hidden?: boolean
  dissolve?: number
  frozen?: boolean
  outline?: string
  seed?: number
}

let layer: { canvas: HTMLCanvasElement; context: Context } | null = null

function spriteLayer() {
  if (layer) return layer
  const canvas = document.createElement('canvas')
  canvas.width = SPRITE_WIDTH
  canvas.height = SPRITE_HEIGHT
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('The browser could not create the creature artwork layer.')
  layer = { canvas, context }
  return layer
}

function channels(color: string): [number, number, number] {
  const value = Number.parseInt(color.slice(1, 7), 16)
  return [value >> 16, (value >> 8) & 255, value & 255]
}

// Hardens soft polygon edges into pixels, then adds a one-pixel outline and state tints.
function pixelate(context: Context, look: SpriteLook) {
  const image = context.getImageData(0, 0, SPRITE_WIDTH, SPRITE_HEIGHT)
  const data = image.data
  const solid = new Uint8Array(SPRITE_WIDTH * SPRITE_HEIGHT)
  const dissolve = look.dissolve ?? 0
  for (let index = 0; index < solid.length; index += 1) {
    const kept = (data[index * 4 + 3] ?? 0) >= 110
      && (dissolve <= 0 || noise(index % SPRITE_WIDTH >> 1, Math.floor(index / SPRITE_WIDTH) >> 1, look.seed ?? 7) > dissolve)
    solid[index] = kept ? 1 : 0
  }
  const [outlineRed, outlineGreen, outlineBlue] = channels(look.outline ?? '#17161c')
  const flash = look.flash ?? 0
  for (let y = 0; y < SPRITE_HEIGHT; y += 1) {
    for (let x = 0; x < SPRITE_WIDTH; x += 1) {
      const index = y * SPRITE_WIDTH + x
      const offset = index * 4
      if (solid[index]) {
        if (look.hidden) {
          data[offset] = 32; data[offset + 1] = 34; data[offset + 2] = 46; data[offset + 3] = 235
          continue
        }
        for (let channel = 0; channel < 3; channel += 1) {
          let value = data[offset + channel] ?? 0
          if (look.frozen) value = value * 0.55 + [168, 206, 219][channel]! * 0.45
          if (flash > 0) value += (255 - value) * flash
          data[offset + channel] = Math.round(value / 8) * 8
        }
        data[offset + 3] = 255
        continue
      }
      const edge = !look.hidden && ((x > 0 && solid[index - 1]) || (x < SPRITE_WIDTH - 1 && solid[index + 1])
        || (y > 0 && solid[index - SPRITE_WIDTH]) || (y < SPRITE_HEIGHT - 1 && solid[index + SPRITE_WIDTH]))
      data[offset] = outlineRed; data[offset + 1] = outlineGreen; data[offset + 2] = outlineBlue
      data[offset + 3] = edge ? 255 : 0
    }
  }
  context.putImageData(image, 0, 0)
}

// Paints one creature standing at (x, groundY) and returns its anchors in target coordinates.
export function paintCreature(target: Context, id: BattleRoomId, x: number, groundY: number, pose: Pose, look: SpriteLook): Marks {
  const { canvas, context } = spriteLayer()
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, SPRITE_WIDTH, SPRITE_HEIGHT)
  context.translate(ORIGIN_X, ORIGIN_Y)
  context.scale(look.scale, look.scale)
  const marks = drawCreature(context, id, look.frozen ? { ...pose, time: 0 } : pose)
  context.setTransform(1, 0, 0, 1, 0, 0)
  pixelate(context, look)
  const fade = 1 - (look.dissolve ?? 0)
  oval(target, `rgba(8, 8, 12, ${0.42 * fade})`, x, groundY + 1, 36 * look.scale, 6 * look.scale)
  target.drawImage(canvas, Math.round(x - ORIGIN_X), Math.round(groundY - ORIGIN_Y))
  const place = (px: number, py: number): [number, number] => [x + px * look.scale, groundY + py * look.scale]
  const head = place(...marks.head)
  const hands = place(...marks.hands)
  if (look.hidden) {
    target.fillStyle = '#d8bf82'
    target.fillRect(Math.round(head[0] - 6), Math.round(head[1] + 16 * look.scale), 3, 2)
    target.fillRect(Math.round(head[0] + 4), Math.round(head[1] + 16 * look.scale), 3, 2)
  } else if (fade > 0.3) {
    target.save()
    target.globalCompositeOperation = 'lighter'
    target.globalAlpha = 0.5 * fade
    for (const light of marks.glows) {
      const [gx, gy] = place(light.x, light.y)
      glow(target, gx, gy, light.radius * look.scale, look.frozen ? '#a8cedb' : light.color)
    }
    target.restore()
  }
  return { glows: [], head, hands }
}
