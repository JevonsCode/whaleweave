// Local space is a 640-unit adult humpback, its rostrum facing +X.
// Curves are rigged to a travelling wave. The flippers roll about their roots.
const TAU = Math.PI * 2
function gradient(g, stops) {
  for (const [t, c] of stops) g.addColorStop(t, c)
  return g
}
function linear(c, x, y, u, v, ...stops) {
  return gradient(c.createLinearGradient(x, y, u, v), stops)
}
function glow(c, x, y, r, ...stops) {
  return gradient(c.createRadialGradient(x, y, 0, x, y, r), stops)
}
function fill(c, path, color) {
  c.fillStyle = color
  c.fill(path)
}
function stroke(c, path, color, width) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(path)
}
function dot(c, x, y, r, col) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
function shape(...rows) {
  const p = new Path2D()
  for (const a of rows) {
    if (a.length === 2) p.moveTo(...a)
    else if (a.length === 4) p.quadraticCurveTo(...a)
    else p.bezierCurveTo(...a)
  }
  return p
}
function glint(c, x, y, r, col) {
  const w = 0.75 * r
  const p = shape([x - w, y], [x, y, x, y - r], [x, y, x + w, y], [x, y, x, y + r], [x, y, x - w, y])
  fill(c, p, col)
}
function lobe(c, hue, side, phase, variant) {
  const far = side < 0
  const u = Math.sin(phase + (far ? 0.78 : 0))
  c.save()
  c.translate(far ? 101 : 115, far ? -57 : 43)
  c.scale(far ? 0.98 : 1, side * (far ? 0.97 : 1) * (0.94 + 0.13 * Math.cos(phase + 0.8)))
  c.rotate(0.095 * u + (far ? -0.045 : 0))
  // The near flipper shows its brilliant ventral face at the tip.
  const p = shape(
    [7, -5],
    [26, 18, -2, 53, -31, 73],
    [-38, 78, -39, 74, -47, 80],
    [-69, 95, -69, 88, -81, 99],
    [-115, 117, -116, 109, -137, 120],
    [-167, 128, -204, 144, -224, 141],
    [-235, 139, -222, 132, -212, 128],
    [-115, 84, -120, 72, -64, 9],
    [-38, -17, -19, -19, 7, -5],
  )
  p.closePath()
  stroke(c, p, '#76dbff36', 11)
  fill(
    c,
    p,
    linear(
      c,
      -88,
      31,
      -54,
      96,
      [0, `hsl(${hue + 38} 70% 25%)`],
      [0.31, `hsl(${hue + 28} 75% 50%)`],
      [0.59, `hsl(${hue + 6} 94% 71%)`],
      [0.82, '#d7feff'],
      [1, '#fffcd9'],
    ),
  )
  c.save()
  c.clip(p)
  const g = glow(
    c,
    -13,
    5,
    160,
    [0, `hsl(${hue + 44} 67% 18%)`],
    [0.27, `hsl(${hue + 42} 87% 21%/.78)`],
    [1, '#c6feff00'],
  )
  fill(c, p, g)
  fill(c, shape([-22, 24], [-74, 84, -154, 112, -217, 134], [-92, 76, -111, 41, -22, 24]), '#77f3ff33')
  for (let k = 0; k < 7; k++) {
    stroke(
      c,
      shape([-27 - 3 * k, 35 + k * 2], [-72 - 6 * k, 69 + 6 * k, -125 - 5 * k, 103 + 4 * k, -228, 139]),
      k % 3 === 0 ? '#4386b950' : '#f7fdff75',
      k % 2 === 1 ? 1 : 2,
    )
  }
  fill(c, shape([-4, 51], [-62, 100, -95, 102, -140, 123], [-64, 104, -12, 73, 7, 44]), '#fffff0a0')
  if (far) fill(c, p, `hsl(${hue + 28} 80% 35%/.32)`)
  c.restore()
  stroke(
    c,
    p,
    linear(c, 6, 0, -203, 150, [0, '#bdfaff00'], [0.29, '#4caccc88'], [0.7, '#d0fbff'], [1, '#ffeec7']),
    2.85,
  )
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    const x = -21 - 136 * t,
      y = 28 + 111 * t - 20 * t * t + 7 * Math.sin(i + variant)
    dot(c, x, y, i % 3 === 0 ? 3 : 1.5, i % 3 === 0 ? '#ffdda6' : '#88fffa')
  }
  c.restore()
}

