// KIT-PENDING: a copy of web/visuals/vector-planet.tsx from qdrant-brand-kit PR #129 ("Home planet: the dust ring takes
// the spider", cdccfc7), with PR #130's eager start ("Home planet: starts at once, not after the page's load",
// f545046); neither is merged yet. Only the two kit imports differ: they point at the pinned kit, and DustPainter
// comes from ./dust-painter.js, which adds the two methods #129 adds to dust.ts. Once the kit pin includes both,
// delete this file and dust-painter.js and import VectorPlanet from the kit again in js/diagrams.js
// (marketing-kit-update).

"use client"

import { SceneCanvas, alpha, rgb, type CanvasScene, type Palette, type Pointer } from "qdrant-brand-kit/web/visuals/scene.tsx"
import { DustPainter } from "./dust-painter.js"
import { rng } from "@qdrant/diagrams/rand"
import { TAU, isDark, prefersStill } from "@qdrant/diagrams/lib"

// The vector planet (home page hero, design lead, 2026-11-30): the hero lab's Vector galaxy (EX-01) rebuilt on the
// website's own canvas runner (visuals/scene.tsx) instead of three.js, so it adds nothing to the page's weight.
// A planet of points spread evenly over a sphere, lit from the upper left, smaller and darker toward the night side,
// in a ring of particles with a gap, tilted toward the viewer and rolled across the view, inner ones orbiting faster; the planet hides the ring behind it, and the
// ring's shadow crosses the planet. The planet turns slowly and leans toward the pointer.
// Under the pointer, the planet's 5 nearest hexagons grow a little and brighten, and settle back when it moves on or
// leaves (design lead, 2026-12-15). The page's cursor frame marks the pointer. Until that day a query searched around
// the pointer: lines out to the nearest points with rings around them (and their tag, the nearest one's id, score and
// vector, until earlier that day).
// The ring takes the dust patterns' spider (patterns/explorations/dust.ts; design lead, 2026-12-16; no hover effect on
// the ring 2026-12-15): its brighter lit particles are vectors the pointer can pick, the picked one held at the pointer
// with three legs out to particles around it, and the cursor frame shows its vector.
// With no hover (a touch screen) or at a phone's width, nothing answers the pointer: the planet and its ring alone.

const NS = 1000 // points on the sphere
const NR = 3400 // particles in the ring
const RING_IN = 1.45
const RING_OUT = 2.3
const GAP_IN = 1.82
const GAP_OUT = 1.9
// The ring's opening (how far we look down on it) and its roll across the view, lower left to upper right, like Saturn
// in a photograph (design lead, 2026-11-30).
const TILT = 0.42
const ROLL = 0.3
const ROLL_C = Math.cos(ROLL)
const ROLL_S = Math.sin(ROLL)
// The hexagons that grow under the pointer: its nearest few, within this reach (in radii).
const K = 5
const REACH = 0.9
const LIGHT = (() => {
  const l = [-0.5, 0.62, 0.6]
  const n = Math.hypot(...l)
  return l.map((v) => v / n) as [number, number, number]
})()
// The planet's lit points, in this many steps of light, each drawn as one path.
const STEPS = 10
// The planet leans toward the pointer only inside this ellipse around it (in radii).
const NEAR_X = 2.6
const NEAR_Y = 1.5

type V3 = [number, number, number]

// A turn's sines and cosines, worked out once a frame for all its points (2026-12-15: four for every point before).
type Turn = { cy: number; sy: number; ct: number; st: number }
const turn = (yaw: number, tilt: number): Turn => ({ cy: Math.cos(yaw), sy: Math.sin(yaw), ct: Math.cos(tilt), st: Math.sin(tilt) })

// Turns a point into `out`, so the frame's thousands of points need no new arrays.
function orientBy(o: Turn, x: number, y: number, z: number, out: V3): V3 {
  const x1 = x * o.cy + z * o.sy
  const z1 = -x * o.sy + z * o.cy
  const y2 = y * o.ct - z1 * o.st
  // Then the whole system rolls across the view; the light stays where it is.
  out[0] = x1 * ROLL_C - y2 * ROLL_S
  out[1] = x1 * ROLL_S + y2 * ROLL_C
  out[2] = y * o.st + z1 * o.ct
  return out
}

