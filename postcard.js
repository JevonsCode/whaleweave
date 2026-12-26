import { printLink } from './ocean.js'
import { worlds, seas, titles, speed } from './ocean.js'
import { Sky } from './sky.js'
import { drawWhale } from './whale.js'
import { encode } from './vendor/uqr-0.1.3.js'

const gold = '#ffe4a7'
const inks = ['#71efff', '#ff9fd8', '#75ffd1']
function image(name) {
  return new Promise((resolve, reject) => {
    const art = new Image()
    art.onload = () => resolve(art)
    art.onerror = () => reject(new Error('星图素材加载失败 ' + name))
    art.src = new URL('./assets/' + name, import.meta.url).href
  })
}

function sparkle(c, x, y, r, color) {
  c.save()
  c.translate(x, y)
  c.scale(0.77, 1)
  c.beginPath()
  c.moveTo(0, -r)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(r * 0.09, -r * 0.09, r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fillStyle = color
  c.fill()
  c.restore()
}

function halo(c, x, y, radius, color) {
  const tint = c.createRadialGradient(x, y, 0, x, y, radius)
  tint.addColorStop(0, color + 'b0')
  tint.addColorStop(0.23, color + '64')
  tint.addColorStop(1, color + '00')
  c.fillStyle = tint
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

function rule(c, x, y, length) {
  c.strokeStyle = '#ffe1a99c'
  c.lineWidth = 1.25
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + length, y)
  c.stroke()
}

function text(c, value, x, y, size, color, width, font = 'Sea, STSong, "Songti SC", SimSun, serif') {
  c.fillStyle = color
  // Use a system face when the display font loses strokes at postcard scale.
  if (/[初回森亮]/.test(value)) font = '"STSong", "Songti SC", SimSun, "Noto Serif CJK SC", serif'
  c.font = size + 'px ' + font
  c.fillText(value, x, y, width)
}

// Keep the real trail painter but decouple its coordinates from screen DPI.
// The game rotates its drawing surface for phones; preserve hand lettering there.
class PrintSky extends Sky {
  size() {
    this.w = this.canvas.width = 900
    this.h = this.canvas.height = 1200
    this.c.lineJoin = this.c.lineCap = 'round'
    this.c.imageSmoothingQuality = 'high'
    this.f = 1.45
  }
  xy([x, y]) {
    return [450 + (x - 500) * 0.73, 709 + (y - 250) * 0.73]
  }
  fitDrawing(routes, tall) {
    const ratio = innerWidth / innerHeight
    const project = tall
      ? ([x, y]) => [((y * 1.8) / 0.595) * ratio, -x]
      : ([x, y]) => [((x * 0.865) / 1.22) * ratio, y]
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity
    for (const route of routes)
      for (const p of route.pts) {
        const [x, y] = project(p)
        x0 = Math.min(x, x0)
        x1 = Math.max(x, x1)
        y0 = Math.min(y, y0)
        y1 = Math.max(y, y1)
      }
    const k = Math.min(686 / (x1 - x0), 342 / (y1 - y0), 2.8)
    this.xy = (p) => {
      const [x, y] = project(p)
      return [450 + (x - (x0 + x1) / 2) * k, 712 + (y - (y0 + y1) / 2) * k]
    }
  }
  drawChart(map, routes, net, t) {
    const c = this.c
    for (const route of routes) this.trail(route, t)
    for (const cross of net.junctions) {
      if (cross.at <= t) sparkle(c, ...this.xy(cross.p), 9, '#fff5c4')
    }
    for (const p of map.sources) {
      const [x, y] = this.xy(p)
      const ink = inks[p[2] - 1]
      halo(c, x, y, 49, ink)
      c.beginPath()
      c.arc(x, y, 15, 0, Math.PI * 2)
      c.strokeStyle = ink
      c.lineWidth = 2
      c.stroke()
      sparkle(c, x, y, 13, '#fffaf3')
    }
    const colors = { blue: inks[0], rose: inks[1], mix: '#e7b4ff', twin: gold, gold }
    for (const star of net.stars) {
      const [x, y] = this.xy([star.x, star.y])
      const active = star.at <= t
      const ink = colors[star.type]
      halo(c, x, y, active ? 58 : 28, ink)
      c.beginPath()
      c.arc(x, y, active ? 19 : 12, 0, Math.PI * 2)
      c.strokeStyle = ink + (active ? 'ab' : '6e')
      c.lineWidth = 1.2
      c.stroke()
      sparkle(c, x, y, active ? 30 : 10, active ? '#fff8df' : ink)
    }
  }
}

function paintCover(sky, bg, theme) {
  const c = sky.c,
    w = bg.width
  // Hold the moon's proportions while fitting the aurora and the horizon.
  c.save()
  if (theme === 1) {
    c.translate(900, 0)
    c.scale(-1, 1)
  }
  c.drawImage(bg, 0, 0, w, 112, 0, 0, 900, 53)
  c.drawImage(bg, 0, 112, w, 218, 0, 53, 900, 227)
  c.restore()
  c.drawImage(bg, 0, 330, w, 847, 0, 280, 900, 495)
  c.drawImage(bg, 0, 1177, w, bg.height - 1177, 0, 775, 900, 425)
  sky.space(3.8)
  const ink = inks[theme]
  const y = 346,
    length = 452
  c.save()
  c.globalAlpha = 0.36
  halo(c, 452, y, length * 0.63, ink)
  c.restore()
  // Starlight curls around the tail, clear of the player's drawing below.
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 680; i++) {
    const u = i / 680
    const dust = Math.sin(i * 13.64) * Math.sin(i * 0.8323)
    const x = 20 + u * 840
    const yy = 385 + 65 * Math.cos(u * 4.78 - 1.34) + dust * 107
    c.globalAlpha = 0.46 - Math.abs(dust) * 0.31
    c.fillStyle = i % 3 ? ink : gold
    const r = 0.7 + Math.sin(i * 0.853) ** 8 * 1.76
    c.fillRect(x, yy, r, r)
    if (i % 29 === 0) {
      halo(c, x, yy, 21, ink)
      sparkle(c, x, yy, 8, '#fffcd4')
    }
  }
  c.restore()
  for (let i = 0; i < 98; i++) {
    const u = i / 98
    const x = 455 - u * 468
    const dy = Math.cos(i * 4.29) * (10 + 40 * u)
    const r = (1 - u * 0.91) * (i % 9 ? 3 : 10)
    sparkle(c, x, y + Math.sin(u * 3.8) * 64 + dy, r, i % 3 ? ink : gold)
  }
  drawWhale(c, 450, y, -0.22, length, 1.55 - theme * 0.5, [185, 310, 164][theme], theme)

  c.save()
  c.shadowBlur = 12
  c.shadowColor = '#040b26'
  c.translate(0, -18)
  const gilding = c.createLinearGradient(0, 114, 0, 197)
  gilding.addColorStop(0, '#ffedbd')
  gilding.addColorStop(0.48, '#fff9e4')
  gilding.addColorStop(1, '#e9b665')
  for (const [i, letter] of Array.from('鲸织星海').entries()) {
    text(c, letter, 79 + i * 100, 190, 87, gilding, 100)
  }
  text(c, 'W H A L E W E A V E', 85, 96, 21, gold, 256, 'Georgia, serif')
  rule(c, 320, 89, 116)
  sparkle(c, 451, 89, 11, gold)
  c.restore()
}