const constellations = [
  [
    [-138, -8],
    [-90, -4],
    [-36, -35],
    [15, -19],
    [59, -41],
    [109, -24],
    [132, 0],
    [177, -18],
    [208, -7],
  ],
  [
    [-151, 0],
    [-82, -22],
    [-46, 2],
    [17, -30],
    [60, -3],
    [106, -46],
    [152, -14],
    [185, -31],
    [211, -13],
  ],
  [
    [-134, -5],
    [-77, -5],
    [-46, -32],
    [7, -21],
    [46, -42],
    [89, 1],
    [127, -21],
    [168, -6],
    [213, -19],
  ],
]
function seedParticles() {
  let n = 3119
  const rand = () => (n = Math.imul(n, 16807) >>> 0) / 4294967296
  return Array.from({ length: 150 }, () => [
    rand() * 430 - 170,
    rand() * 142 - 80,
    rand() ** 3 * 2.15 + 0.65,
    rand() * TAU,
  ])
}
const stars = seedParticles()
function chart(c, cy, t, variant) {
  const groups = constellations[variant]
  const p = new Path2D()
  for (const [x, y] of groups) p.lineTo(x, cy(x) + y)
  stroke(c, p, '#0035737a', 4)
  stroke(c, p, '#ffdb88bf', 1.65)
  for (const [x, y, r, off] of stars) {
    const tw = 0.7 + 0.24 * Math.sin(t * 2.82 + off)
    dot(c, x, cy(x) + y, r * tw, off > 4 ? '#fff6dfb8' : '#ccffffb0')
  }
  for (let i = 0; i < groups.length; i++) {
    const [x, d] = groups[i],
      y = cy(x) + d
    const lit = (i + variant) % 3 === 0
    const r = (lit ? 5.1 : 3.45) * (1 + 0.12 * Math.sin(2.82 * t - 1.88 * i))
    dot(c, x, y, r * 3.8, glow(c, x, y, r * 3.8, [0, '#fff2ae'], [0.21, '#fcbd4b75'], [1, '#fda75800']))
    if (lit) glint(c, x, y, r * 2.7, '#ffe4a8')
    dot(c, x, y, r, '#fff5c3')
  }
}

// Humpback tail, with the central cleft between its flukes.
const tail = [
  [-195, -14],
  [-230, -21, -247, -61, -289, -80],
  [-306, -89, -312, -97, -319, -98],
  [-327, -96, -311, -67, -307, -53],
  [-305, -41, -301, -43, -299, -34],
  [-297, -24, -291, -23, -288, -17],
  [-283, -10, -280, -9, -272, -2],
  [-279, 6, -287, 7, -291, 15],
  [-297, 19, -296, 27, -302, 31],
  [-311, 42, -307, 49, -312, 55],
  [-318, 73, -323, 88, -316, 91],
  [-291, 71, -277, 78, -256, 65],
  [-237, 56, -229, 33, -196, 19],
  [-178, 11, -175, -11, -195, -14],
]
function fan(c, cy, angle, phase, hue) {
  const base = -201
  c.save()
  c.translate(base, cy(base))
  c.rotate(angle)
  c.scale(1, 0.91 + 0.125 * Math.sin(phase - 1.8))
  c.translate(-base, 0)
  const p = shape(...tail)
  stroke(c, p, '#79f4fc25', 13)
  fill(
    c,
    p,
    linear(
      c,
      -320,
      0,
      -198,
      4,
      [0, '#fbfaff'],
      [0.14, `hsl(${hue} 93% 74%)`],
      [0.39, `hsl(${hue + 27} 79% 40%)`],
      [0.75, `hsl(${hue + 42} 78% 24%)`],
      [1, `hsl(${hue + 20} 88% 58%)`],
    ),
  )
  c.save()
  c.clip(p)
  for (const s of [-1, 1]) {
    const arc = shape(
      [-217, 3],
      [-253, 14 * s, -274, 68 * s, -321, 90 * s],
      [-271, 76 * s, -246, 35 * s, -217, 3],
    )
    fill(c, arc, '#77e6ffae')
    for (let i = 0; i < 6; i++) {
      const f = i / 5
      stroke(
        c,
        shape(
          [-211, 2 * s],
          [-270, 17 * s, -254 - 42 * f, (32 + 53 * f) * s, -290 - 33 * f, (16 + 79 * f) * s],
        ),
        '#b2f6ff78',
        1.15,
      )
      dot(c, -270 - 7 * i, (26 + 10 * i) * s, 1.8 + (i % 2), '#e2ffffd1')
    }
    glint(c, -281, 37 * s, 7, '#fff6dc')
  }
  c.restore()
  stroke(c, p, linear(c, -307, 0, -208, 0, [0, '#ffffff'], [0.67, '#68efff'], [1, '#38c3ff00']), 3.8)
  c.restore()
}