function orient(x: number, y: number, z: number, yaw: number, tilt: number): V3 {
  return orientBy(turn(yaw, tilt), x, y, z, [0, 0, 0])
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + ((b[i] ?? 0) - v) * t)
const css = ([r = 0, g = 0, b = 0]: number[], a = 1) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${a})`

type State = {
  p: Palette
  dark: boolean
  w: number
  h: number
  cx: number
  cy: number
  R: number
  dot: number
  dirs: Float32Array
  ring: Float32Array
  // The sphere's points on screen this frame, which face the viewer, and how far each has grown under the pointer.
  xs: Float32Array
  ys: Float32Array
  ok: Uint8Array
  hi: Float32Array
  // The light steps' colors, and the ring's two colors.
  steps: string[]
  ringMain: number[]
  ringHot: number[]
  look: { yaw: number; tilt: number }
  last: number
  // Reduced motion: one finished frame.
  still: boolean
  // No hover, or a phone's width: nothing answers the pointer (2026-12-01).
  noHover: boolean
  // The spider on the ring's particles (patterns/explorations/dust.ts; design lead, 2026-12-16).
  dust: DustPainter
}

function setup({ width: w, height: h }: { width: number; height: number }, p: Palette): State {
  const dark = isDark({ ...p, bg: p.bg === "transparent" ? p.surface : p.bg })
  // The ring always fits the width, with room on the right (for the tag until 2026-12-15).
  // As large as the canvas allows: the rolled ring's width fits it, with that room kept.
  const a = RING_OUT
  const b = RING_OUT * Math.sin(TILT)
  const across = Math.sqrt(a * a * ROLL_C * ROLL_C + b * b * ROLL_S * ROLL_S)
  const R = Math.max(40, Math.min(h * 0.36, (w * 0.94) / (2 * across)))
  const dirs = new Float32Array(NS * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < NS; i++) {
    const y = 1 - (2 * (i + 0.5)) / NS
    const r = Math.sqrt(1 - y * y)
    dirs.set([Math.cos(i * golden) * r, y, Math.sin(i * golden) * r], i * 3)
  }
  const rand = rng(3)
  const ring = new Float32Array(NR * 4)
  for (let i = 0; i < NR; i++) {
    let r: number
    do r = RING_IN + rand() * (RING_OUT - RING_IN)
    while ((r > GAP_IN && r < GAP_OUT) || rand() > 0.55 + 0.45 * Math.sin(r * 23) ** 2) // bands and the gap
    ring.set([r, rand() * TAU, (rand() - 0.5) * 0.03, Math.pow(rand(), 2.5)], i * 4)
  }
  const deep = rgb(p.violet)
  const main = rgb(p.glow)
  const hot = rgb(p.bright)
  const steps = Array.from({ length: STEPS }, (_, s) => {
    const lit = (s + 0.5) / STEPS
    const c = mix(mix(deep, main, smooth(0.04, 0.45, lit)), hot, smooth(0.5, 1, lit) * 0.8)
    return css(c, 0.12 + 0.88 * lit)
  })
  const N = NS
  return {
    p,
    dark,
    w,
    h,
    cx: w * 0.5,
    cy: h * 0.5,
    R,
    dot: R * Math.sqrt((4 * Math.PI) / NS) * 0.42,
    dirs,
    ring,
    xs: new Float32Array(N),
    ys: new Float32Array(N),
    ok: new Uint8Array(N),
    hi: new Float32Array(N),
    steps,
    ringMain: main,
    ringHot: hot,
    look: { yaw: 0, tilt: TILT },
    last: -1,
    still: prefersStill(),
    noHover: typeof window !== "undefined" && window.matchMedia("(hover: none), (max-width: 767px)").matches,
    dust: new DustPainter(),
  }
}

// A flat-top hexagon into the current path.
function hex(path: Path2D, x: number, y: number, r: number) {
  if (r < 1.4) {
    path.rect(x - r, y - r, r * 2, r * 2)
    return
  }
  const h = r * 0.866
  path.moveTo(x + r, y)
  path.lineTo(x + r / 2, y + h)
  path.lineTo(x - r / 2, y + h)
  path.lineTo(x - r, y)
  path.lineTo(x - r / 2, y - h)
  path.lineTo(x + r / 2, y - h)
  path.closePath()
}

function draw(ctx: CanvasRenderingContext2D, s: State, t: number, pointer: Pointer) {
  const { p, cx, cy, R, w, h } = s
  const dt = s.last < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - s.last))
  s.last = t
  ctx.clearRect(0, 0, w, h)

  // The planet turns slowly, and leans toward the pointer while it's around the planet.
  const near =
    !s.noHover &&
    pointer.inside &&
    ((pointer.x - cx) / (R * NEAR_X)) ** 2 + ((pointer.y - cy) / (R * NEAR_Y)) ** 2 < 1
  const k = 1 - Math.exp(-dt * 2)
  const px = near ? (pointer.x - cx) / w : 0
  const py = near ? (pointer.y - cy) / h : 0
  s.look.yaw += (t * 0.06 + px * 0.9 - s.look.yaw) * k
  s.look.tilt += (TILT + py * 0.25 - s.look.tilt) * k
  const { yaw, tilt } = s.look

  // A soft light under the planet and its atmosphere, in the data's colors.
  // It fades out inside the canvas, so it never shows an edge.
  const under = ctx.createRadialGradient(cx, cy + R * 0.2, R * 0.4, cx, cy + R * 0.2, Math.min(R * 1.8, h - cy - R * 0.2, cx))
  under.addColorStop(0, alpha(p.violet, s.dark ? 0.4 : 0.45))
  under.addColorStop(1, alpha(p.violet, 0))
  ctx.fillStyle = under
  ctx.fillRect(0, 0, w, h)
  // The inner circle stays inside the outer one (0.28 off center + 0.85 < 1.18): when it pokes out, canvas draws the
  // gradient as a cone, with a hard curved line at the top-left (2026-12-01).
  const air = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.85, cx, cy, R * 1.18)
  air.addColorStop(0, alpha(p.glow, s.dark ? 0.22 : 0.18))
  air.addColorStop(1, alpha(p.glow, 0))
  ctx.fillStyle = air
  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.2, 0, TAU)
  ctx.fill()
  // The planet's body hides the stars behind it.
  ctx.fillStyle = s.dark ? alpha(p.surface, 0.6) : alpha(p.haze, 0.9)
  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.01, 0, TAU)
  ctx.fill()

  // The sphere's points, by light step.
  const paths = Array.from({ length: STEPS }, () => new Path2D())
  const n = orient(0, 1, 0, 0, tilt)
  const sphereTurn = turn(yaw, tilt)
  const ringTurn = turn(0, tilt)
  const v: V3 = [0, 0, 0]
  for (let i = 0; i < NS; i++) {
    orientBy(sphereTurn, s.dirs[i * 3]!, s.dirs[i * 3 + 1]!, s.dirs[i * 3 + 2]!, v)
    const x = cx + v[0] * R
    const y = cy - v[1] * R
    s.xs[i] = x
    s.ys[i] = y
    s.ok[i] = v[2] > 0.08 ? 1 : 0
    const front = smooth(-0.02, 0.22, v[2])
    if (front <= 0) continue
    let lit = smooth(-0.3, 0.95, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2])
    // The ring's shadow: follow the light from this point to the ring's plane.
    const dn = LIGHT[0] * n[0] + LIGHT[1] * n[1] + LIGHT[2] * n[2]
    const tt = -(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / dn
    if (tt > 0) {
      const rr = Math.sqrt((v[0] + tt * LIGHT[0]) ** 2 + (v[1] + tt * LIGHT[1]) ** 2 + (v[2] + tt * LIGHT[2]) ** 2)
      if (rr > RING_IN && rr < RING_OUT && !(rr > GAP_IN && rr < GAP_OUT)) lit *= 0.4
    }
    const hi = s.hi[i]!
    const step = Math.min(STEPS - 1, Math.floor((lit * front + hi * 0.4) * STEPS))
    const size = (0.16 + 0.84 * Math.pow(lit, 0.85)) * s.dot * (0.5 + 0.5 * front) * (1 + 0.5 * hi)
    hex(paths[step]!, x, y, Math.max(0.6, size))
  }
  paths.forEach((path, step) => {
    ctx.fillStyle = s.steps[step]!
    ctx.fill(path)
  })

  // The ring's particles, in a few shades: hidden behind the planet, dark in its shadow.
  const shades = 6
  const ringPaths = Array.from({ length: shades * 2 }, () => new Path2D())
  s.dust.begin()
  for (let j = 0; j < NR; j++) {
    const r = s.ring[j * 4]!
    const a = s.ring[j * 4 + 1]! + (t * 0.2) / Math.pow(r, 1.5) // inner particles orbit faster
    orientBy(ringTurn, r * Math.cos(a), s.ring[j * 4 + 2]!, r * Math.sin(a), v)
    // Pinned by the pointer (dust.ts): held at the pointer instead of orbiting on.
    const pin = s.dust.pin(j)
    const x = pin ? pin[0] : cx + v[0] * R
    const y = pin ? pin[1] : cy - v[1] * R
    if (!pin && v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) continue
    const pl = v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]
    const shadow =
      pl < 0 && (v[0] - pl * LIGHT[0]) ** 2 + (v[1] - pl * LIGHT[1]) ** 2 + (v[2] - pl * LIGHT[2]) ** 2 < 1 ? 0.1 : 1
    const wgt = s.ring[j * 4 + 3]!
    // The brighter lit particles are vectors the pointer can pick, as the dust's are.
    if (wgt > 0.5 && shadow === 1) s.dust.pick(x, y, j)
    const strength = Math.min(1, shadow * (0.32 + 0.68 * wgt))
    const shade = Math.min(shades - 1, Math.floor(strength * shades))
    const size = (1.3 + 1.6 * wgt) / 2
    ringPaths[shade + (wgt > 0.5 ? shades : 0)]!.rect(x - size / 2, y - size / 2, size, size)
  }
  ringPaths.forEach((path, idx) => {
    const shade = idx % shades
    const color = idx >= shades ? mix(s.ringMain, s.ringHot, 0.8) : mix(s.ringMain, s.ringHot, 0.35)
    ctx.fillStyle = css(color, (shade + 0.5) / shades)
    ctx.fill(path)
  })
  // The spider: the pointer picks a ring particle and walks its legs out to the particles around it.
  s.dust.spider(ctx, { x: pointer.x, y: pointer.y, inside: pointer.inside && !s.noHover, t, ink: p.star, indigo: p["series-1"], still: s.still })

  // The hexagons under the pointer: its nearest few, only while it's over the planet itself (not its ring). They grow
  // and brighten as they're found, and settle back when they're not (drawn with the next frame's points).
  const over = near && (pointer.x - cx) ** 2 + (pointer.y - cy) ** 2 < R * R
  const reach = (R * REACH) ** 2
  const best: [number, number][] = []
  for (let i = 0; over && i < NS; i++) {
    if (!s.ok[i]) continue
    const d2 = (s.xs[i]! - pointer.x) ** 2 + (s.ys[i]! - pointer.y) ** 2
    if (d2 > reach) continue
    if (best.length < K || d2 < best[best.length - 1]![0]) {
      best.push([d2, i])
      best.sort((a, b) => a[0] - b[0])
      if (best.length > K) best.pop()
    }
  }
  const ids = new Set(best.map(([, i]) => i))
  const e = s.still ? 1 : 1 - Math.exp(-dt * 10)
  for (let i = 0; i < NS; i++) {
    const target = ids.has(i) ? 1 : 0
    if (s.hi[i] !== target) s.hi[i] = Math.abs(target - s.hi[i]!) < 0.01 ? target : s.hi[i]! + (target - s.hi[i]!) * e
  }
}

const scene: CanvasScene<State> = { setup, draw, animate: true }

export function VectorPlanet({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="A planet of vectors in a ring of points"
      // From lg the planet takes the right column and reaches into the page's margin on the right (up to 112px) and
      // into the hero's padding above and below (48px each), so it's larger without coming nearer the text.
      className={
        className ??
        "relative aspect-[4/3] w-[37rem] max-w-full [--web-scene-bg:transparent] lg:-my-12 lg:w-[calc(100%+clamp(0px,(100vw-1200px)/2-24px,112px))] lg:max-w-none"
      }
    >
      {/* It's the hero's main visual, in view as the page opens: it starts at once (eager, 2026-12-17). */}
      <SceneCanvas scene={scene} eager />
    </div>
  )
}
