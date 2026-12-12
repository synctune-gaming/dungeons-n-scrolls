import { campfire } from './backdrops'
import type { Theme } from './backdrops'
import { flame, glow, oval, rect, shape, stroke } from './draw'
import type { Context } from './draw'

const CHESTS = [
  { wood: '#63482f', lid: '#927044', trim: '#bda367', lock: '#d9be77' },
  { wood: '#2b2526', lid: '#40363a', trim: '#8a5a3c', lock: '#ff9a4a' },
  { wood: '#b9b5a6', lid: '#dedacb', trim: '#8f97a8', lock: '#bcd3e6' },
] as const

export function chest(context: Context, theme: Theme, floor: number, time: number) {
  const tones = CHESTS[floor - 1] ?? CHESTS[0]
  glow(context, 157, 211, 54, `${theme.light}3a`)
  shape(context, '#1c191f', 103, 229, 121, 169, 199, 169, 217, 229)
  shape(context, tones.lid, 119, 177, 125, 162, 192, 162, 202, 177, 202, 190, 119, 190)
  shape(context, '#ffffff18', 125, 162, 192, 162, 196, 168, 122, 168)
  rect(context, tones.wood, 119, 191, 83, 37)
  for (const y of [203, 216]) stroke(context, '#00000040', 1, 120, y, 201, y)
  for (const x of [126, 183]) {
    rect(context, tones.trim, x, 166, 7, 62)
    for (const y of [176, 195, 218]) rect(context, '#00000050', x + 2, y, 3, 3)
  }
  rect(context, tones.trim, 119, 188, 83, 3)
  rect(context, tones.lock, 155, 185, 12, 17)
  rect(context, '#241f1e', 159, 190, 4, 7)
  for (const [index, x] of [146, 159, 172].entries()) {
    const pulse = 0.5 + Math.sin(time * 2.4 + index * 1.7) * 0.5
    rect(context, theme.light, x, 174, 3, 4)
    rect(context, theme.light, x - 2, 177, 7, 2)
    glow(context, x + 1, 177, 6 + pulse * 5, `${theme.light}55`)
  }
  for (let spark = 0; spark < 4; spark += 1) {
    const life = (time * 0.6 + spark * 0.27) % 1
    rect(context, '#fff2c4', 128 + spark * 21, 160 - life * 22, 1 + (spark % 2), 1 + (spark % 2))
  }
}

export function traveler(context: Context, theme: Theme, floor: number, shop: boolean, time: number) {
  const breath = Math.sin(time * 1.8) * 1
  if (shop) {
    rect(context, '#3a302c', 97, 125, 4, 96)
    rect(context, '#3a302c', 224, 125, 4, 96)
    shape(context, theme.cloth, 86, 125, 113, 83, 211, 83, 239, 125)
    for (let stripe = 0; stripe < 5; stripe += 1) shape(context, '#ffffff22', 99 + stripe * 28, 125, 119 + stripe * 19, 83, 128 + stripe * 19, 83, 112 + stripe * 28, 125)
    shape(context, '#c9b48a', 86, 125, 96, 112, 105, 128, 116, 111, 129, 128, 140, 112, 154, 128, 168, 110, 181, 127, 195, 111, 209, 127, 223, 113, 239, 125)
    stroke(context, '#1f1c22', 1, 117, 125, 117, 140)
    rect(context, theme.flames[2], 114, 140, 6, 8)
    glow(context, 117, 144, 22, `${theme.flames[1]}50`)
  }
  shape(context, '#1c191f', 122, 232, 132, 226, 178, 226, 186, 232)
  shape(context, floor === 2 ? '#6b4a3a' : floor === 3 ? '#5a5f8a' : '#5c5f45', 135, 144 + breath, 128, 182, 122, 229, 180, 230, 185, 185, 173, 145 + breath)
  shape(context, '#00000030', 160, 150 + breath, 173, 145 + breath, 185, 185, 180, 230, 164, 230)
  shape(context, '#3a3b40', 134, 147 + breath, 137, 125 + breath, 148, 112 + breath, 163, 112 + breath, 176, 125 + breath, 178, 151 + breath, 164, 143 + breath, 146, 145 + breath)
  shape(context, '#b39a78', 143, 130 + breath, 166, 128 + breath, 169, 151 + breath, 158, 160 + breath, 148, 153 + breath)
  shape(context, '#2c2c31', 142, 132 + breath, 157, 124 + breath, 174, 129 + breath, 170, 141 + breath, 146, 142 + breath)
  rect(context, '#e2cf99', 150, 143 + breath, 3, 2)
  rect(context, '#e2cf99', 163, 143 + breath, 3, 2)
  if (floor === 2) {
    shape(context, '#3d3233', 140, 162 + breath, 170, 162 + breath, 174, 214, 136, 214)
    stroke(context, '#8a7a5c', 3, 139, 167 + breath, 130, 202, 124, 190)
    rect(context, '#77736e', 116, 182, 14, 9)
  } else if (floor === 3) {
    stroke(context, '#929077', 3, 139, 167 + breath, 133, 196, 146, 204)
    oval(context, '#bcd3e6', 151, 203, 8, 8)
    oval(context, '#eef6ff', 148, 200, 3, 3)
    glow(context, 151, 203, 20, '#bcd3e660')
  } else {
    stroke(context, '#929077', 3, 139, 167 + breath, 130, 202, 148, 216)
    stroke(context, '#6b5a44', 3, 126, 232, 126, 118)
    shape(context, '#6b5a44', 122, 118, 130, 118, 132, 110, 126, 106, 120, 111)
  }
  stroke(context, '#929077', 4, 171, 168 + breath, 184, 186, 195, 180)
  stroke(context, '#1f1c22', 1, 198, 176, 198, 186)
  shape(context, '#2a262c', 193, 186, 203, 186, 202, 200, 194, 200)
  rect(context, theme.flames[2], 196, 189, 4, 7)
  glow(context, 198, 192, 26, `${theme.flames[1]}55`)
  if (shop) {
    shape(context, '#5c4a36', 91, 210, 226, 210, 222, 237, 96, 237)
    rect(context, '#b19364', 91, 210, 135, 4)
    for (const [x, color] of [[108, '#b05a4a'], [124, '#71959a'], [208, '#b05a4a']] as const) {
      shape(context, color, x, 208, x, 197, x + 3, 193, x + 6, 193, x + 9, 197, x + 9, 208)
      rect(context, '#d1bd89', x + 3, 188, 3, 5)
      rect(context, '#ffffff50', x + 1, 198, 2, 5)
    }
    for (const x of [166, 174]) { oval(context, '#c9a85a', x, 207, 4, 2.5); oval(context, '#f0d68f', x, 206, 3, 1.5) }
    shape(context, '#8f97a8', 146, 208, 148, 199, 156, 199, 158, 208)
  }
}

