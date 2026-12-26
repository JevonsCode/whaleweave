// Coordinates in the star chart are independent of orientation and DPI.
export const W = 1000,
  H = 500,
  BLUE = 1,
  ROSE = 2
export const worlds = ['night', 'dusk', 'jade']
export const seas = ['初醒之海', '双月回廊', '森海彼岸']
export const titles = [
  '第一声鲸歌',
  '潮起时',
  '余光接力',
  '分岔的河',
  '南十字',
  '交汇之季',
  '暗礁来信',
  '云间航线',
  '潮汐低语',
  '穿针引线',
  '星落如雨',
  '灯塔守夜人',
  '玫瑰潮汐',
  '各自的光',
  '银河染坊',
  '紫罗兰之心',
  '折返的风',
  '远岸花火',
  '双生星带',
  '合流处',
  '交错的帆',
  '长夜飞行',
  '两片星河',
  '重逢之约',
  '森林之门',
  '树与倒影',
  '遥远的回声',
  '鲸群来访',
  '云中拱桥',
  '遗落的环',
  '荧光森林',
  '向晚的风',
  '星海信使',
  '万物的呼吸',
  '绕月的群鲸',
  '我们织成的海',
]
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const blend = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export const total = (pts) => pts.reduce((n, p, i) => (i ? n + dist(pts[i - 1], p) : 0), 0)
export const day = () => {
  const d = new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}
export const chaptersOf = (l) => (l < 5 ? 1 : l <= 12 ? 2 : l <= 20 ? 2 : 3)
export const reach = 36,
  link = 25
