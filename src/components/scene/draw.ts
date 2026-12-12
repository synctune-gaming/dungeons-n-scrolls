export const WIDTH = 320
export const HEIGHT = 300
export type Point = [number, number]
export type Context = CanvasRenderingContext2D

export function noise(x: number, y: number, seed: number) {
  let value = Math.imul(x + seed, 374761393) ^ Math.imul(y + 17, 668265263)
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4_294_967_295
}

export function polygon(context: Context, points: Point[], color: string) {
  const first = points[0]
  if (!first) return
  context.fillStyle = color
  context.beginPath()
  context.moveTo(...first)
  for (const point of points.slice(1)) context.lineTo(...point)
  context.closePath()
  context.fill()
}

// A filled polygon from a flat list of coordinates: x1, y1, x2, y2, ...
export function shape(context: Context, color: string, ...coordinates: number[]) {
  context.fillStyle = color
  context.beginPath()
  for (let index = 0; index + 1 < coordinates.length; index += 2) {
    const x = coordinates[index] ?? 0
    const y = coordinates[index + 1] ?? 0
    if (index === 0) context.moveTo(x, y)
    else context.lineTo(x, y)
  }
  context.closePath()
  context.fill()
}

export function rect(context: Context, color: string, x: number, y: number, width: number, height: number) {
  context.fillStyle = color
  context.fillRect(Math.round(x), Math.round(y), width, height)
}

export function oval(context: Context, color: string, x: number, y: number, radiusX: number, radiusY: number) {
  context.fillStyle = color
  context.beginPath()
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2)
  context.fill()
}

export function line(context: Context, points: Point[], color: string, width = 1) {
  const first = points[0]
  if (!first) return
  context.strokeStyle = color
  context.lineWidth = width
  context.beginPath()
  context.moveTo(...first)
  for (const point of points.slice(1)) context.lineTo(...point)
  context.stroke()
}

export function stroke(context: Context, color: string, width: number, ...coordinates: number[]) {
  const points: Point[] = []
  for (let index = 0; index + 1 < coordinates.length; index += 2) points.push([coordinates[index] ?? 0, coordinates[index + 1] ?? 0])
  line(context, points, color, width)
}

export function glow(context: Context, x: number, y: number, radius: number, color: string) {
  const gradient = context.createRadialGradient(x, y, 1, x, y, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

// Draws one half, then its mirror image across the vertical axis.
export function mirror(context: Context, draw: () => void) {
  draw()
  context.save()
  context.scale(-1, 1)
  draw()
  context.restore()
}

export function flame(context: Context, x: number, y: number, size: number, time: number, colors: readonly [string, string, string] = ['#cd753d', '#edb45f', '#f7df9b']) {
  const lick = Math.sin(time * 9 + x) * size * 0.12
  const lean = Math.sin(time * 5 + x * 0.7) * size * 0.1
  shape(context, colors[0], x - size * 0.5, y, x - size * 0.62, y - size * 0.55, x - size * 0.25, y - size * 0.45, x + lean, y - size * 1.35 - lick, x + size * 0.3, y - size * 0.6, x + size * 0.6, y - size * 0.75 + lick, x + size * 0.5, y)
  shape(context, colors[1], x - size * 0.3, y, x - size * 0.34, y - size * 0.4, x + lean * 0.6, y - size * 0.95 - lick * 0.6, x + size * 0.32, y - size * 0.4, x + size * 0.3, y)
  shape(context, colors[2], x - size * 0.13, y, x + lean * 0.3, y - size * 0.5, x + size * 0.15, y)
}

export function torch(context: Context, x: number, y: number, size = 1, time = 0) {
  context.save()
  context.translate(x, y)
  context.scale(size, size)
  glow(context, 0, -9, 39, '#df963c48')
  shape(context, '#28242a', -5, 0, 5, 0, 3, 25, -2, 25)
  rect(context, '#9a7752', -3, 5, 5, 6)
  flame(context, 0, 1, 17, time)
  context.restore()
}
