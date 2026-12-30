import {
  penOrigin,
  chart,
  free,
  worlds,
  seas,
  titles,
  stroke,
  dist,
  clamp,
  lit,
  day,
  grade,
  weave,
  pack,
  unpack,
  pointsFor,
} from './ocean.js'
import { SeaAudio } from './sea-audio.js'
import { lesson, driftingLights, drift, paintTide, tideLength, taken, harvest, rendezvous } from './tide.js'
import { Sky } from './sky.js?v=2'
const $ = (s) => document.querySelector(s)
const board = $('#sky'),
  panel = $('#panel')
const sky = new Sky(board),
  sound = new SeaAudio()
const url = 'https://jevonscode.github.io/whaleweave/'
const icon = {
  audio: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
  off: 'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M22 9l-6 6',
  help: 'M8 9a4 4 0 1 1 6 3.45Q12 13.7 12 15M12 18h.1M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0Z',
  share: 'M12 15V2M7.8 6.3 12 2l4.2 4.3M5 10H3v11h18V10h-2',
  atlas:
    'm4 15 4-9 8 3 4-5M4 16l7 4 6-5M6 16a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 18v4M9 20h4M20 2v4M18 4h4',
  free: 'M2 14q3-4 7-1t7-1q3-3 6-1M2 19q3-4 7-1t7-1q3-3 6-1M6 9a6 6 0 0 1 12-2',
  daily: 'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12ZM17 2q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5Z',
  undo: 'M9 4 3 10l6 6M3 10h12a5 5 0 0 1 0 10h-4',
  reset: 'M3 10a9 9 0 1 1 2 8M3 3v7h7',
  hint: 'M9 18h6M10 21h4M9 15c-6-6-2-12 3-12s9 6 3 12M12 11v4',
}
const icons = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icon[k] + '"/></svg>'
const action = (a, text, cls = 'action') =>
  '<button data-a="' + a + '" class="' + cls + '">' + text + '</button>'
const row = (...btns) => '<div class="row">' + btns.join('') + '</div>'
const rank = (n) => '<span class="rating">' + '✦'.repeat(n) + '✧'.repeat(3 - n) + '</span>'
const store = 'whaleweave:one'
let book = {
  badges: Array(36).fill(0),
  high: Array(36).fill(0),
  slots: {},
  level: 1,
  mode: 'story',
  sea: 0,
  mute: false,
  day: day(),
  today: 0,
}
let ephemeral = false
try {
  const raw = JSON.parse(localStorage.getItem(store))
  if (raw?.badges?.length === 36 && raw.slots && raw.high) book = raw
} catch {
  ephemeral = true
}
const state = {
  t: 0,
  level: 1,
  part: 0,
  routes: [],
  mode: 'story',
  draft: null,
  finish: 0,
  assist: false,
  guide: null,
}
const S = state
const pens = S.pens = new Map()
function heldDust() {
  let bits = 0
  for (const pen of pens.values()) bits |= pen.dust
  return bits
}
let toast,
  last = 0,
  seen = [],
  crossed = 0,
  blob = null,
  cardUrl = null,
  view = '',
  shareLink = ''
const freeMode = () => S.mode === 'free' || S.mode === 'replay'
const title = () =>
  S.mode === 'story'
    ? titles[S.level - 1]
    : S.mode === 'daily'
      ? '今日航行'
      : S.mode === 'free'
        ? '自由漫游'
        : '来信中的海'
const key = () =>
  S.mode === 'story'
    ? 'v' + S.level
    : S.mode === 'free'
      ? 'f' + (book.letter ? 'letter' : book.sea)
      : 'daily'
