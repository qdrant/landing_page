// KIT-PENDING: textMask from web/patterns/explorations/engine.ts, which qdrant-brand-kit PR #125 ("404 page: the 404
// in dust with a ship that flies through it", d99043f, not merged yet) exports for ./dust-404.tsx. The kit's main
// keeps it private, so it is copied here word for word with the helpers it uses (edt1d to sdfMask in engine.ts at
// ea9c44b), and only `export` added. Once the kit pin includes #125, delete this folder and import Dust404 from the
// kit again in js/dust-404.js (marketing-kit-update).

import { type Mask } from "qdrant-brand-kit/web/patterns/explorations/engine.ts"

const BIG = 1e20
const at = (a: ArrayLike<number>, i: number) => a[i] ?? 0

function edt1d(f: Float64Array, len: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0
  v[0] = 0
  z[0] = -BIG
  z[1] = BIG
  for (let q = 1; q < len; q += 1) {
    let s = (at(f, q) + q * q - (at(f, at(v, k)) + at(v, k) * at(v, k))) / (2 * q - 2 * at(v, k))
    while (s <= at(z, k)) {
      k -= 1
      s = (at(f, q) + q * q - (at(f, at(v, k)) + at(v, k) * at(v, k))) / (2 * q - 2 * at(v, k))
    }
    k += 1
    v[k] = q
    z[k] = s
    z[k + 1] = BIG
  }
  k = 0
  for (let q = 0; q < len; q += 1) {
    while (at(z, k + 1) < q) k += 1
    const dq = q - at(v, k)
    d[q] = dq * dq + at(f, at(v, k))
  }
}

function edt(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h)
  const f = new Float64Array(n)
  const d = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < h; y += 1) f[y] = at(grid, y * w + x)
    edt1d(f, h, d, v, z)
    for (let y = 0; y < h; y += 1) grid[y * w + x] = at(d, y)
  }
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) f[x] = at(grid, y * w + x)
    edt1d(f, w, d, v, z)
    for (let x = 0; x < w; x += 1) grid[y * w + x] = at(d, x)
  }
}

const masks = new Map<string, Mask>()

export function textMask(text: string, font: string): Mask | null {
  // Drawn again once the web fonts are in, so the letter is Mona Sans and not the fallback.
  const key = `${text}|${font}|${document.fonts?.status ?? ""}`
  const cached = masks.get(key)
  if (cached) return cached
  const N = 640
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = N
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  const s = (text || " ").slice(0, 48)
  const fontAt = (px: number) => `800 ${px}px ${font}`
  ctx.font = fontAt(200)
  let m = ctx.measureText(s)
  const px = Math.min(96000 / Math.max(1, m.width), 352)
  ctx.font = fontAt(px)
  m = ctx.measureText(s)
  const ascent = m.actualBoundingBoxAscent || px * 0.7
  const descent = m.actualBoundingBoxDescent || 0
  ctx.fillStyle = "#fff"
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"
  ctx.fillText(s, N / 2, N / 2 + (ascent - descent) / 2)
  const mask = sdfMask(ctx, N)
  masks.set(key, mask)
  return mask
}

// The signed distance field of what's drawn on an N by N canvas, in units of N / 4.
function sdfMask(ctx: CanvasRenderingContext2D, N: number): Mask {
  const data = ctx.getImageData(0, 0, N, N).data
  const outside = new Float64Array(N * N)
  const inside = new Float64Array(N * N)
  for (let i = 0; i < N * N; i += 1) {
    const ink = at(data, i * 4 + 3) > 127
    outside[i] = ink ? 0 : BIG
    inside[i] = ink ? BIG : 0
  }
  edt(outside, N, N)
  edt(inside, N, N)
  const unit = N / 4
  const sdf = new Float32Array(N * N)
  for (let i = 0; i < N * N; i += 1) sdf[i] = (Math.sqrt(at(outside, i)) - Math.sqrt(at(inside, i))) / unit
  return { n: N, sdf, unit }
}
