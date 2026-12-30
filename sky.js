import { clamp, dist, blend, posAt, lit, speed, stroke } from './ocean.js'
import { drawWhale } from './whale.js'
const PI = Math.PI,
  T = PI * 2,
  { sin, cos } = Math
const colors = ['#8695b5', '#62edff', '#ff98c8', '#dab0ff']
const gems = { blue: colors[1], rose: colors[2], gold: '#ffce71', twin: '#ffd879', mix: '#da94ff' }
const rand = (u = 1) => Math.random() * u
const low = matchMedia('(prefers-reduced-motion: reduce)').matches
const haloCache = new Map()
function glow(c, x, y, r, color, alpha = 1) {
  let s = haloCache.get(color)
  if (!s) {
    s = document.createElement('canvas')
    s.width = s.height = 128
    const g = s.getContext('2d'),
      grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [p, o] of [
      [0, 'ff'],
      [0.15, '96'],
      [0.38, '3d'],
      [0.68, '13'],
      [1, '00'],
    ])
      grad.addColorStop(p, color + o)
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    haloCache.set(color, s)
  }
  let a = c.globalAlpha
  c.globalAlpha = a * alpha
  c.drawImage(s, x - r, y - r, r * 2, r * 2)
  c.globalAlpha = a
}
function line(c, color, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function fill(c, color) {
  c.fillStyle = color
  c.fill()
}
function dot(c, x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, T)
  fill(c, col)
}
function arc(c, x, y, r, color, w = 1, a = 0, b = T) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  line(c, color, w)
}
function flare(c, x, y, r, color) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x + r * 0.06, y - r * 0.095, x + r * 0.78, y)
  c.quadraticCurveTo(x + r * 0.06, y + r * 0.095, x, y + r)
  c.quadraticCurveTo(x - r * 0.06, y + r * 0.095, x - r * 0.78, y)
  c.quadraticCurveTo(x - r * 0.06, y - r * 0.095, x, y - r)
  fill(c, color)
}
// A solved star exchanges its targeting circle for a radiant gold rosette.
// The facets open in a short spring motion. The remaining orbit is deliberately slow.
function crown(c, r, t, color, age) {
  const u = low ? 1 : clamp(age / 0.64, 0, 1)
  const flash = sin(u * PI) * (1 - u),
    clock = low ? 0 : t
  const beam = r * (1 + 0.04 * cos(clock * 2.1) + flash * 0.75)
  glow(c, 0, 0, r * (3.25 + flash * 1.8), color, 0.56)
  glow(c, 0, 0, r * 2.1, '#ffb649', 0.86)
  c.save()
  c.rotate((1 - u) ** 3 * 0.6)
  for (let i = 0; i < 8; i++) {
    const l = beam * (i % 2 ? 0.94 : 1.19)
    const b = beam * (i % 2 ? 0.211 : 0.234)
    c.beginPath()
    c.moveTo(0, -l)
    c.lineTo(b, -b)
    c.lineTo(0, 0)
    c.closePath()
    fill(c, i % 2 ? '#ffbf53' : '#ffd875')
    c.beginPath()
    c.moveTo(0, -l)
    c.lineTo(-b, -b)
    c.lineTo(0, 0)
    c.closePath()
    fill(c, i % 2 ? '#fff29e' : '#fffde4')
    c.rotate(PI / 4)
  }
  c.restore()
  glow(c, 0, 0, r * 0.84, '#fff4ad', 0.88)
  flare(c, 0, 0, beam * 0.83, '#fffef5')
  for (let i = 0; i < 6; i++) {
    const a = clock * 0.39 + (T * i) / 6
    const R = r * (1.31 + 0.06 * cos(clock * 1.65) + flash * 0.5)
    arc(c, 0, 0, R, '#ffd982a1', 1, a - 0.48, a - 0.15)
    const x = R * cos(a),
      y = R * sin(a)
    if (i % 2 === 0) flare(c, x, y, r * 0.19, '#fff5c9')
    else dot(c, x, y, r * 0.067, '#ffdd7f')
  }
  if (flash > 0.01) arc(c, 0, 0, r * (1.1 + u * 1.68), 'rgba(255,226,143,' + flash + ')', 1.7)
}

