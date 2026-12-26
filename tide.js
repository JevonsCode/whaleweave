import { dist, clamp, speed, posAt, blend } from './ocean.js'

const tau = Math.PI * 2
export const driftBonus = 260,
  echoBonus = 148
export function driftingLights(map) {
  if (map.level < 10 || map.level === 13 || map.level === 15) return []
  const sites = []
  // Find quiet water between the fixed landmarks. The whole orbit stays clear.
  const seed = map.level * 131 + map.part * 379
  const avoid = [...map.goals, ...map.sources, ...map.arches]
  for (let i = 0; i < 320; i++) {
    const x = 150 + ((seed + 137 * i) % 700),
      y = 73 + ((seed * 13 + i * 173) % 354)
    const p = [x, y]
    if (avoid.some((q) => dist(p, q) < 105) || map.rocks.some((q) => dist(p, q) < q[2] + 84)) continue
    if (sites.some((a) => dist(p, a.p) < 350)) continue
    sites.push({
      p,
      axis: ((seed + i) % 9) * 0.35,
      phase: (seed + i) % 11,
      rate: 0.67 + ((seed + i) % 5) * 0.095,
    })
    if (sites.length >= (map.level >= 21 ? 2 : 1)) break
  }
  return sites
}
export function drift(a, t) {
  const cos = Math.cos(a.axis),
    sin = Math.sin(a.axis)
  const u = t * a.rate + a.phase,
    x = Math.sin(u) * 47,
    y = Math.cos(u) * 18
  return [a.p[0] + cos * x - sin * y, a.p[1] + sin * x + cos * y]
}
export function harvest(sites, bits, pts, t, from = 0) {
  let gained = 0
  for (let [i, a] of sites.entries()) {
    if (bits & (1 << i)) continue
    let p = drift(a, t)
    for (let k = from; k < pts.length; k++)
      if (dist(p, pts[k]) < 38) {
        gained |= 1 << i
        break
      }
  }
  return gained
}
export function tideLength(map, bits, echo) {
  return map.breath + driftBonus * ((bits & 1) + ((bits >> 1) & 1)) + (echo ? echoBonus : 0)
}
export const taken = (routes) => routes.reduce((bits, r) => bits | r.dust, 0)

export function paintTide(sky, S, draftBits) {
  if (!S.lights.length || S.finish || S.done) return
  const c = sky.c,
    bits = taken(S.routes) | draftBits,
    r = sky.f * 15
  c.save()
  for (let [i, a] of S.lights.entries()) {
    if (bits & (1 << i)) continue
    const [x, y] = sky.xy(drift(a, S.t))
    c.save()
    c.beginPath()
    for (let j = 0; j <= 48; j++) c.lineTo(...sky.xy(drift(a, S.t + (j * tau) / 48 / a.rate)))
    c.setLineDash([1, 5])
    c.lineWidth = 1
    c.strokeStyle = '#9fffd077'
    c.stroke()
    c.translate(x, y)
    const g = c.createRadialGradient(0, 0, r * 0.16, 0, 0, r * 2.7)
    g.addColorStop(0, '#99ffd5cb')
    g.addColorStop(0.34, '#23ffa14d')
    g.addColorStop(1, '#71ffc500')
    c.fillStyle = g
    c.fillRect(-r * 3, -r * 3, r * 6, r * 6)
    for (let k = 0; k < 9; k++) {
      const p = sky.xy(drift(a, S.t - (k + 1) * 0.14))
      c.fillStyle = '#aeffce'
      c.globalAlpha = (1 - k / 9) * 0.85
      c.beginPath()
      c.arc(p[0] - x, p[1] - y, (1 - k / 10) * r * 0.23, 0, tau)
      c.fill()
    }
    c.globalAlpha = 1
    c.rotate(S.t * 0.42)
    c.scale(r, r)
    c.setLineDash([])
    c.lineWidth = 0.08
    c.beginPath()
    c.moveTo(0, -1.08)
    for (let k = 0; k < 4; k++) {
      c.quadraticCurveTo(0.09, -0.09, 1.08, 0)
      c.rotate(tau / 4)
    }
    c.closePath()
    c.fillStyle = '#e5fff2'
    c.fill()
    c.strokeStyle = '#80ffc9'
    c.stroke()
    c.restore()
  }
  c.restore()
}