const home = 'https://jevonscode.github.io/whaleweave/'
function stamp(c, link, strokes) {
  // The #sea payload is ASCII. At version 15 we still have three solid pixels
  // per module and a four-module quiet zone. Never truncate a longer route.
  const canReplay =
    strokes > 0 &&
    link?.startsWith(home) &&
    link.length <= 520 &&
    /^#sea[012]=[A-Za-z0-9_.-]{2,}(?:~[0-9]{2,5})?$/.test(link.slice(home.length))
  const target = canReplay ? link : home
  const n = target.length
  const ecc = n <= 98 ? 'H' : n <= 151 ? 'Q' : n <= 412 ? 'M' : 'L'
  const qr = encode(target, { ecc, border: 4, maxVersion: 15, boostEcc: true })
  const step = Math.floor(260 / qr.size)
  const width = step * qr.size
  // Center the square, keeping a nine-pixel gap from the gold frame.
  const x = Math.round(180 - width / 2),
    y = Math.min(1163 - width, Math.round(1036 - width / 2))
  c.save()
  c.fillStyle = '#fffdf4'
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, width, width, 8)
  else c.rect(x, y, width, width)
  c.fill()
  c.fillStyle = '#020c1e'
  qr.data.forEach((row, j) =>
    row.forEach((dark, i) => {
      if (dark) c.fillRect(x + i * step, y + j * step, step, step)
    }),
  )
  c.restore()
  return canReplay
    ? '长按识别，回放这片星海'
    : link?.length > 520
      ? '画作较长，扫码进入游戏首页'
      : '扫码进入游戏，画出你的星海'
}