// Link the nearest remaining star to the existing constellation so long,
// crossing chords don't hide the routes. Cache geometry until the sky changes.
function weaveStars(view, state, u) {
  const { c, f } = view,
    { net, t } = state
  const points = net.stars
  if (points.length < 2) return
  if (view.figure?.net !== net || view.figure.w !== view.w || view.figure.h !== view.h) {
    const coords = points.map((g) => view.xy([g.x, g.y]))
    const first = points.reduce((k, g, i) => (g.at < points[k].at ? i : k), 0)
    const loose = new Set(coords),
      start = coords[first]
    const shadows = state.map.rocks.map((p) => [...view.xy(p), p[2] * Math.max(view.u, view.v)])
    loose.delete(start)
    const held = [start],
      edges = []
    while (loose.size) {
      let a,
        b,
        best = Infinity
      for (const p of held)
        for (const q of loose) {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            d = dist(p, q)
          let length = d
          // Prefer edges that clear the dark disk of each whirlpool.
          for (const [x, y, r] of shadows) {
            const v = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (d * d || 1), 0, 1)
            if (Math.hypot(x - p[0] - dx * v, y - p[1] - dy * v) < r) length += 4 * r
          }
          if (length < best) {
            best = length
            a = p
            b = q
          }
        }
      loose.delete(b)
      held.push(b)
      edges.push([a, b, dist(a, b)])
    }
    view.figure = { net, w: view.w, h: view.h, edges }
  }
  const edges = view.figure.edges
  c.save()
  for (let i = 0; i < edges.length; i++) {
    const [a, b, len] = edges[i]
    const part = low ? 1 : clamp((u - (0.62 * i) / edges.length) / 0.32, 0, 1)
    if (!part) continue
    const p = blend(a, b, part)
    c.globalAlpha = Math.min(1, part * 5)
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...p)
    line(c, '#17143470', 3.8 * f)
    line(c, '#ffa33e56', 2.8 * f)
    line(c, '#ffe49fdc', Math.max(1, 1.2 * f))
    if (low) continue
    const tick = part < 1 ? part : (t * 0.26 + i * 0.38) % 1
    const pos = blend(a, b, tick)
    const tail = blend(a, b, Math.max(0, tick - (55 * f) / Math.max(1, len)))
    if (part === 1) c.globalAlpha = sin(tick * PI)
    const g = c.createLinearGradient(...tail, ...pos)
    g.addColorStop(0, '#ffe18f00')
    g.addColorStop(1, '#fffdda')
    c.beginPath()
    c.moveTo(...tail)
    c.lineTo(...pos)
    line(c, g, 2 * f)
    glow(c, ...pos, 19 * f, '#ffb044', 0.94)
    flare(c, ...pos, (part < 1 ? 9 : 5.5) * f, '#fff9d5')
  }
  c.restore()
}