// Bonus for deliberately timing two whales at a relay. The base puzzle
// never needs a timed action. An encounter grants range to the next brush.
export function rendezvous(S) {
  if (
    (S.level < 3 && S.mode !== 'daily') ||
    S.map.level === 0 ||
    S.done ||
    S.finish ||
    S.echo ||
    S.routes.length < 2
  )
    return
  const whales = []
  for (let r of S.routes.slice(-9)) {
    const age = S.t - r.start,
      lap = r.length / speed + 0.85,
      u = age % lap
    if (age < 0 || u > lap - 0.43) continue
    const p = posAt(r, u * speed)
    for (let w of whales) {
      if (dist(w, p) > 58) continue
      const j = S.net.junctions.find(
        (j) => j.at <= S.t && !j.sung && dist(p, j.p) < 48 && dist(w, j.p) < 48,
      )
      if (j) {
        j.sung = true
        return j.p
      }
    }
    whales.push(p)
  }
}
// Brief, colour-coded demonstrations recede the instant the player draws.
export function lesson(sky, S) {
  const m = S.map
  if (
    S.routes.length ||
    S.draft ||
    S.part ||
    S.assist ||
    S.mode !== 'story' ||
    ![5, 13, 15, 25].includes(m.level)
  )
    return
  const c = sky.c,
    f = sky.f,
    t = (S.t - S.openedAt) % 6
  if (t > 4.9) return
  const blue = '#70edff',
    rose = '#ff94dc',
    purple = '#dfa0ff'
  const [a, b] = m.sources
  function ray(start, end, color, begin, duration) {
    if (t < begin) return
    const u = clamp((t - begin) / duration, 0, 1),
      fade = Math.min(1, (4.9 - t) * 2)
    c.save()
    c.globalAlpha = 0.66 * fade
    c.strokeStyle = color
    c.lineWidth = f * 1.9
    c.beginPath()
    c.moveTo(...sky.xy(start))
    c.lineTo(...sky.xy(blend(start, end, u)))
    c.setLineDash([2, 7])
    c.stroke()
    c.shadowBlur = 9
    c.shadowColor = color
    for (let i = 0; i < 10; i++) {
      c.globalAlpha = fade * (1 - i / 10)
      c.fillStyle = i ? color : '#ffffff'
      c.beginPath()
      c.arc(...sky.xy(blend(start, end, Math.max(0, u - i * 0.023))), f * (4 - 0.3 * i), 0, tau)
      c.fill()
    }
    c.restore()
  }
  if (m.level === 5) {
    const s = m.goals[1]
    ray(a, s, blue, 0, 1.7)
    ray(a, [293, 363], blue, 1.91, 0.88)
    ray([293, 363], s, blue, 2.79, 1.05)
  } else if (m.level === 13) {
    ray(a, m.goals[0], blue, 0.15, 1.8)
    ray(b, m.goals[1], rose, 1.56, 1.8)
  } else if (m.level === 15) {
    const mix = [523, 299]
    ray(a, mix, blue, 0, 2.4)
    ray(b, mix, rose, 0.4, 2)
    ray(mix, m.goals[2], purple, 2.4, 1)
  } else {
    ray(b, m.arches[1], rose, 0, 1.5)
    const x = sky.xy(m.arches[0]),
      y = sky.xy(m.arches[1])
    if (t > 1.4 && t < 2.9)
      for (let p of [x, y]) {
        c.save()
        c.strokeStyle = rose
        c.globalAlpha = 1 - (t - 1.4) / 1.5
        c.beginPath()
        c.arc(...p, f * (20 + (t - 1.4) * 29), 0, tau)
        c.stroke()
        c.restore()
      }
    ray(m.arches[0], m.goals[0], rose, 2.15, 1.43)
  }
}