const catalog = [
  [
    [295, 183],
    [497, 104],
    [695, 240],
    [855, 168],
  ],
  [
    [165, 119],
    [426, 208],
    [648, 399],
    [800, 190],
    [550, 70],
  ],
  [
    [325, 122],
    [555, 308],
    [779, 130],
    [870, 322],
  ],
  [
    [252, 128],
    [480, 226],
    [633, 64],
    [853, 202],
    [615, 417],
    [306, 387],
  ],
  [
    [336, 120],
    [505, 252],
    [681, 92],
    [530, 416],
    [777, 355],
  ],
  [
    [314, 79],
    [545, 170],
    [721, 122],
    [815, 323],
    [512, 401],
    [337, 282],
  ],
  [
    [185, 117],
    [398, 184],
    [672, 100],
    [805, 225],
    [742, 402],
    [408, 378],
  ],
  [
    [216, 294],
    [315, 99],
    [522, 59],
    [784, 126],
    [811, 350],
    [571, 428],
    [417, 298],
  ],
  [
    [204, 82],
    [490, 163],
    [657, 60],
    [826, 229],
    [587, 324],
    [326, 239],
    [490, 446],
  ],
  [
    [197, 201],
    [414, 61],
    [460, 295],
    [685, 153],
    [810, 370],
    [641, 420],
    [316, 370],
  ],
  [
    [210, 119],
    [386, 224],
    [569, 117],
    [800, 87],
    [690, 285],
    [426, 408],
    [239, 359],
  ],
  [
    [222, 235],
    [357, 65],
    [538, 205],
    [660, 78],
    [803, 284],
    [640, 405],
    [372, 343],
    [536, 441],
  ],
]
// First legs used in the mixing and forest demonstrations.
const landmarks = {
  15: [
    [781, 237],
    [635, 405],
    [440, 232],
    [330, 400],
    [224, 239],
    [264, 88],
    [609, 112],
  ],
  31: [
    [785, 229],
    [637, 89],
    [436, 304],
    [328, 96],
    [228, 226],
    [266, 427],
    [605, 418],
  ],
  36: [
    [237, 436],
    [369, 151],
    [476, 329],
    [681, 427],
    [804, 248],
    [699, 68],
    [514, 167],
    [277, 321],
  ],
}
// Authored constellations for the two-light seas. In each row the first
// pair are the springs, then (in the last sea) the linked gates, then stars.
// Their order matters: the third and sixth stars become mixing points,
// the first and seventh can turn into two-whale relay stations.
const tides = [
  // 13–16. Two clean arcs introduce each color before the first crossing.
  [
    [90, 155],
    [910, 345],
    [300, 90],
    [700, 410],
    [500, 170],
    [500, 330],
    [710, 100],
    [290, 400],
  ],
  [
    [345, 75],
    [655, 425],
    [160, 155],
    [840, 345],
    [210, 320],
    [790, 180],
    [420, 415],
    [580, 85],
  ],
  [
    [110, 250],
    [890, 250],
    [230, 100],
    [770, 400],
    [500, 245],
    [615, 320],
    [385, 175],
    [500, 435],
    [500, 65],
  ],
  [
    [500, 70],
    [500, 430],
    [270, 105],
    [730, 395],
    [500, 250],
    [865, 250],
    [135, 250],
    [325, 350],
    [675, 150],
  ],
  // 17–20. Fold back, fan out, braid the two lanes, meet in the middle.
  [
    [900, 80],
    [915, 405],
    [510, 250],
    [690, 415],
    [160, 250],
    [345, 390],
    [700, 80],
    [120, 430],
    [335, 100],
    [100, 75],
  ],
  [
    [130, 370],
    [625, 420],
    [355, 320],
    [880, 340],
    [490, 170],
    [700, 215],
    [120, 95],
    [320, 75],
    [870, 70],
  ],
  [
    [310, 250],
    [690, 250],
    [125, 250],
    [280, 405],
    [500, 250],
    [825, 415],
    [195, 85],
    [450, 430],
    [675, 70],
    [890, 200],
  ],
  [
    [85, 275],
    [680, 80],
    [285, 150],
    [845, 175],
    [485, 250],
    [910, 335],
    [240, 405],
    [700, 385],
    [465, 70],
    [470, 430],
  ],
  // 21–24. Cross sails, a long return, twin islands and a broken ring.
  [
    [320, 80],
    [605, 95],
    [155, 275],
    [805, 325],
    [375, 360],
    [670, 240],
    [910, 100],
    [550, 420],
    [465, 210],
    [115, 435],
  ],
  [
    [115, 85],
    [120, 415],
    [465, 385],
    [290, 235],
    [770, 250],
    [675, 405],
    [490, 105],
    [910, 85],
    [890, 410],
    [670, 95],
  ],
  [
    [165, 250],
    [870, 230],
    [300, 90],
    [735, 410],
    [305, 415],
    [740, 75],
    [490, 240],
    [580, 400],
    [100, 80],
    [910, 410],
  ],
  [
    [485, 245],
    [910, 250],
    [155, 255],
    [700, 80],
    [360, 90],
    [695, 420],
    [505, 435],
    [735, 250],
    [105, 425],
    [265, 365],
  ],
]
const straits = [
  // 25–28. Nearby entrances, reflected shores, an echo across the chart,
  // then two springs feeding outward through opposite gates.
  [
    [95, 95],
    [905, 405],
    [95, 300],
    [905, 200],
    [495, 240],
    [715, 390],
    [290, 290],
    [300, 430],
    [700, 65],
    [715, 205],
    [285, 95],
  ],
  [
    [290, 65],
    [740, 65],
    [110, 250],
    [890, 250],
    [300, 405],
    [700, 405],
    [500, 250],
    [725, 235],
    [275, 235],
    [500, 85],
    [500, 420],
  ],
  [
    [105, 140],
    [100, 385],
    [300, 250],
    [880, 250],
    [495, 245],
    [710, 370],
    [855, 70],
    [335, 415],
    [325, 75],
    [655, 120],
    [900, 430],
    [535, 420],
  ],
  [
    [415, 90],
    [580, 400],
    [120, 150],
    [885, 355],
    [315, 280],
    [745, 120],
    [560, 205],
    [155, 415],
    [890, 100],
    [755, 245],
    [410, 435],
  ],
  // 29–32. Arch, crescent, branching corridors and cross-winds.
  [
    [130, 340],
    [860, 320],
    [295, 385],
    [705, 355],
    [275, 175],
    [735, 150],
    [500, 80],
    [910, 70],
    [90, 85],
    [500, 280],
    [490, 440],
  ],
  [
    [495, 70],
    [490, 435],
    [320, 240],
    [885, 230],
    [155, 260],
    [285, 415],
    [695, 250],
    [710, 410],
    [290, 65],
    [710, 85],
    [480, 235],
    [900, 430],
  ],
  [
    [280, 240],
    [910, 420],
    [130, 90],
    [735, 255],
    [120, 430],
    [550, 410],
    [440, 250],
    [910, 80],
    [320, 80],
    [530, 80],
    [905, 250],
    [315, 415],
  ],
  [
    [105, 215],
    [715, 340],
    [275, 295],
    [815, 100],
    [430, 165],
    [560, 275],
    [315, 95],
    [880, 415],
    [110, 415],
    [890, 245],
    [420, 415],
    [610, 75],
  ],
  // 33–36. A distant bridge, a narrow waist, an orbit and a final fan.
  [
    [225, 420],
    [835, 245],
    [290, 125],
    [690, 400],
    [455, 235],
    [650, 155],
    [110, 90],
    [455, 425],
    [850, 75],
    [880, 425],
    [130, 265],
  ],
  [
    [375, 265],
    [625, 245],
    [110, 275],
    [910, 225],
    [195, 80],
    [815, 420],
    [515, 80],
    [230, 425],
    [655, 80],
    [490, 430],
    [85, 435],
    [870, 65],
  ],
  [
    [865, 210],
    [390, 115],
    [570, 105],
    [340, 395],
    [180, 320],
    [730, 110],
    [500, 265],
    [875, 400],
    [95, 140],
    [665, 370],
    [510, 435],
    [295, 240],
  ],
  [
    [475, 410],
    [665, 410],
    [135, 405],
    [890, 235],
    [290, 330],
    [725, 205],
    [490, 240],
    [910, 420],
    [105, 185],
    [500, 65],
    [715, 65],
    [285, 90],
  ],
]
const reefSites = [
  [490, 250],
  [340, 256],
  [620, 226],
  [690, 278],
  [520, 355],
  [452, 152],
  [311, 357],
  [732, 160],
  [278, 161],
  [613, 325],
  [404, 310],
  [211, 243],
  [799, 204],
  [530, 83],
  [513, 419],
  [815, 340],
]
// Stagger candidate positions to leave channels between reefs.
const reefLanes = Array.from({ length: 119 }, (_, i) => [
  104 + (i % 17) * 48 + (i % 2) * 14,
  84 + Math.floor(i / 17) * 55,
])
const halo = (p, i) => [p[0], p[1], i]
export function chart(lvl, part = 0, daily = 0) {
  const seed = (daily || lvl * 743) + part * 71
  const count = daily ? 3 : chaptersOf(lvl)
  const theme = daily ? daily % 3 : Math.floor((lvl - 1) / 12)
  const level = daily ? 25 + (daily % 12) : lvl
  const first = level === 1,
    dual = level >= 13
  const portal = level >= 25
  // The first sea and three recorded introductory scenes keep their coordinates.
  const landmark = !daily && part === 0 && landmarks[level]
  const authored = dual && !landmark
  const sources = [],
    arches = []
  let points
  if (authored) {
    const bank = portal ? straits : tides
    const index = (level - 13 + [0, 5, 9][part]) % bank.length
    // Later legs approach a different constellation from a new direction.
    const flipX = daily ? seed % 2 : part === 1,
      flipY = daily ? Math.floor(seed / 7) % 2 : part === 2
    const layout = bank[index].map(([x, y], i) => {
      const dx = part || daily ? Math.round(Math.cos(seed + 11 * i) * 9) : 0
      const dy = part || daily ? Math.round(Math.sin(seed - 8 * i) * 9) : 0
      return [(flipX ? W - x : x) + dx, (flipY ? H - y : y) + dy]
    })
    const springs = layout.splice(0, 2)
    if (portal) arches.push(...layout.splice(0, 2))
    // On the final leg, cast off from the old gates and use the springs
    // as a shortcut when the distance is worth the detour.
    if (portal && part === 2 && dist(...springs) > 450) {
      const exits = arches.splice(0, 2, ...springs)
      springs.splice(0, 2, ...exits)
    }
    if (part === 1) {
      springs.reverse()
      arches.reverse()
    }
    sources.push([...springs[0], BLUE], [...springs[1], ROSE])
    const offset = daily ? (part + Math.floor(daily / 13)) % layout.length : part
    points = layout.slice(offset).concat(layout.slice(0, offset))
  } else {
    const initial = level <= 12 && part === 0
    points =
      landmark ||
      catalog[initial ? level - 1 : 4 + (seed % 8)].map(([x, y], i) => {
        if (initial) return [x, y]
        const a = (x - 500) * (seed % 2 ? -1 : 1) + 500
        const b = seed % 3 === 0 ? 500 - y : y
        return [
          Math.round(clamp(a + Math.cos(seed + i * 11) * 19, 160, 842)),
          Math.round(clamp(b + Math.sin(seed - i * 8) * 18, 54, 446)),
        ]
      })
    sources.push([90, first ? 312 : dual ? 120 : 280, BLUE])
    if (dual) sources.push([903, 376, ROSE])
    if (portal) arches.push([84, 395], [915, 85])
  }
  const goals = points.map((p, i) => {
    let type = 'gold'
    if (dual) type = i % 2 === 0 ? 'blue' : 'rose'
    if (level >= 15 && (i === 2 || (level >= 20 && i === 5))) type = 'mix'
    if (
      (level >= 5 && !dual && i === 1) ||
      (level >= 9 && !dual && i === 4) ||
      (level >= 17 && i === 0) ||
      (level >= 29 && i === 6)
    )
      type = 'twin'
    return halo(p, type)
  })
  const rocks = []
  const avoid = [...sources, ...goals, ...arches]
  const sites = authored ? reefLanes : reefSites
  const select = (d) => {
    for (let i = 0; i < sites.length; i++) {
      const a = sites[(seed + i * (authored ? 37 : 7)) % sites.length]
      if (avoid.every((b) => dist(a, b) > d) && (!authored || rocks.every((r) => dist(a, r) > 134))) {
        avoid.push(a)
        return a
      }
    }
  }

  if (level >= 7 && level !== 13 && level !== 15) {
    const k = level < 10 ? 1 : level < 21 ? 2 : level < 31 ? 3 : 4
    for (let i = 0; i < k; i++) {
      const a = (authored && select(112)) || select(97)
      if (a) rocks.push([...a, i % 2 ? 42 : 48])
    }
  }
  const breath = first
    ? 1290
    : level === 2
      ? 1020
      : level < 5
        ? 540
        : level < 8
          ? 490
          : level < 13
            ? 466
            : level < 15
              ? 525
              : level < 21
                ? 470
                : level < 28
                  ? 425
                  : 395
  const par = first
    ? 1
    : level === 2
      ? 2
      : level < 5
        ? 3
        : level < 8
          ? 4
          : level < 12
            ? 5
            : level < 15
              ? 6
              : level < 18
                ? 8
                : level < 25
                  ? 9
                  : 10
  return { theme, level, part, count, sources, goals, rocks, arches, breath, par }
}
export function free(season = 0) {
  return {
    theme: season,
    level: 0,
    part: 0,
    count: 1,
    sources: [],
    rocks: [],
    arches: [],
    goals: [],
    breath: 4200,
    par: 0,
  }
}
// Stroke normalization. Cap steps at ten units so fast pointer events cannot skip reefs or intersections.
export function stroke(map, input, start = 0) {
  let pts = [],
    ds = [],
    length = 0,
    blocked = false,
    short = false
  if (!input.length) return null
  for (const raw of input) {
    const x = clamp(raw[0], 0, W),
      y = clamp(raw[1], 0, H)
    const a = pts.at(-1) || [x, y]
    const d = dist(a, [x, y])
    if (pts.length && d < 2) continue
    const steps = Math.max(1, Math.ceil(d / 9))
    for (let i = 1; i <= steps; i++) {
      const p = blend(a, [x, y], i / steps)
      if (map.rocks.some((r) => dist(p, r) < r[2] - 3)) {
        blocked = true
        break
      }
      if (length + d / steps > map.breath) {
        short = true
        break
      }
      length += d / steps
      pts.push(p)
      ds.push(length)
    }
    if (blocked || short) break
  }
  return length < 4 ? null : { pts, ds, length, start, blocked, short }
}
export function posAt(r, len) {
  let a = 0,
    b = r.pts.length - 1
  len = clamp(len, 0, r.length)
  while (b > a + 1) {
    let m = (a + b) >> 1
    if (r.ds[m] > len) b = m
    else a = m
  }
  return blend(r.pts[a], r.pts[b], (len - r.ds[a]) / (r.ds[b] - r.ds[a] || 1))
}
export const speed = 275
// Solve the first arrival of each color along directed trails. A newly drawn
// crossing can wake an earlier route, but can never illuminate its upstream tail.
export function weave(map, routes) {
  const nodes = [],
    bins = new Map(),
    port = [[], []],
    edges = [],
    hits = map.goals.map(() => []),
    junctions = []
  const addEdge = (a, b, d = 0) => edges[a].push([b, d])
  for (let [ri, r] of routes.entries()) {
    const offset = nodes.length
    r.nodes = []
    for (let [i, p] of r.pts.entries()) {
      const index = nodes.length
      const n = { index, p, ri, i, at: r.start + r.ds[i] / speed, blue: Infinity, rose: Infinity }
      nodes.push(n)
      r.nodes.push(n)
      edges.push([])
      if (i > 0 && map.level) addEdge(index - 1, index, (r.ds[i] - r.ds[i - 1]) / speed)
      // In free drawing the light is intrinsic. Thin only the intersection
      // samples, leaving the recorded line and the whale's gait intact.
      if (map.level === 0) {
        n.blue = n.at
        if (i % 2 && i < r.pts.length - 1) continue
      }
      const bucket = Math.floor(p[0] / link) + 64 * Math.floor(p[1] / link)
      const near = new Map()
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -64; dy <= 64; dy += 64) {
          const set = bins.get(bucket + dx + dy)
          if (set)
            for (let j of set) {
              if (j >= offset) continue
              const m = nodes[j],
                d = dist(m.p, p)
              if (d <= link && (!near.has(m.ri) || near.get(m.ri).d > d)) near.set(m.ri, { j, d })
            }
        }
      for (let { j } of near.values()) {
        if (map.level) {
          addEdge(j, index, 0.09)
          addEdge(index, j, 0.09)
        }
        if (!junctions.some((q) => dist(q.p, p) < 62)) junctions.push({ p, index, j })
      }
      if (!bins.has(bucket)) bins.set(bucket, [])
      bins.get(bucket).push(index)
      map.arches.forEach((a, k) => {
        if (dist(p, a) < 42) port[k].push(index)
      })
      map.goals.forEach((g, k) => {
        if (dist(p, g) < reach) hits[k].push(index)
      })
    }
  }
  // Use an exit per direction. Dense spirals at the two gates should
  // never build a quadratic number of edges across the chart.
  if (port[0].length && port[1].length) {
    for (let k = 0; k < 2; k++) {
      const exit = nodes.length
      nodes.push({ index: exit, at: -Infinity, blue: Infinity, rose: Infinity })
      edges.push([])
      for (let i of port[k]) addEdge(i, exit, 0.28)
      for (let i of port[1 - k]) addEdge(exit, i)
    }
  }
  if (map.level)
    for (let color of ['blue', 'rose']) {
      const queue = []
      for (let n of nodes) {
        if (!n.p) continue
        if (map.sources.some((a) => a[2] === (color === 'blue' ? 1 : 2) && dist(a, n.p) < 54)) {
          n[color] = n.at
          queue.push(n.index)
        }
      }
      for (let head = 0; head < queue.length; head++) {
        const i = queue[head],
          n = nodes[i]
        for (let [j, delay] of edges[i]) {
          const d = nodes[j],
            time = Math.max(d.at, n[color] + delay)
          if (d[color] > time + 0.00001) {
            d[color] = time
            queue.push(j)
          }
        }
      }
    }
  const stars = map.goals.map(([x, y, type], k) => {
    const times = new Map()
    for (let i of hits[k]) {
      const n = nodes[i]
      const t =
        type === 'blue'
          ? n.blue
          : type === 'rose'
            ? n.rose
            : type === 'mix'
              ? Math.max(n.blue, n.rose)
              : Math.min(n.blue, n.rose)
      times.set(n.ri, Math.min(times.get(n.ri) ?? Infinity, t))
    }
    const arrivals = [...times.values()].filter(Number.isFinite).sort((a, b) => a - b)
    return { x, y, type, first: arrivals[0] ?? Infinity, at: arrivals[type === 'twin' ? 1 : 0] ?? Infinity }
  })
  const gates = port.map((ids) => {
    const blue = Math.min(...ids.map((i) => nodes[i].blue)),
      rose = Math.min(...ids.map((i) => nodes[i].rose))
    return { blue, rose }
  })
  if (gates.length > 1)
    for (const c of ['blue', 'rose']) {
      const t = Math.min(gates[0][c], gates[1][c]) + 0.28
      gates.forEach((g) => (g[c] = Math.min(g[c], t)))
    }
  for (const j of junctions) {
    const a = nodes[j.index],
      b = nodes[j.j]
    j.at = Math.max(Math.min(a.blue, a.rose), Math.min(b.blue, b.rose))
  }
  return { stars, gates, junctions }
}
export const lit = (n, t) => +!!(n.blue <= t) + 2 * !!(n.rose <= t)
export function grade(map, n) {
  return n <= map.par ? 3 : n <= map.par + 3 ? 2 : 1
}
export function pointsFor(map, rs) {
  const length = rs.reduce((m, r) => m + r.length, 0)
  return Math.max(
    100,
    Math.round(1200 + map.goals.length * 110 + map.par * 120 - rs.length * 90 - length * 0.19),
  )
}
// A bounded, self-contained postcard. Links hold only the shape of a drawing.
const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
export function pack(routes) {
  return routes
    .slice(-18)
    .map((r) => {
      let word = '',
        steps = Math.max(1, Math.ceil(r.length / 24))
      for (let i = 0; i <= steps; i++) {
        const [x, y] = posAt(r, (r.length * i) / steps)
        word += chars[Math.round(x / 16)] + chars[Math.round(y / 8)]
      }
      return word
    })
    .join('.')
}
export function unpack(code) {
  if (!code || code.length > 7200 || !/^[0-9a-zA-Z._-]+$/.test(code)) return []
  return code
    .split('.')
    .slice(0, 18)
    .map((s) => {
      let path = []
      for (let i = 0; i + 1 < s.length && i < 360; i += 2)
        path.push([chars.indexOf(s[i]) * 16, chars.indexOf(s[i + 1]) * 8])
      // Remove small quantization steps from curved lettering. Leave real
      // corners and endpoints fixed so intersecting end points still meet.
      if (path.length > 5)
        for (let pass = 0; pass < 2; pass++) {
          path = path.map((p, i) => {
            const a = path[i - 1],
              b = path[i + 1]
            if (!a || !b) return p
            const turn =
              ((p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])) /
              (dist(a, p) * dist(b, p) || 1)
            return turn < 0.24 ? p : blend(p, blend(a, b, 0.5), 0.62)
          })
        }
      return path
    })
    .filter((p) => p.length > 1)
}
// Do not let a nearby spring steal the beginning of an intended relay.
// The original contact may already be carrying a mixture of both colors.
export function penOrigin(map, routes, p) {
  const source = map.sources.find((a) => dist(p, a) < 59)
  if (!source || routes.some((r) => r.pts.some((q) => dist(p, q) <= link))) return p
  return source.slice(0, 2)
}
// Preserve both ends and the most important bends of every stroke when a
// freehand drawing needs a lower-resolution copy for a printable QR code.
export function printLink(link) {
  if (!link || link.length <= 520) return link
  const match = link.match(/^(.*?#sea[012]=)([0-9a-zA-Z_.-]+)(~\d{2,5})?$/)
  if (!match) return link
  const lines = match[2].split('.').map((s) => s.match(/../g) || [])
  const keep = lines.map((a) => new Set([0, a.length - 1]))
  const xy = (pair) => [chars.indexOf(pair[0]) * 16, chars.indexOf(pair[1]) * 8]
  const segments = []
  const split = (n, i, j) => {
    if (j - i < 2) return
    const a = xy(lines[n][i]),
      b = xy(lines[n][j]),
      d = dist(a, b) ** 2 || 1
    let largest = -1,
      index = i
    for (let k = i + 1; k < j; k++) {
      const p = xy(lines[n][k])
      const f = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / d, 0, 1)
      const error = dist(p, blend(a, b, f))
      if (error > largest) {
        largest = error
        index = k
      }
    }
    segments.push({ n, i, j, index, largest })
  }
  lines.forEach((a, n) => split(n, 0, a.length - 1))
  const max = Math.floor((404 - match[1].length - (match[3]?.length || 0) - lines.length) / 2)
  for (let k = lines.length * 2; k < max && segments.length; k++) {
    segments.sort((a, b) => a.largest - b.largest)
    const { n, i, j, index, largest } = segments.pop()
    if (largest < 2) break
    keep[n].add(index)
    split(n, i, index)
    split(n, index, j)
  }
  return (
    match[1] + lines.map((a, n) => a.filter((p, i) => keep[n].has(i)).join('')).join('.') + (match[3] || '')
  )
}