function glyph(c, x, y, r, t, color, awake, type, half = false, age = 0) {
  c.save()
  c.translate(x, y)
  if (awake) {
    crown(c, r, t, color, age)
    c.restore()
    return
  }
  const pulse = 0.5 + 0.5 * sin(t * 2.2)
  glow(c, 0, 0, r * 3.4, color, 0.41 + pulse * 0.11)
  const a = t * 0.48
  if (type === 'twin' || type === 'mix') {
    arc(c, 0, 0, r * 1.07, color + 'bc', 1.1)
    arc(c, 0, 0, r * 1.23, color + '5e', 0.7)
    for (let j = 0; j < 2; j++) {
      let b = j * PI + a
      let col = type === 'mix' ? colors[j + 1] : j === 1 && !half ? color : '#fff9e6'
      arc(c, 0, 0, r * 1.21, col, 1.8, b - 0.72, b + 0.04)
      dot(c, cos(b) * r * 1.21, sin(b) * r * 1.21, r * 0.1, col)
    }
  } else {
    arc(c, 0, 0, r * 1.16, color + '6c', 0.9)
    for (let j = 0; j < 4; j++)
      arc(c, 0, 0, r * (1.18 + pulse * 0.07), color + 'bb', 1.1, (j * PI) / 2 + a, (j * PI) / 2 + a + 0.38)
  }
  for (let j = 0; j < 4; j++) {
    const b = PI * 0.25 + j * PI * 0.5
    dot(c, cos(b) * r * 0.94, sin(b) * r * 0.94, r * 0.048, color)
  }
  if (type === 'twin') {
    flare(c, -r * 0.29, -r * 0.16, r * 0.68, half ? '#fffbed' : color)
    flare(c, r * 0.32, r * 0.16, r * 0.58, half ? '#9b8564' : color)
  } else {
    c.save()
    c.rotate(type === 'mix' ? PI / 4 : type === 'rose' ? PI / 8 : 0)
    if (type === 'rose')
      for (let i = 0; i < 5; i++) {
        c.rotate(T / 5)
        c.beginPath()
        c.ellipse(0, r * 0.33, r * 0.19, r * 0.4, 0, 0, T)
        fill(c, color)
        line(c, '#ffeae3', 0.9)
      }
    else
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2)
        c.beginPath()
        c.moveTo(0, -r * 0.92)
        c.lineTo(r * 0.234, -r * 0.234)
        c.lineTo(0, 0)
        c.closePath()
        fill(c, '#fff5df')
        c.beginPath()
        c.moveTo(0, -r * 0.92)
        c.lineTo(-r * 0.234, -r * 0.234)
        c.lineTo(0, 0)
        c.closePath()
        fill(c, color)
      }
    c.restore()
  }
  glow(c, 0, 0, r * 0.64, '#ffffff', 0.96)
  dot(c, 0, 0, r * 0.135, '#fff8dc')
  c.restore()
}
function sun(c, x, y, r, t, color, a = 1) {
  c.save()
  c.translate(x, y)
  c.globalAlpha = a
  const wave = 1 + 0.06 * sin(t * 2.6)
  glow(c, 0, 0, r * 4, color, 0.73)
  c.rotate(-t * 0.22)
  for (let i = 0; i < 3; i++) {
    c.rotate(T / 3)
    arc(c, 0, 0, r * 1.13, color, 1.25, -0.91, 0.79)
    arc(c, 0, 0, r * 1.23, color + '77', 0.9, -0.98, 0.54)
    flare(c, r * 1.12, 0, r * 0.17, '#f0ffff')
  }
  for (let i = 0; i < 24; i++) {
    c.rotate(T / 24)
    c.beginPath()
    c.moveTo(r * 1.41, 0)
    c.lineTo(r * (i % 3 ? 1.45 : 1.57), 0)
    line(c, color + '9e', 1)
  }
  c.rotate(t * 0.92)
  for (let i = 0; i < 45; i++) {
    c.rotate(2.399)
    const l = (t * 0.28 + i * 0.37) % 1
    dot(c, r * (1.18 + l * 1.15), 0, (1 - l) * 1.85, color)
  }
  arc(c, 0, 0, r * 0.88, '#e1fffc', 1.2)
  const s = c.createRadialGradient(-r * 0.28, -r * 0.34, 0, 0, 0, r)
  s.addColorStop(0, '#ffffff')
  s.addColorStop(0.15, color)
  s.addColorStop(0.62, color + '88')
  s.addColorStop(1, '#0a2752')
  dot(c, 0, 0, r * 0.83, s)
  c.rotate(-t * 0.7)
  flare(c, 0, 0, r * 0.7 * wave, 'white')
  c.restore()
}
function whirl(c, x, y, r, t) {
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, r * 2.4, '#ae80f6', 0.6)
  for (let i = 0; i < 5; i++) {
    c.rotate(T / 5)
    c.beginPath()
    for (let j = 0; j < 18; j++) {
      let a = j * 0.122 - t * 0.55,
        b = r * (1.25 - 0.04 * j)
      c.lineTo(cos(a) * b, sin(a) * b)
    }
    line(c, i % 2 ? '#dda7ec80' : '#d4baff80', 1.2)
  }
  dot(c, 0, 0, r * 0.81, '#070a20')
  arc(c, 0, 0, r * 0.8, '#c295dd', 1.5)
  c.beginPath()
  c.ellipse(0, 0, r * 1.1, r * 0.28, -0.3, 0.2, PI + 0.16)
  line(c, '#e7a8ef', 1.7)
  c.restore()
}
export class Sky {
  constructor(canvas) {
    this.canvas = canvas
    this.c = canvas.getContext('2d')
    this.stars = Array.from({ length: 420 }, () => [rand(), rand(), rand(), rand(6)])
    this.fx = []
    this.poses = []
    this.hover = null
    this.size()
  }
  size() {
    const w = (this.w = this.canvas.clientWidth),
      h = (this.h = this.canvas.clientHeight)
    this.tall = w < h * 1.08
    const q = Math.min(window.devicePixelRatio || 1, 2, 2070 / Math.max(w, h))
    this.canvas.width = Math.round(w * q)
    this.canvas.height = Math.round(h * q)
    this.c.setTransform(q, 0, 0, q, 0, 0)
    this.c.lineCap = this.c.lineJoin = 'round'
    this.f = this.tall ? Math.min(w / 465, h / 816) : Math.min(w / 1240, h / 760)
    this.f = clamp(this.f, 0.56, 1.52)
    this.u = this.tall ? h * 0.000595 : w * 0.000865
    this.v = this.tall ? w * 0.0018 : h * 0.00122
    this.ox = this.tall ? w * 0.05 : w * 0.054
    this.oy = this.tall ? h * 0.789 : h * 0.177
    this.fx = []
  }
  xy(p) {
    return this.tall
      ? [this.ox + p[1] * this.v, this.oy - p[0] * this.u]
      : [this.ox + p[0] * this.u, this.oy + p[1] * this.v]
  }
  world(x, y) {
    return this.tall
      ? [(this.oy - y) / this.u, (x - this.ox) / this.v]
      : [(x - this.ox) / this.u, (y - this.oy) / this.v]
  }
  burst(p, color = '#ffdc8b', n = 24) {
    const [x, y] = this.xy(p)
    for (let i = 0; i < (low ? 3 : n); i++) {
      let a = rand(T),
        v = (20 + rand(n > 10 ? 134 : 47)) * this.f
      this.fx.push({
        x,
        y,
        color,
        vx: cos(a) * v,
        vy: sin(a) * v,
        t: 0,
        d: 0.5 + rand(0.9),
        r: rand(3.6) + 1,
      })
    }
    if (n >= 10) this.fx.push({ x, y, color, d: 1, t: 0, ring: true })
    if (this.fx.length > 650) this.fx.splice(0, this.fx.length - 650)
  }
  space(t) {
    const { c, w, h } = this
    for (let [x, y, k, a] of this.stars) {
      const p = x * w + cos(t * 0.16 + a) * k * 6,
        q = y * h + sin(t * 0.21 + a) * 12 * k,
        r = 0.28 + 1.24 * k ** 3
      c.globalAlpha = 0.25 + (0.5 + 0.5 * cos(t * (0.2 + k) + a * 12)) * 0.7
      if (k > 0.964) {
        glow(c, p, q, r * 7, '#7bb6ff', 0.6)
        flare(c, p, q, r * 3.2, a < 2 ? '#ffedbe' : '#e0fbff')
      } else {
        c.fillStyle = a < 1 ? '#ffe7b5' : '#bbdcff'
        c.fillRect(p, q, r, r)
      }
    }
    c.globalAlpha = 1
    if (!low)
      for (let i = 0; i < 3; i++) {
        const a = (t + 4.75 * i) % 14
        if (a >= 1.45) continue
        const x = (0.87 - 0.32 * a) * w,
          y = (0.09 + i * 0.16 + 0.29 * a) * h
        c.globalAlpha = sin((a / 1.45) * PI) * 0.72
        const g = c.createLinearGradient(x, y, x + 130, y - 75)
        g.addColorStop(0, '#fff8d8')
        g.addColorStop(1, '#96d9ff00')
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 130, y - 75)
        line(c, g, 1.3)
        glow(c, x, y, 12, '#c6edff')
        c.globalAlpha = 1
      }
  }
  guide(points, t, strong = false) {
    if (!points?.length) return
    const c = this.c,
      r = stroke({ breath: 10000, rocks: [] }, points)
    if (!r) return
    c.save()
    c.beginPath()
    for (let p of points) c.lineTo(...this.xy(p))
    c.setLineDash([2, 8])
    c.lineDashOffset = -t * 10
    line(c, strong ? '#fff0bdcf' : '#baeaf692', strong ? 2.1 : 1.45)
    c.setLineDash([])
    for (let i = 0; i < 12; i++) {
      const a = ((t * 0.21 + 1 - i * 0.008) % 1) * r.length,
        [x, y] = this.xy(posAt(r, a))
      glow(c, x, y, 13 - i * 0.5, '#84e8ff', 0.88 - i * 0.06)
      if (i === 0) {
        dot(c, x, y, 3.2, '#edffff')
        arc(c, x, y, 8, '#cbfbffbf', 1.3)
      }
    }
    c.restore()
  }
  trail(r, t, draft = false) {
    const { c, f } = this,
      pts = r.pts.map((p) => this.xy(p))
    let s = 0
    while (s < pts.length - 1) {
      const mask = draft ? 1 : lit(r.nodes[s], t)
      let k = s + 1
      c.beginPath()
      c.moveTo(...pts[s])
      for (; k < pts.length; k++) {
        c.lineTo(...pts[k])
        if (!draft && lit(r.nodes[k], t) !== mask) break
      }
      const a = draft ? (r.blocked ? '#fb988b' : '#a2f8ff') : colors[mask]
      if (mask) {
        line(c, a + '19', 13 * f)
        line(c, a + '47', 5 * f)
        line(c, draft ? '#f5ffff' : a, 2.2 * f)
      } else {
        c.setLineDash([4, 7])
        line(c, '#a6bde588', 1.75 * f)
        c.setLineDash([])
      }
      s = k
    }
    const count = Math.min(66, Math.ceil(r.length / 11))
    if (!draft) {
      for (let j = 0; j < count; j++) {
        const l = (j / count + (t * 53) / r.length) % 1
        let n = r.nodes[Math.round(l * (r.nodes.length - 1))]
        const mask = lit(n, t)
        if (!mask) continue
        let [x, y] = this.xy(posAt(r, r.length * l)),
          b = sin(t * 2 + j * 3.76)
        dot(c, x + cos(j * 0.77) * 6 * f, y + b * 7 * f, (j % 4 ? 0.95 : 1.9) * f, colors[mask] + 'd8')
      }
    }
    let p = pts.at(-1),
      end = draft ? 1 : lit(r.nodes.at(-1), t)
    glow(c, ...p, 21 * f, colors[end], 0.92)
    dot(c, ...p, 3.1 * f, '#dbfaff')
    if (draft) {
      arc(c, ...p, 19 * f, '#e4f9ff44', 2)
      arc(
        c,
        ...p,
        19 * f,
        r.short ? '#ffc86c' : '#e3fafb',
        2,
        -PI / 2,
        -PI / 2 + T * Math.max(0.003, 1 - r.length / this.max),
      )
    }
  }
  whale(r, t, index, active) {
    const age = t - r.start
    if (age < 0) return
    const tour = r.length / speed
    const cycle = tour + 0.85
    let tick = age % cycle
    const walk = tick <= tour ? tick * speed : r.length
    const [x, y] = this.xy(posAt(r, walk)),
      p = this.xy(posAt(r, walk - 21)),
      q = this.xy(posAt(r, walk + 21))
    let angle = Math.atan2(q[1] - p[1], q[0] - p[0])
    let n = r.nodes[Math.round((walk / r.length) * (r.nodes.length - 1))],
      m = lit(n, t)
    const fade = Math.max(0, Math.min(1, tick * 5, (cycle - tick) * 1.6))
    if (!fade) return
    const { c, f } = this,
      len = f * (this.tall ? [82, 73, 65] : [125, 106, 96])[index % 3]
    const v = m === 2 ? 1 : m === 3 ? 2 : 0
    c.save()
    c.globalAlpha = fade * (m ? (active ? 1 : 0.84) : 0.51)
    glow(c, x, y, len * 0.98, colors[m], 0.28)
    drawWhale(c, x, y, angle, len, t + index * 0.11, [185, 310, 255][v], v)
    this.poses.push({ x, y, len })
    c.restore()
  }
  render(state, dt) {
    const { map, net, routes, draft, t, guide } = state,
      { w, h, c, f } = this
    this.poses = []
    this.max = draft?.capacity || map.breath
    c.clearRect(0, 0, w, h)
    this.space(t)
    if (guide && !draft) this.guide(guide, t, state.assist)
    for (let p of map.rocks) {
      const [x, y] = this.xy(p)
      c.save()
      c.translate(x, y)
      const ratio = this.u / this.v
      if (this.tall) c.scale(1, ratio)
      else c.scale(ratio, 1)
      whirl(c, 0, 0, p[2] * this.v, t)
      c.restore()
    }
    for (let [i, p] of map.arches.entries()) {
      const [x, y] = this.xy(p),
        r = 29 * f,
        mask = lit(net.gates[i], t)
      const col = mask ? colors[mask] : '#8dffe1'
      const veil = c.createRadialGradient(x, y, 0.68 * r, x, y, 2.02 * r)
      veil.addColorStop(0, '#021531f2')
      veil.addColorStop(0.35, '#021531bf')
      veil.addColorStop(1, '#02153100')
      dot(c, x, y, 2.02 * r, veil)
      glow(c, x, y, r * 2.6, col, 0.42)
      for (let j = 0; j < 4; j++) {
        const a = t + j * PI * 0.5
        arc(c, x, y, r, col, 2, a, a + 1.16)
        flare(c, x + cos(a) * r, y + sin(a) * r, r * 0.25, '#eefff8')
      }
      arc(c, x, y, r * 0.82, col, 1)
      c.save()
      c.translate(x, y)
      c.rotate(PI / 4)
      c.strokeStyle = col
      c.lineWidth = 2
      c.strokeRect(-r * 0.27, -r * 0.27, r * 0.54, r * 0.54)
      c.restore()
    }
    const victory = state.done ? 1 : state.finish ? clamp(1 - (state.finish - t) / 1.72, 0, 1) : 0
    c.save()
    c.globalAlpha = 1 - victory * 0.62
    routes.forEach((r) => this.trail(r, t))
    for (const pen of state.pens.values()) {
      if (!pen.draft) continue
      this.max = pen.draft.capacity
      this.trail(pen.draft, t, true)
    }
    for (let j of net.junctions) {
      const [x, y] = this.xy(j.p)
      if (j.at > t) {
        arc(c, x, y, 4, '#ffffff88')
        continue
      }
      glow(c, x, y, f * 19, '#fff1c1', 0.85)
      flare(c, x, y, f * 9, '#fff7bc')
      if (t - j.at < 1.2) arc(c, x, y, 26 * f * (t - j.at), '#9efffa78', 1.3)
    }
    c.restore()
    if (victory) weaveStars(this, state, victory)
    for (let [i, g] of net.stars.entries()) {
      const [x, y] = this.xy([g.x, g.y])
      const rad = (map.level <= 4 ? 25 : 20) * f
      glyph(c, x, y, rad, t + i, gems[g.type], g.at <= t, g.type, g.first <= t, t - g.at)
    }
    for (let p of map.sources) {
      const [x, y] = this.xy(p)
      sun(c, x, y, (routes.length ? 24 : 31) * f, t, colors[p[2]])
    }
    if (!routes.length) {
      const main = map.level === 1 || map.level === 0
      const [x, y] = this.xy(main ? [440, 349] : [467, 454])
      const length = f * (main ? (this.tall ? 196 : 282) : 95)
      const a = this.tall ? -0.63 : -0.27
      c.save()
      c.globalAlpha = draft ? 0.35 : main ? 0.98 : 0.78
      if (main) {
        for (let i = 0; i < 85; i++) {
          let u = (t * 0.21 + i / 85) % 1,
            q = u * length * 1.02
          const sx = x - cos(a) * (length * 0.25 + q),
            sy = y - sin(a) * (length * 0.25 + q) + sin(i * 0.87 + t * 1.4) * (0.15 + u) * length * 0.13
          c.globalAlpha = (1 - u) * 0.75
          glow(c, sx, sy, 5 + (i % 7), '#65e5ff', 0.55)
          dot(c, sx, sy, f * (i % 3 ? 0.76 : 1.33), '#cffaff')
        }
        c.globalAlpha = draft ? 0.35 : 1
        glow(c, x, y, length * 0.93, '#4cbbff', 0.23)
      }
      const yy = y + sin(t * 0.98) * f * 7
      drawWhale(c, x, yy, a + sin(t * 0.64) * 0.045, length, t, 185, 0)
      this.poses.push({ x, y: yy, len: length })
      c.restore()
    }
    routes.slice(map.level ? -9 : -18).forEach((r, i) => this.whale(r, t, i, r === routes.at(-1)))
    this.fx = this.fx.filter((p) => {
      const u = (p.t += dt) / p.d
      if (u >= 1) return false
      c.globalAlpha = (1 - u) ** 1.35
      if (p.ring) arc(c, p.x, p.y, (16 + u * 100) * f, p.color, 1.5)
      else {
        let x = p.x + p.vx * u * (1.5 - u * 0.52),
          y = p.y + p.vy * u + 22 * u * u
        glow(c, x, y, p.r * 4, p.color, 0.66)
        flare(c, x, y, p.r * 1.45, p.color)
      }
      return true
    })
    c.globalAlpha = 1
  }
}