const total = (a) => a.reduce((s, x) => s + x, 0)
const count = () => S.net.stars.filter((g) => g.at <= S.t).length
const alive = () => S.net.stars.filter((g) => Number.isFinite(g.at)).length
function flash(text, ms = 2100) {
  clearTimeout(toast)
  $('#alert').textContent = text
  $('#alert').classList.add('on')
  toast = setTimeout(() => $('#alert').classList.remove('on'), ms)
}
function save() {
  if (S.mode === 'replay') return
  book.mode = S.mode
  if (S.mode === 'story') book.level = S.level
  book.slots[key()] = {
    part: S.part,
    run: S.run,
    boosts: S.routes.map((r) => [r.dust || 0, !!r.resonant]),
    echo: !!S.echo,
    theme: S.map.theme,
    ratio: ratio(),
    paths: S.routes.map((r) => r.raw),
    done: S.done,
  }
  try {
    localStorage.setItem(store, JSON.stringify(book))
  } catch {
    ephemeral = true
  }
}
// Carry the drawing's original screen aspect in a shared link. The puzzle
// rotates on phones, but a freehand drawing should stay upright on any device.
const ratio = () => Math.round((1000 * sky.w) / sky.h)
function refit(paths, from) {
  if (!paths?.length || !from || from === ratio()) return paths
  const aspect = clamp(from / 1000, 0.15, 6),
    tall = from < 1080
  const points = paths.map((path) =>
    path.map(([x, y]) => (tall ? [y * aspect * 1.8, -x * 0.595] : [x * aspect * 0.865, y * 1.22])),
  )
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (let line of points)
    for (let [x, y] of line) {
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
  const k = Math.min((0.82 * sky.w) / (x1 - x0), (0.52 * sky.h) / (y1 - y0), Math.max(sky.h, sky.w) * 2.1)
  const [cx, cy] = sky.xy([500, 250])
  return points.map((line) =>
    line.map(([x, y]) => sky.world(cx + (x - (x1 + x0) / 2) * k, cy + (y - (y1 + y0) / 2) * k)),
  )
}
const gradeNow = () => Math.min(...S.run.map((q) => q.stars), grade(S.map, S.routes.length))
function score() {
  return (
    total(S.run.map((q) => q.score)) +
    (freeMode() || !S.routes.length
      ? 0
      : Math.round((pointsFor(S.map, S.routes) * count()) / S.map.goals.length))
  )
}
function litCount() {
  return S.net.junctions.filter((q) => q.at <= S.t).length
}
function info() {
  const m = S.map
  if (S.mode === 'replay') return '朋友寄来一片海，你也可以添上一笔'
  if (freeMode()) return S.routes.length ? '画出下一头鲸，或分享这片海' : '在夜空画一条曲线，让它变成鲸'
  if (S.done) return '星海已亮，点下方按钮查看航行记录'
  if (S.finish) return S.part === m.count - 1 ? '群星已亮，鲸群正在归航' : '这片星空亮了，驶向下一段'
  if (alive() === m.goals.length) return '航线已连通，等鲸把光送到'
  const pending = S.net.stars.filter((g) => g.at > S.t)
  if (!pending.length) return '所有星星都醒了'
  const last = S.routes.at(-1)
  if (last && last.nodes.every((n) => !Number.isFinite(Math.min(n.blue, n.rose))))
    return '用发光的鲸迹接上虚线，光会继续向前'
  if (m.level === 1)
    return S.routes.length ? '从亮线接着画，途经剩下的星星' : '从蓝色光源起笔，划过四颗金星'
  if (S.echo) return '双鲸相遇了，下一笔能画得更远'
  if (m.level === 2) return '每笔都有长度上限，松手后从亮线接着画'
  if (m.level === 4 && !S.routes.length) return '让两头鲸在交点相遇，下一笔能游得更远'
  if (m.level <= 4) return '笔迹有长度限制，从亮线接出下一笔'
  if (S.lights?.length && !S.routes.length && (m.level === 10 || m.part === 1))
    return '划过漂浮的绿星屑，这一笔就能画得更长'
  if (m.arches.length && !S.routes.length && !S.net.gates.some((g) => lit(g, S.t)))
    return '穿过青色星门，从另一端接着画'
  if (pending.some((g) => g.type === 'twin' && g.first <= S.t)) return '双星亮了一半，再画一条亮线穿过它'
  if (m.level === 7 && !S.routes.length) return '绕开紫色漩涡，别让它截断鲸迹'
  if (pending.some((g) => g.type === 'mix')) return '让蓝光与粉光汇合，再把紫光送到紫星'
  if (pending.some((g) => g.type === 'twin')) return '双星需要两条发光的鲸迹经过'
  if (m.level >= 13) return '蓝光点亮蓝星，粉光点亮花星'
  if (m.rocks.length && !S.routes.length) return '绕开紫色漩涡，别让它截断鲸迹'
  return '从任意亮线继续，点亮所有星星'
}
function hud() {
  const m = S.map,
    normal = !freeMode()
  $('#prize').hidden = !S.done
  $('#instruction').hidden = S.done
  const stage = S.mode === 'story' ? '第 ' + String(S.level).padStart(2, '0') + ' 航' : seas[m.theme]
  const detail = normal
    ? '<b>✧</b> 已点亮 ' +
      count() +
      ' / ' +
      m.goals.length +
      '<i></i>' +
      S.routes.length +
      ' 笔<span class="par"> / ' +
      m.par +
      ' 笔三星</span>' +
      (m.count > 1 ? '<i></i>第 ' + (S.part + 1) + ' / ' + m.count + ' 段' : '')
    : S.routes.length + ' 条鲸迹'
  $('#stage').innerHTML =
    '<span class="chapter">' +
    stage +
    '</span><strong>' +
    title() +
    '</strong><span class="counts">' +
    detail +
    '</span>'
  $('#instruction').textContent = info()
  $('#record').textContent = normal ? m.par + ' 笔内点亮，获得三星' : seas[m.theme]
  for (let b of document.querySelectorAll('nav button')) {
    const a = b.dataset.a,
      label =
        {
          free: freeMode() ? '归航' : '漫游',
          daily: S.mode === 'daily' ? '归航' : '今日',
          hint: freeMode() ? '换景' : '引路',
        }[a] || b.getAttribute('aria-label')
    b.setAttribute('aria-label', label)
    b.innerHTML = '<span>' + icons(a) + '</span>' + label
    b.disabled = (['reset', 'undo'].includes(a) && (!S.routes.length || S.done)) || (S.done && a === 'hint')
  }
  const aud = $('[data-a=audio]')
  aud.innerHTML = icons(book.mute ? 'off' : 'audio')
  aud.setAttribute('aria-label', book.mute ? '打开声音' : '关闭声音')
  $('[data-a=help]').innerHTML = icons('help')
  $('[data-a=share]').innerHTML = icons('share') + '分享'
}
function world() {
  clearTimeout(toast)
  $('#alert').classList.remove('on')
  $('#scene').dataset.sea = worlds[S.map.theme]
  S.guide = S.map.level === 1 && !S.routes.length ? [S.map.sources[0], ...S.map.goals] : null
  S.assist = false
  sky.fx = []
  hud()
}
function bind(paths = [], delay = false, boosts = [], echo = false) {
  S.openedAt = S.t
  S.routes = []
  S.echo = echo
  S.lights = driftingLights(S.map)
  for (let points of paths.slice(0, 18)) {
    if (
      !Array.isArray(points) ||
      !points.every((p) => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]))
    )
      continue
    const [dust, resonant] = boosts[S.routes.length] || [0, false]
    const r = stroke(
      { ...S.map, breath: tideLength(S.map, dust, resonant) },
      points,
      delay ? S.t + S.routes.length * 0.46 : S.t - 140,
    )
    if (r) {
      r.dust = dust
      r.resonant = resonant
      r.raw = points
      S.routes.push(r)
    }
  }
  S.net = weave(S.map, S.routes)
  seen = S.net.stars.map((g) => g.at <= S.t)
  crossed = litCount()
}
function setMap() {
  S.map = freeMode() ? free(book.sea) : chart(S.level, S.part, S.mode === 'daily' ? day() : 0)
}
function openSea(mode = 'story', level = book.level, fresh = false) {
  cancel()
  close()
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  S.level = level
  S.mode = mode
  if (mode === 'daily' && book.day !== day()) {
    book.day = day()
    book.today = 0
    fresh = true
  }
  const slot = fresh || mode === 'replay' ? null : book.slots[key()]
  S.run = slot?.run || []
  S.part = slot?.part || 0
  S.finish = 0
  S.done = !!slot?.done
  setMap()
  if (mode === 'free' && slot?.theme != null) S.map.theme = slot.theme
  bind(freeMode() ? refit(slot?.paths, slot?.ratio) : slot?.paths, false, slot?.boosts, slot?.echo)
  world()
  save()
  if (S.done) result()
}
function reset() {
  S.finish = 0
  S.done = false
  bind()
  world()
  save()
}
function advance() {
  const a = grade(S.map, S.routes.length),
    q = pointsFor(S.map, S.routes)
  S.finish = 0
  if (S.part + 1 < S.map.count) {
    S.run.push({ score: q, stars: a, strokes: S.routes.length })
    S.part++
    setMap()
    bind()
    world()
    save()
    flash('第 ' + (S.part + 1) + ' 段 · ' + S.map.count + ' 段航程')
    return
  }
  S.done = true
  if (S.mode === 'daily') book.today = Math.max(book.today, score())
  if (S.mode === 'story') {
    book.badges[S.level - 1] = Math.max(gradeNow(), book.badges[S.level - 1])
    book.high[S.level - 1] = Math.max(score(), book.high[S.level - 1])
  }
  save()
  hud()
  result()
}
function tick() {
  let change = false
  S.net.stars.forEach((g, i) => {
    if (seen[i] || g.at > S.t) return
    seen[i] = true
    change = true
    sound.effect('deliver', sky.xy([g.x, g.y])[0] / sky.w)
    sky.burst([g.x, g.y], '#ffe29a', 37)
  })
  const joints = litCount()
  if (joints > crossed) {
    const joint = S.net.junctions.find((j) => S.t >= j.at && S.t - j.at < 0.15)
    sound.effect('pass', joint ? sky.xy(joint.p)[0] / sky.w : 0.5)
    for (let j of S.net.junctions) if (S.t - j.at < 0.15) sky.burst(j.p, '#97fbea', 16)
    change = true
  }
  crossed = joints
  if (!freeMode() && !S.done && !S.finish && count() === S.net.stars.length) {
    S.finish = S.t + 1.72
    sound.effect('win')
    cancel()
    if (!book.mute && navigator.userActivation?.hasBeenActive) navigator.vibrate?.([9, 45, 15])
    for (let g of S.net.stars) sky.burst([g.x, g.y], '#ffdd89', 30)
    change = true
  }
  const echoPoint = !pens.size && rendezvous(S)
  if (echoPoint) {
    S.echo = true
    change = true
    save()
    sky.burst(echoPoint, '#b0ffdb', 32)
    sound.effect('whale', sky.xy(echoPoint)[0] / sky.w)
    flash('双鲸共鸣 · 下一笔加长')
  }
  if (change) hud()
  if (S.finish && S.t > S.finish) advance()
  if (S.assist && S.t > S.assist) {
    S.guide = null
    S.assist = false
  }
}
let renderOnce = true
function frame(ts) {
  requestAnimationFrame(frame)
  if (!renderOnce && (panel.open || document.hidden)) {
    last = ts
    return
  }
  let dt = last ? clamp((ts - last) / 1000, 0, 0.09) : 0.016
  last = ts
  if (!panel.open) {
    S.t += dt
    tick()
  }
  sky.render(S, dt)
  paintTide(sky, S, heldDust())
  lesson(sky, S)
  renderOnce = false
}
function local(e) {
  const r = board.getBoundingClientRect()
  return sky.world(e.clientX - r.left, e.clientY - r.top)
}
function cancel(id) {
  if (typeof id !== 'number') pens.clear()
  else pens.delete(id)
  S.draft = [...pens.values()].find(p => p.draft)?.draft
  if (S.draft) {
    $('#meter i').style.width = 100 * (1 - S.draft.length / S.draft.capacity) + '%'
    return
  }
  S.draft = null
  $('#meter').style.opacity = 0
}
function move(e) {
  const gesture = pens.get(e.pointerId)
  if (!gesture) return
  const p = local(e),
    prev = gesture.pts.at(-1)
  if (dist(prev, p) < 3) return
  if (gesture.draft?.short || gesture.draft?.blocked) return
  const q = [clamp(p[0], 0, 1000), clamp(p[1], 0, 500)]
  if (dist(q, prev) < 3 || gesture.pts.length >= 950) return
  gesture.pts.push(q)
  const make = () => stroke({ ...S.map, breath: tideLength(S.map, gesture.dust, gesture.echo) }, gesture.pts, S.t)
  S.draft = gesture.draft = make()
  if (!S.draft) return
  if (S.lights.length) {
    // Only count what the accepted tip reached before a reef or the breath limit.
    const gained = harvest(
      S.lights,
      taken(S.routes) | heldDust(),
      S.draft.pts,
      S.t,
      Math.max(0, gesture.sampled - 1),
    )
    if (gained) {
      gesture.dust |= gained
      S.draft = gesture.draft = make()
      for (let [i, a] of S.lights.entries())
        if (gained & (1 << i)) {
          const p = drift(a, S.t)
          sky.burst(p, '#8bffd1', 34)
          sound.effect('pass', sky.xy(p)[0] / sky.w)
        }
      flash('拾到星屑 · 这一笔加长了', 1250)
    }
    gesture.sampled = S.draft.pts.length
  }
  S.draft.dust = gesture.dust
  S.draft.resonant = gesture.echo
  S.draft.capacity = tideLength(S.map, gesture.dust, gesture.echo)
  if (!freeMode()) {
    $('#meter').style.opacity = 1
    $('#meter i').style.width = 100 * (1 - S.draft.length / S.draft.capacity) + '%'
    const tail = S.draft.pts.at(-1)
    for (let [i, g] of S.map.goals.entries())
      if (dist(g, tail) < 36 && !gesture.touch.has(i)) {
        gesture.touch.add(i)
        sound.effect('mark', g[0] / 1000)
        sky.burst(g, '#ffecb7', 8)
      }
  }
  if (S.draft.blocked) sound.effect('undo')
}
board.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || pens.size >= 3 || S.done || S.finish || panel.open) return
  sound.unlock()
  e.preventDefault()
  let p = local(e)
  if (p[0] < -48 || p[0] > 1048 || p[1] < -65 || p[1] > 565) return
  const nearest = S.map.sources.find((a) => dist(p, a) < 59)
  if (nearest) p = penOrigin(S.map, S.routes, p)
  const echo = S.echo && ![...pens.values()].some(g => g.echo)
  pens.set(e.pointerId, { pts: [p], echo, dust: 0, sampled: 0, touch: new Set() })
  board.setPointerCapture(e.pointerId)
  sound.effect(nearest ? 'pick' : 'start', e.clientX / sky.w)
  sky.burst(p, '#9afcff', 8)
})
board.addEventListener('pointermove', move)
board.addEventListener('pointerup', (e) => {
  const gesture = pens.get(e.pointerId)
  if (!gesture) return
  move(e)
  const p = gesture.pts[0],
    raw = gesture.pts
  const draft = gesture.draft
  cancel(e.pointerId)
  if (!draft || draft.length < 24) {
    const [x, y] = sky.xy(p)
    if (sky.poses.some((o) => Math.hypot(o.x - x, o.y - y) < o.len * 0.45)) {
      sky.burst(p, '#9df8ff', 32)
      sound.effect('whale', x / sky.w)
    } else if (!pens.size) guide()
    return
  }
  if (S.mode === 'replay') takeOver()
  if (S.routes.length >= 18) {
    if (freeMode()) S.routes.shift()
    else {
      flash('已有 18 条鲸迹，撤销或重绘后再试')
      return
    }
  }
  draft.start = S.t
  draft.raw = raw
  if (gesture.echo) S.echo = false
  S.routes.push(draft)
  S.net = weave(S.map, S.routes)
  S.guide = null
  S.assist = false
  sound.effect('release', e.clientX / sky.w)
  sky.burst(p, '#80deff', 14)
  if (draft.blocked) flash('漩涡截断了这条鲸迹，试着从旁边绕过')
  else if (draft.short && !freeMode() && alive() < S.map.goals.length) flash('这一笔到头了，从亮线接着画')
  else if (!draft.nodes.some((n) => isFinite(Math.min(n.blue, n.rose)))) flash('这条鲸迹还没接到光')
  hud()
  save()
})
for (const type of ['pointercancel', 'lostpointercapture'])
  board.addEventListener(type, (e) => {
    if (pens.has(e.pointerId)) cancel(e.pointerId)
  })