export function shrine(context: Context, theme: Theme, floor: number, camp: boolean, time: number) {
  if (camp) {
    shape(context, '#3a2f28', 96, 226, 140, 218, 142, 226, 98, 235)
    oval(context, '#5c4a38', 97, 230, 3, 5)
    shape(context, theme.cloth, 190, 228, 208, 186, 226, 228)
    shape(context, '#00000040', 208, 186, 226, 228, 212, 228)
    shape(context, '#17161c', 203, 228, 208, 206, 213, 228)
    campfire(context, 160, 224, time, theme.flames)
    stroke(context, '#2a262c', 2, 146, 226, 160, 196, 174, 226)
    shape(context, '#3a3438', 154, 204, 166, 204, 164, 213, 156, 213)
    for (let puff = 0; puff < 3; puff += 1) {
      const life = (time * 0.35 + puff * 0.33) % 1
      oval(context, `rgba(200, 200, 210, ${0.2 * (1 - life)})`, 160 + Math.sin(time + puff) * 3, 198 - life * 30, 3 + life * 4, 2 + life * 3)
    }
    return
  }
  const water = floor === 2 ? '#7a4a3a' : floor === 3 ? '#5f7fa8' : '#688d8d'
  const shine = floor === 2 ? '#ffb85a' : floor === 3 ? '#dfe9f5' : '#abc8bc'
  glow(context, 160, 161, 66, `${shine}3c`)
  shape(context, '#4d4d58', 115, 218, 128, 193, 192, 193, 207, 218, 193, 237, 129, 237)
  shape(context, '#9c9890', 121, 214, 133, 202, 187, 202, 200, 214, 187, 225, 135, 225)
  shape(context, '#c2beb4', 133, 202, 187, 202, 190, 205, 130, 205)
  shape(context, water, 130, 213, 140, 205, 181, 205, 190, 213, 180, 219, 141, 219)
  const ripple = (time * 0.5) % 1
  oval(context, `${shine}${ripple < 0.5 ? '90' : '40'}`, 160, 212, 6 + ripple * 16, 1.5 + ripple * 3)
  stroke(context, shine, 2, 138, 213, 150, 211)
  const hover = Math.sin(time * 1.6) * 3
  if (floor === 2) {
    flame(context, 160, 172 + hover, 20, time, theme.flames)
    glow(context, 160, 160 + hover, 30, `${theme.flames[1]}50`)
  } else {
    shape(context, shine, 157, 140 + hover, 171, 157 + hover, 160, 181 + hover, 150, 159 + hover)
    shape(context, '#ffffff70', 157, 140 + hover, 160, 181 + hover, 150, 159 + hover)
    glow(context, 160, 160 + hover, 26, `${shine}50`)
  }
  for (const [index, [x, y]] of ([[144, 148], [179, 181], [138, 188], [174, 132], [165, 197]] as const).entries()) {
    if (Math.sin(time * 2 + index * 1.9) > -0.3) rect(context, '#eef6e2', x, y + hover * 0.4, 2, 2)
  }
}