function inscription(c, shareLink, map, level, title, mode, part, count, strokes, score) {
  const label =
    mode === 'story'
      ? '第 ' + String(level).padStart(2, '0') + ' 航'
      : mode === 'daily'
        ? '今日航行'
        : mode === 'replay'
          ? '鲸迹来信'
          : '自由漫游'
  const stage = map.count > 1 ? ' · 第' + (part + 1) + '段' : ''
  const heading = title || (mode === 'story' && titles[level - 1]) || label
  const sub = seas[map.theme] + (heading === label ? '' : ' / ' + label) + stage
  const marks = map.goals.length
    ? '点亮 ' + count + ' / ' + map.goals.length + ' 颗星'
    : '共绘 ' + strokes + ' 笔'
  const shade = c.createLinearGradient(0, 829, 0, 1200)
  shade.addColorStop(0, '#030d2100')
  shade.addColorStop(0.5, '#030b1d79')
  shade.addColorStop(1, '#020719ba')
  c.fillStyle = shade
  c.fillRect(0, 829, 900, 371)
  const small = printLink(shareLink)
  const labelText = stamp(c, small, strokes)
  const caption = small !== shareLink ? '扫码预览笔迹，链接看完整画作' : labelText
  c.save()
  c.shadowBlur = 12
  c.shadowColor = '#020521'
  text(c, sub, 340, 965, 24, gold, 330)
  text(c, heading, 336, 1030, 53, '#fff6d7', 510)
  text(c, marks + (score > 0 ? '  ·  ' + score + ' 分' : ''), 338, 1086, 32, '#f6faff', 490)
  c.shadowBlur = 5
  text(c, caption, 339, 1132, 26, '#fff6d7', 480, 'system-ui, sans-serif')
  c.restore()
  c.lineWidth = 1.2
  c.strokeStyle = '#ffe6aa85'
  c.strokeRect(28, 28, 844, 1144)
  for (const x of [28, 872]) for (const y of [28, 1172]) sparkle(c, x, y, 13, gold)
}

export async function postcard({
  map,
  routes,
  net,
  score,
  level,
  part = 0,
  title,
  mode,
  time,
  shareLink,
  tall = innerWidth < innerHeight * 1.08,
}) {
  const [bg] = await Promise.all([
    image(worlds[map.theme] + '-tall.webp'),
    document.fonts?.load('87px Sea', '鲸织星海').catch(() => {}),
  ])
  const sky = new PrintSky(document.createElement('canvas'))
  if (map.level === 0 && routes.length) {
    sky.fitDrawing(routes, tall)
    // A drawing has no score; print its full ink even during the first sweep.
    for (const r of routes) time = Math.max(time, r.start + r.length / speed + 0.1)
  }
  paintCover(sky, bg, map.theme)
  sky.drawChart(map, routes, net, time)
  const count = net.stars.filter((s) => s.at <= time).length
  inscription(sky.c, shareLink, map, level, title, mode, part, count, routes.length, score)
  return sky.canvas
}