const body = [
  [-226, -10],
  [-185, -14, -144, -36, -118, -48],
  [-102, -56, -105, -58, -116, -63],
  [-104, -69, -87, -61, -76, -59],
  [-28, -66, 14, -93, 99, -90],
  [177, -89, 263, -77, 306, -34],
  [323, -17, 323, 4, 308, 21],
  [277, 61, 198, 82, 123, 86],
  [53, 91, -41, 70, -98, 47],
  [-141, 29, -182, 19, -215, 15],
  [-230, 10, -231, -5, -226, -10],
]
const mouth = [
  [183, 21],
  [233, 16, 291, 19, 319, -7],
]
const jaw = [
  [-162, 21],
  [-80, 30, 8, 33, 72, 17],
  [113, 7, 155, 16, 183, 21],
  [236, 26, 289, 15, 322, -12],
  [316, 38, 291, 98, 91, 108],
  [-60, 98, -114, 71, -162, 21],
]
function skin(c, hue, cy, bend, phase, t, variant) {
  const p = bend(body)
  const blue = (d, s, l, a = 1) => `hsl(${hue + d} ${s}% ${l}% / ${a})`
  const ice = blue(0, 94, 78)
  stroke(c, p, blue(2, 98, 65, 0.055), 22)
  stroke(c, p, blue(2, 98, 65, 0.12), 11)
  fill(
    c,
    p,
    linear(
      c,
      0,
      -90,
      0,
      83,
      [0, '#fdfffe'],
      [0.07, ice],
      [0.21, blue(23, 81, 57)],
      [0.44, blue(40, 82, 30)],
      [0.57, blue(42, 74, 24)],
      [0.74, blue(29, 80, 50)],
      [1, '#cffdfa'],
    ),
  )
  c.save()
  c.clip(p)
  // The arching arc of the back and its far rim catch caustic light.
  fill(c, p, glow(c, 220, -60, 180, [0, '#bafff466'], [0.53, '#5cb6fb26'], [1, '#4893ff00']))
  fill(c, p, glow(c, -159, 10, 120, [0, blue(21, 86, 42, 0.43)], [1, blue(16, 87, 49, 0)]))
  fill(
    c,
    bend([
      [-246, -4],
      [-139, -28, -85, -27, -33, -35],
      [91, -58, 173, -97, 279, -26],
      [232, -74, 104, -114, -27, -67],
      [-157, -49, -250, -24, -246, -4],
    ]),
    '#ccfff63b',
  )
  fill(
    c,
    bend([
      [-240, 0],
      [-154, 1, -125, -13, -100, -32],
      [-113, -20, -125, 6, -235, 8],
    ]),
    '#6cfbfc61',
  )
  fill(
    c,
    bend([
      [-91, -52],
      [-30, -51, 98, -86, 182, -66],
      [74, -88, 5, -63, -91, -52],
    ]),
    '#c1fcff69',
  )
  for (let i = 0; i < 4; i++) {
    const k = i * 3
    stroke(
      c,
      bend([
        [-220, 0],
        [-129, 4 - k, -91, -20 - k, -66, -17 - k],
        [-18, -20 - k, 42, 1 - k, 93, -4 - k],
      ]),
      '#8ae3ff38',
      1 + i * 0.43,
    )
  }
  stroke(
    c,
    bend([
      [-173, -25],
      [-127, -44, -108, -27, -84, -54],
    ]),
    '#c1fffd75',
    2,
  )
  chart(c, cy, t, variant)
  // Ventral pleats curve along the lower jaw, converging behind the eye.
  const belly = bend(jaw)
  fill(
    c,
    belly,
    linear(
      c,
      230,
      15,
      240,
      85,
      [0, '#9fdbed'],
      [0.28, '#f6fff8'],
      [0.55, '#ddfbff'],
      [0.89, '#85c9ef'],
      [1, '#e5ffff'],
    ),
  )
  c.save()
  c.clip(belly)
  for (let i = 0; i < 8; i++) {
    const y = i * 6.2
    stroke(
      c,
      bend([
        [50, 48 + i * 3],
        [118, 33 + y, 269, 52 + y, 322, -4 + y * 0.59],
      ]),
      '#2467a36b',
      1.6,
    )
    stroke(
      c,
      bend([
        [82, 46 + i * 3],
        [140, 34 + y, 258, 56 + y, 319, -1 + y * 0.59],
      ]),
      '#fffdfdd6',
      1.4,
    )
  }
  fill(
    c,
    belly,
    linear(
      c,
      -30,
      35,
      143,
      53,
      [0, blue(31, 78, 37, 0.25)],
      [0.72, blue(27, 75, 43, 0.65)],
      [1, '#2263a500'],
    ),
  )
  c.restore()
  stroke(c, bend(mouth), blue(39, 76, 24), 3.8)
  stroke(
    c,
    bend([
      [200, 25],
      [249, 28, 299, 11, 316, 5],
    ]),
    '#f3ffffc0',
    2.6,
  )
  // Short, irregular rows of rounded tubercles on the rostrum.
  for (let i = 0; i < 11; i++) {
    const x = 163 + i * 13,
      y = -47 + i * i * 0.26
    dot(c, x, y + cy(x), 3.4, '#3c79aa99')
    dot(c, x - 1, y - 2 + cy(x), 2.65, '#bbffffea')
    if (i % 2 === 0) dot(c, x + 4, y + 23 + cy(x), 1.65, '#7cf9ffb5')
  }
  stroke(
    c,
    bend([
      [174, -60],
      [236, -52, 273, -31, 306, -1],
    ]),
    '#c6fffb60',
    1.9,
  )
  const cx = 181,
    eyeY = 22 + cy(cx)
  c.save()
  c.translate(cx, eyeY)
  fill(c, shape([-28, -4], [-14, -13, 3, -12, 21, -5], [2, -6, -3, 15, -28, -4]), blue(38, 76, 21))
  dot(c, 0, 0, 11.3, '#0427528a')
  dot(c, 0, 1.4, 9.4, '#77dce1')
  dot(c, 0, 0, 8.8, '#060e29')
  dot(c, 1, 1, 5.6, '#f1aa4a')
  dot(c, 2, -0.8, 4.6, '#111932')
  dot(c, -1.1, -2.7, 2.7, 'white')
  stroke(c, shape([-14, 6], [-2, 16, 12, 7]), '#d1fcf7', 2.2)
  c.restore()
  c.restore()
  stroke(
    c,
    p,
    linear(c, -222, 0, 180, 0, [0, blue(0, 94, 80, 0)], [0.11, ice], [0.55, '#d7fff9'], [1, '#ccfcff']),
    2.85,
  )
  stroke(
    c,
    bend([
      [17, -81],
      [131, -101, 259, -81, 307, -31],
    ]),
    '#e3fff7a6',
    3,
  )
  lobe(c, hue, 1, phase, variant)
}
function renderWhale(ctx, x, y, angle, length, t, hue = 185, variant = 0) {
  if (!(length > 0)) return
  variant = ((Math.round(variant) % 3) + 3) % 3
  const phase = t * 2.82 + variant * 1.42
  // Sample adjacent spinal joints and use Hermite interpolation for the
  // transverse displacement. Each joint trails the previous by a phase lag.
  const dy = [],
    slopes = []
  for (let k = 0; k < 9; k++) {
    const f = (8 - k) / 8,
      a = phase - 4.75 * f
    dy[k] = Math.sin(a) * (2.4 + 67 * f ** 3.3) + Math.sin(phase + 0.6) * 2.3
  }
  for (let k = 0; k < 9; k++) slopes[k] = 0.5 * (dy[Math.min(8, k + 1)] - dy[Math.max(0, k - 1)])
  const cy = (x) => {
    const p = Math.max(0, Math.min(7.999, (x + 320) / 80)),
      i = Math.floor(p),
      q = p - i
    return (
      dy[i] +
      q * q * (3 - 2 * q) * (dy[i + 1] - dy[i]) +
      q * (1 - q) * ((1 - q) * slopes[i] - q * slopes[i + 1])
    )
  }
  function bend(rows) {
    const p = new Path2D()
    for (const [a, b, u, v, r, s] of rows) {
      if (!Number.isFinite(u)) p.moveTo(a, b + cy(a))
      else p.bezierCurveTo(a, b + cy(a), u, v + cy(u), r, s + cy(r))
    }
    return p
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(length / 640, length / 640)
  ctx.lineCap = ctx.lineJoin = 'round'
  const roll = Math.atan2(cy(-212) - cy(-277), 65)
  fan(ctx, cy, roll, phase, hue)
  lobe(ctx, hue, -1, phase, variant)
  skin(ctx, hue, cy, bend, phase, t, variant)
  ctx.restore()
}

// Cache distinct poses rather than resampling a frozen illustration. A whole
// swimming cycle repeats precisely. Heading and position are still subpixel.
const school = new Map()
const poses = 64
const sourceW = 726,
  sourceH = 484
const maxPixels = 9400000
let pixels = 0,
  nextBudget = 0,
  spent = 0
function pose(hue, variant, frame, width) {
  const prefix = hue + '-' + variant + '-' + width + '-'
  const key = prefix + frame
  if (school.has(key)) {
    const img = school.get(key)
    school.delete(key)
    school.set(key, img)
    return img
  }
  // New schools may arrive together. Reuse an adjacent pose for that tick
  // if the browser is still uploading the first textures.
  const now = performance.now()
  if (now >= nextBudget) {
    nextBudget = now + 13
    spent = 0
  }
  if (spent > 3.8)
    for (let d = 1; d <= 6; d++) {
      const other =
        school.get(prefix + ((frame - d + poses) % poses)) || school.get(prefix + ((frame + d) % poses))
      if (other) return other
    }
  const height = Math.round((width * sourceH) / sourceW)
  while (pixels + width * height > maxPixels && school.size) {
    const oldest = school.keys().next().value
    const img = school.get(oldest)
    pixels -= img.width * img.height
    school.delete(oldest)
    if (img.close) img.close()
    else img.width = 0
  }
  const canvas =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(width, height)
      : document.createElement('canvas')
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const c = canvas.getContext('2d')
  renderWhale(
    c,
    width / 2,
    height / 2,
    0,
    (width * 640) / sourceW,
    ((TAU * frame) / poses - variant * 1.42) / 2.82,
    hue,
    variant,
  )
  const bmp = canvas.transferToImageBitmap?.() || canvas
  school.set(key, bmp)
  pixels += width * height
  spent += performance.now() - now
  return bmp
}
export function drawWhale(ctx, x, y, angle, length, t, hue = 185, variant = 0) {
  if (!(length > 0)) return
  variant = ((Math.round(variant) % 3) + 3) % 3
  if (hue >= 300 && hue <= 335) hue -= 19
  if (length > 260 || (typeof document === 'undefined' && typeof OffscreenCanvas === 'undefined')) {
    renderWhale(ctx, x, y, angle, length, t, hue, variant)
    return
  }
  const frame = (poses + Math.round((((t * 2.82 + variant * 1.42) % TAU) * poses) / TAU)) % poses
  const width = 268
  const img = pose(Math.round(hue), variant, frame, width)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  const w = (length * sourceW) / 640,
    h = (length * sourceH) / 640
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  ctx.restore()
}