window.addEventListener('blur', cancel)
document.addEventListener('visibilitychange', () => {
  cancel()
  last = 0
})
window.addEventListener('resize', () => {
  const previous = ratio()
  cancel()
  sky.size()
  renderOnce = true
  if (freeMode() && S.routes.length && previous !== ratio()) {
    bind(
      refit(
        S.routes.map((r) => r.raw),
        previous,
      ),
    )
    save()
  }
})
function undo() {
  if (!S.routes.length || S.done) return
  if (S.mode === 'replay') takeOver()
  S.finish = 0
  S.echo = S.routes.pop().resonant || false
  S.net = weave(S.map, S.routes)
  crossed = litCount()
  seen = S.net.stars.map((g) => g.at <= S.t)
  sound.effect('undo')
  world()
  save()
}
function guide() {
  if (freeMode()) {
    flash('从任意地方起笔，画一条鲸的航线')
    return
  }
  if (S.map.level === 1 && !S.routes.length) {
    S.guide = [S.map.sources[0], ...S.map.goals]
    S.assist = S.t + 7
    flash('按住蓝光，沿着虚线慢慢画')
    return
  }
  let options = []
  for (let g of S.net.stars.filter((g) => !Number.isFinite(g.at))) {
    const target = [g.x, g.y]
    let need = g.type === 'blue' ? 1 : g.type === 'rose' ? 2 : g.type === 'mix' ? 3 : 0
    const choose = (p, m) => {
      if (!m || (need && !(m & need))) return
      const d = dist(p, target)
      if (d < 50) return

      let trail = [p, target]
      const direct = stroke(S.map, trail)
      if (!direct || direct.blocked) {
        let best = Infinity
        for (let reef of S.map.rocks)
          for (let a = 0; a < 6.28; a += 0.3927) {
            const mid = [reef[0] + 80 * Math.cos(a), reef[1] + 80 * Math.sin(a)]
            const r = stroke(S.map, [p, mid, target])
            if (r && !r.blocked && r.length < best) {
              trail = [p, mid, target]
              best = r.length
            }
          }
        if (best === Infinity) return
      }
      options.push({ trail, cost: d + (need === 3 && m !== 3 ? 300 : 0) })
    }
    for (const s of S.map.sources) choose(s, s[2])
    S.map.arches.forEach((a, i) => choose(a, lit(S.net.gates[i], S.t)))
    S.routes.forEach((r) =>
      r.nodes.forEach((n, i) => {
        if (i % 9 === 0 || i === r.nodes.length - 1) choose(n.p, lit(n, S.t))
      }),
    )
  }
  if (!options.length) {
    flash(
      alive() === S.map.goals.length
        ? '航线已连通，等鲸把光送到'
        : '让两种光在交点汇合，沿紫色亮线接出下一笔',
    )
    return
  }
  options.sort((a, b) => a.cost - b.cost)
  S.guide = options[0].trail
  S.assist = S.t + 6
  flash('沿虚线试试，画不完可以接力')
}
function close() {
  panel.close()
  panel.replaceChildren()
  view = ''
  if (cardUrl) URL.revokeObjectURL(cardUrl)
  cardUrl = null
  blob = null
}
function show(type, head, html, exit = 'close') {
  cancel()
  if (view === 'share' && cardUrl) {
    URL.revokeObjectURL(cardUrl)
    cardUrl = null
    blob = null
  }
  view = type
  panel.innerHTML = action(exit, '×', 'x') + '<h2 id="head">' + head + '</h2>' + html
  panel.firstChild.setAttribute('aria-label', '关闭')
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
function result() {
  let done = S.mode === 'story' && S.level === 36
  let body =
    rank(gradeNow()) +
    '<div class="big">' +
    score().toLocaleString() +
    '</div><p>' +
    title() +
    ' · 共 ' +
    (S.routes.length + total(S.run.map((v) => v.strokes))) +
    ' 笔 · ' +
    S.map.count +
    ' 段航程</p>'
  if (done)
    body +=
      '<p>' +
      (book.badges.every(Boolean)
        ? '走过三片海'
        : '完成 ' + book.badges.filter(Boolean).length + ' / 36 航') +
      '，你点亮了 ' +
      total(book.badges) +
      ' 颗航星。</p>'
  if (S.mode === 'story' && S.level === 12)
    body += '<p>灯塔熄灭前，海上升起了第二个月亮。<br>下一航，试试让两种颜色的光相遇。</p>'
  if (S.mode === 'story' && S.level === 24)
    body += '<p>月光照进树影，林间有一对青色星门。<br>把光送进一扇门，就能在另一头接住。</p>'
  if (S.mode === 'daily') body += '<p>今日最佳 ' + book.today.toLocaleString() + '</p>'
  show(
    'finish',
    done ? '鲸群归来' : '星海已亮',
    body +
      row(
        action('share', '分享鲸迹', 'soft'),
        action('next', S.mode === 'daily' ? '回到主线' : done ? '回到星图' : '下一航'),
      ) +
      action('again', '重走本航', 'minor'),
    'admire',
  )
}
function advanceLevel() {
  if (S.mode === 'daily') return story()
  if (S.level === 36) return atlas()
  return openSea('story', S.level + 1, !!book.slots['v' + (S.level + 1)]?.done)
}
function story() {
  let l = book.level
  if (book.slots['v' + l]?.done) {
    let i = book.badges.findIndex((v, k) => !v && k >= l)
    if (i < 0) i = book.badges.findIndex((v) => !v)
    l = i < 0 ? 1 : i + 1
  }
  openSea('story', l, !!book.slots['v' + l]?.done)
}
function atlas(k = S.map.theme) {
  let ribbon = seas.map((s, i) => action('tab' + i, s, i === k ? 'active' : '')).join('')
  let grid = titles
    .slice(k * 12, k * 12 + 12)
    .map((n, i) => {
      let l = k * 12 + i + 1
      return action(
        'level' + l,
        '<b>' + String(l).padStart(2, '0') + '</b><small>' + n + '</small>' + rank(book.badges[l - 1]),
        l === S.level && S.mode === 'story' ? 'active' : '',
      )
    })
    .join('')
  show(
    'atlas',
    '星海航图',
    '<div class="tabs">' +
      ribbon +
      '</div><div class="skyview" style="background-image:url(assets/' +
      worlds[k] +
      '.webp)">' +
      seas[k] +
      '</div><div class="grid">' +
      grid +
      '</div><p>已走过 ' +
      book.badges.filter(Boolean).length +
      ' / 36 航　·　航星 ' +
      total(book.badges) +
      ' / 108</p>' +
      row(action('guide', '玩法说明', 'soft'), action('story', '继续主线')),
  )
}
function help() {
  const part = (symbol, text) => '<div class="read"><b>' + symbol + '</b><span>' + text + '</span></div>'
  show(
    'help',
    '如何织一片星海',
    part('✦', '按住光源，划过星星再松手。鲸会沿着你的笔迹巡游，光只往你画的方向走。') +
      part('✧', '最多三指同时画，交叉的鲸迹可以传光。每一笔都有长度。下一笔可以从亮线上出发，也可以让它与亮线相交，接走交点后的光。') +
      part('⁑', '双星要两条亮线穿过。绕开紫色漩涡，鲸迹碰到它就会中断。') +
      part('✷', '蓝光点亮蓝星，粉光点亮花星。两种光汇合后，再用紫光点亮紫星。') +
      part('✵', '划过移动的绿星屑，能给这一笔补充航程。两头鲸在交点相遇，下一笔也会加长。') +
      part('◇', '两个青色星门彼此相通。让光进一个门，再从另一个门起笔。') +
      (freeMode()
        ? '<p>漫游时可以随处起笔，保留最近 18 条鲸迹，点「换景」更换背景。</p>'
        : '<p>这段用 ' +
          S.map.par +
          ' 笔以内获得三星。可以无限撤销，重新规划。<br>点「漫游」随意画，再把轨迹送给朋友。</p>') +
      row(action('close', '回到星海')),
  )
}
function startFree() {
  if (freeMode()) return story()
  const canvases = seas
    .map((n, i) => {
      const slot = book.slots['f' + i],
        scene = slot?.theme ?? i
      const ink = slot?.paths?.length
      return (
        '<div class="row"><button class="skyview" data-a="sea' +
        i +
        '" style="background-image:url(assets/' +
        worlds[scene] +
        '.webp)">' +
        n +
        (ink ? '<small> · ' + ink + ' 笔</small>' : '') +
        '</button></div>'
      )
    })
    .join('')
  const letter = book.slots.fletter?.paths?.length
    ? row(action('resumeLetter', '继续画上次的来信', 'soft'))
    : ''
  show(
    'free',
    '自由漫游',
    '<p>不需要找光源。画一条海浪、一颗心，<br>或者一笔写下一个字，送给朋友看。</p>' + canvases + letter,
  )
}
function daily() {
  if (S.mode === 'daily') return story()
  show(
    'daily',
    '今日航行',
    '<p>同一天，所有人驶向同一片星海。<br>三段航程里，笔数越少、鲸迹越短，得分越高。</p><div class="big">' +
      (book.day === day() ? book.today : 0).toLocaleString() +
      '</div><p>今日最佳</p>' +
      row(action('go', '起航')),
  )
}
function takeOver() {
  S.mode = 'free'
  book.letter = true
  history.replaceState(null, '', location.pathname + location.search)
  S.routes.forEach((r) => (r.start = S.t - 120))
}
function replay() {
  const parts = location.hash.match(/^#sea([012])=([0-9a-zA-Z._-]{2,7200})(?:~(\d{2,5}))?$/)
  if (!parts) return false
  const paths = unpack(parts[2])
  if (!paths.length) return false
  S.mode = 'replay'
  S.map = free(+parts[1])
  S.run = []
  S.part = 0
  S.done = false
  S.finish = 0
  bind(refit(paths, +parts[3]), true)
  world()
  return true
}
function postcardData() {
  return { ...S, title: title(), score: score(), time: S.t, tall: sky.tall }
}
async function share() {
  shareLink = url + (S.routes.length ? '#sea' + S.map.theme + '=' + pack(S.routes) + '~' + ratio() : '')
  const back = S.done ? 'finish' : 'close'
  show(
    'share',
    '寄一片星海',
    '<div id="card">正在绘制星图…</div><p id="status">' +
      (S.routes.length ? '朋友打开链接，就能看到你的鲸群巡游。' : '把这片星海分享给朋友。') +
      '</p>' +
      row(
        action('copy', '复制链接', 'soft'),
        action('save', '保存星图', 'soft'),
        navigator.share ? action('send', '分享') : '',
      ) +
      '<div id="manual"></div>',
    back,
  )
  const e = $('#card')
  try {
    const { postcard } = await import('./postcard.js')
    const cv = await postcard({ ...postcardData(), shareLink })
    const file = await new Promise((ok) => cv.toBlob(ok))
    if (!e.isConnected) return
    if (!file) throw Error('PNG encoding unavailable')
    blob = file
    cardUrl = URL.createObjectURL(file)
    e.innerHTML = '<img class="poster" src="' + cardUrl + '" alt="玩家的星海航行图">'
  } catch (err) {
    console.warn('Could not render postcard', err)
    if (e.isConnected)
      e.innerHTML =
        '<p>星图加载失败。可以再试一次，或直接复制链接。</p>' + action('share', '重新绘制', 'soft')
  }
}
async function send(a) {
  const status = $('#status')
  let text = S.routes.length
    ? '我在《鲸织星海》画了 ' + S.routes.length + ' 条鲸迹，打开看看它们怎样游过星海。'
    : '每一笔都会变成鲸，来《鲸织星海》点亮一片夜空。'
  try {
    if (a === 'send') {
      const obj = { title: '鲸织星海', text, url: shareLink }
      if (blob) {
        const files = [new File([blob], 'Whaleweave.png', { type: 'image/png' })]
        if (navigator.canShare?.({ files })) obj.files = files
      }
      await navigator.share(obj)
    } else if (a === 'copy') {
      await navigator.clipboard.writeText(text + '\n' + shareLink)
      status.textContent = '已复制分享文案和链接'
    } else if (cardUrl) {
      const link = document.createElement('a')
      link.href = cardUrl
      link.download = '鲸织星海.png'
      link.click()
      status.textContent = '也可以长按星图保存'
    } else status.textContent = '星图生成后就能保存'
  } catch (e) {
    if (e.name === 'AbortError' || !status.isConnected) return
    status.textContent = '选中下方的链接复制'
    $('#manual').innerHTML = '<input readonly aria-label="鲸迹链接">'
    $('#manual input').value = shareLink
    $('#manual input').select()
  }
}
function act(a) {
  if (!a) return
  if (a === 'audio') {
    book.mute = !book.mute
    sound.setEnabled(!book.mute)
    save()
    hud()
    return
  }
  sound.unlock()
  sound.effect('tap')
  if (a.startsWith('tab')) return atlas(+a.slice(3))
  if (a.startsWith('level')) {
    let k = +a.slice(5)
    return openSea('story', k, book.slots['v' + k]?.done)
  }
  if (/^sea[0-2]$/.test(a)) {
    book.letter = false
    book.sea = +a[3]
    return openSea('free')
  }
  switch (a) {
    case 'atlas':
      atlas()
      break
    case 'close':
    case 'admire':
      close()
      break
    case 'finish':
      result()
      break
    case 'again':
      openSea(S.mode, S.level, true)
      break
    case 'next':
      advanceLevel()
      break
    case 'go':
      openSea('daily', 1, book.slots.daily?.done)
      break
    case 'help':
    case 'guide':
      help()
      break
    case 'daily':
      daily()
      break
    case 'undo':
      undo()
      break
    case 'hint':
      if (freeMode()) {
        if (S.mode === 'replay') takeOver()
        const k = (S.map.theme + 1) % 3
        S.map.theme = k
        world()
        save()
        flash(seas[k])
      } else guide()
      break
    case 'reset':
      show(
        'reset',
        '重绘这段鲸迹？',
        '<p>只清除当前画面，已完成的航程会保留。</p>' +
          row(action('close', '取消', 'soft'), action('clear', '重绘')),
      )
      break
    case 'clear':
      if (S.mode === 'replay') takeOver()
      close()
      reset()
      break
    case 'free':
      startFree()
      break
    case 'resumeLetter':
      book.letter = true
      openSea('free')
      break
    case 'story':
      story()
      break
    case 'share':
      share()
      break
    case 'save':
    case 'send':
    case 'copy':
      send(a)
      break
  }
}
// Some touch browsers deliver pointerup without a subsequent click immediately
// after a canvas drag. Accept only a short stationary press on the same button.
// A normal click always cancels the fallback, including a delayed compatibility click.
let press = null,
  awaitingClick = null
document.addEventListener('pointerdown', (e) => {
  press = null
  const b = e.target.closest('button')
  if (e.pointerType === 'touch' && b && !b.disabled && e.isPrimary) {
    press = { b, x: e.clientX, y: e.clientY, id: e.pointerId }
  }
})
document.addEventListener('pointercancel', () => {
  press = null
})
document.addEventListener('pointerup', (e) => {
  const t = press
  press = null
  if (!t || t.id !== e.pointerId || Math.hypot(t.x - e.clientX, t.y - e.clientY) > 11) return
  if (document.elementFromPoint(e.clientX, e.clientY)?.closest('button') !== t.b) return
  awaitingClick = t
  setTimeout(() => {
    if (awaitingClick !== t || t.b.disabled || !t.b.isConnected || document.hidden) return
    if (panel.open !== panel.contains(t.b)) return
    t.handled = true
    act(t.b.dataset.a)
    setTimeout(() => {
      if (awaitingClick === t) awaitingClick = null
    }, 470)
  }, 145)
})
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (button && button === awaitingClick?.b) {
    const handled = awaitingClick.handled
    awaitingClick = null
    if (handled && e.detail) return
  }
  if (button) act(button.dataset.a)
  if (e.target === panel) {
    const r = panel.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) act('close')
  }
})
window.addEventListener('keydown', (e) => {
  if (panel.open) return
  if (e.key === 'Escape') cancel()
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    undo()
  }
})
panel.addEventListener('cancel', (e) => {
  e.preventDefault()
  act('close')
})
window.addEventListener('hashchange', () => {
  cancel()
  close()
  if (!replay()) openSea(book.mode)
})
if (book.mute) sound.setEnabled(false)
if (!replay()) openSea(book.mode)
if (ephemeral) flash('当前浏览器不能保存进度，离开页面后会重置')
requestAnimationFrame(frame)
