import test from 'node:test'
import assert from 'node:assert/strict'
import {
  H,
  W,
  BLUE,
  ROSE,
  dist,
  chart,
  chaptersOf,
  free,
  stroke,
  posAt,
  speed,
  weave,
  lit,
  grade,
  pointsFor,
  pack,
  unpack,
} from '../ocean.js'

function lagoon(options = {}) {
  return {
    ...free(),
    level: 1,
    par: 2,
    sources: [[80, 250, BLUE]],
    goals: [[800, 250, 'gold']],
    ...options,
  }
}
const routes = (map, ...paths) => paths.map((p, i) => stroke(map, p, i * 0.15))
const ready = (g) => Number.isFinite(g.at)
const close = (a, b, eps = 0.0001) => assert(Math.abs(a - b) < eps, a + ' differs from ' + b)

test('36 levels have 84 deterministic, unobstructed charts with reachable targets', () => {
  const seen = new Set()
  let count = 0
  for (let l = 1; l <= 36; l++)
    for (let i = 0; i < chaptersOf(l); i++) {
      const map = chart(l, i)
      assert.deepEqual(map, chart(l, i))
      assert.equal(map.level, l)
      assert.equal(map.part, i)
      assert.equal(map.count, chaptersOf(l))
      assert.equal(map.theme, Math.floor((l - 1) / 12))
      assert.equal(map.sources.length, l >= 13 ? 2 : 1)
      assert.equal(map.arches.length, l >= 25 ? 2 : 0)
      assert(map.breath >= 300 && map.par > 0 && map.par <= 18)
      for (const p of map.goals.concat(map.sources, map.arches)) {
        assert(p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H)
        assert(map.rocks.every((r) => dist(p, r) >= r[2] + 36))
      }
      map.goals.forEach((g) => seen.add(g[2]))
      assert(!weave(map, []).stars.some(ready))
      count++
    }
  assert.equal(count, 84)
  assert.deepEqual([...seen].sort(), ['blue', 'gold', 'mix', 'rose', 'twin'])
})

test('later legs move the springs and gates while keeping targets distinct', () => {
  const springs = new Set()
  const exits = new Set()
  for (let level = 13; level <= 36; level++) {
    for (let part = 0; part < chaptersOf(level); part++) {
      const { sources, arches, goals } = chart(level, part)
      springs.add(JSON.stringify(sources))
      if (arches.length) {
        exits.add(JSON.stringify(arches))
        assert(dist(...arches) >= 340)
      }
      for (const p of [...sources, ...arches]) assert(goals.every((g) => dist(p, g) >= 130))
      goals.forEach((g, i) => assert(goals.slice(i + 1).every((q) => dist(g, q) >= 110)))
    }
  }
  assert(springs.size >= 60)
  assert(exits.size >= 34)
})

test('the first gate lesson offers clear entry lanes and two distant mixed targets', () => {
  const m = chart(25)
  const [a, b] = m.arches
  const [twin, pink, left, farPink, farBlue, right, blue] = m.goals
  const paths = routes(
    m,
    [m.sources[0], a],
    [m.sources[1], b],
    [a, left, farPink],
    [b, right, farBlue],
    [left, twin],
    [right, twin],
    [m.sources[0], blue],
    [m.sources[1], pink],
  )
  assert(paths.every((p) => !p.blocked && !p.short && p.length >= 24))
  assert(weave(m, paths).stars.every(ready))
  assert.equal(grade(m, paths.length), 3)
  assert(!weave({ ...m, arches: [] }, paths).stars.every(ready))
})

test('daily seed determines all three stages independently of campaign progress', () => {
  for (let p = 0; p < 3; p++) {
    const a = chart(1, p, 20261227)
    assert.equal(a.count, 3)
    assert.deepEqual(a, chart(36, p, 20261227))
    assert.notDeepEqual(a.goals, chart(1, p, 20261228).goals)
  }
})

test('a fast drag cannot tunnel through a reef or exceed a whale’s breath', () => {
  const path = [
    [-500, 250],
    [1500, 250],
  ]
  const map = lagoon({ rocks: [[450, 250, 48]] })
  const stopped = stroke(map, path)
  assert(stopped.blocked && !stopped.short)
  assert(stopped.length > 360 && stopped.length < 414)
  assert(!ready(weave(map, [stopped]).stars[0]))
  const detour = stroke(map, [
    [80, 250],
    [450, 124],
    [820, 250],
  ])
  assert(!detour.blocked)
  assert(ready(weave(map, [detour]).stars[0]))
  const limited = stroke({ ...map, breath: 160 }, path)
  assert(limited.short && !limited.blocked)
  assert(limited.length <= 160 && limited.length > 150)
  assert.deepEqual(limited.pts[0], [0, 250])
  assert.equal(
    stroke(map, [
      [450, 250],
      [800, 240],
    ]),
    null,
  )
  assert.equal(stroke(map, []), null)
  assert.equal(
    stroke(map, [
      [1, 1],
      [1, 1],
      [2, 2],
    ]),
    null,
  )
})

test('route position is measured by distance, including bends and clipped endpoints', () => {
  const r = stroke(free(), [
    [80, 240],
    [80, 240],
    [80, 400],
    [480, 400],
  ])
  close(r.length, 560)
  assert.deepEqual(posAt(r, -8), [80, 240])
  assert.deepEqual(posAt(r, 900), [480, 400])
  close(posAt(r, 90)[1], 330)
  close(posAt(r, 210)[0], 130)
  for (let i = 1; i < r.pts.length; i++) assert(dist(r.pts[i - 1], r.pts[i]) <= 9.0001)
})

test('the first level has a single continuous playable solution', () => {
  const m = chart(1),
    rs = routes(m, [
      [90, 312],
      [295, 183],
      [497, 104],
      [695, 240],
      [855, 168],
    ])
  const { stars } = weave(m, rs)
  assert(!rs[0].short && rs[0].length >= 24)
  assert(stars.every(ready))
  for (let i = 1; i < stars.length; i++) assert(stars[i].at > stars[i - 1].at)
  assert.equal(grade(m, rs.length), 3)
})

test('a later crossing wakes an earlier line only downstream of the relay', () => {
  const m = lagoon({
    goals: [
      [400, 50, 'gold'],
      [400, 450, 'gold'],
    ],
  })
  const trunk = stroke(
    m,
    [
      [400, 50],
      [400, 450],
    ],
    0,
  )
  const source = stroke(
    m,
    [
      [80, 250],
      [520, 250],
    ],
    4,
  )
  assert(!weave(m, [trunk]).stars.some(ready))
  const { stars, junctions } = weave(m, [trunk, source])
  assert.equal(junctions.length, 1)
  assert.equal(stars[0].at, Infinity)
  assert(stars[1].at > 4 + 300 / speed && stars[1].at < 7)
  assert.equal(lit(trunk.nodes[0], 100), 0)
  assert.equal(lit(trunk.nodes.at(-1), 1), 0)
  assert.equal(lit(trunk.nodes.at(-1), 10), BLUE)
  assert.equal(lit(source.nodes[0], 3.99), 0)
  assert(!weave(m, [trunk]).stars.some(ready), 'undo must clear computed arrival times')
})

test('a lightless gap cannot be crossed and time starts at launch', () => {
  const m = lagoon()
  const upstream = stroke(m, [
    [80, 250],
    [380, 250],
  ])
  const gap = stroke(m, [
    [410, 250],
    [820, 250],
  ])
  assert(!ready(weave(m, [upstream, gap]).stars[0]))
  const relay = stroke(
    m,
    [
      [400, 250],
      [820, 250],
    ],
    9,
  )
  const star = weave(m, [upstream, relay]).stars[0]
  assert(ready(star) && star.at > 10)
})

test('each portal must be touched to send light to a distant route', () => {
  const m = lagoon({
    arches: [
      [200, 250],
      [650, 250],
    ],
  })
  const rs = routes(
    m,
    [
      [80, 250],
      [200, 250],
    ],
    [
      [650, 250],
      [820, 250],
    ],
  )
  assert(!ready(weave(m, [rs[1]]).stars[0]))
  const { stars, gates } = weave(m, rs)
  assert(ready(stars[0]))
  close(gates[1].blue - gates[0].blue, 0.28)
  assert.equal(gates[1].rose, Infinity)
  assert(!ready(weave({ ...m, arches: [] }, rs).stars[0]))
})

test('mix needs both colors at one route point and monochrome goals filter light', () => {
  const m = lagoon({
    sources: [
      [80, 250, BLUE],
      [440, 40, ROSE],
    ],
    goals: [
      [220, 250, 'blue'],
      [220, 250, 'rose'],
      [440, 110, 'rose'],
      [440, 110, 'mix'],
      [760, 250, 'mix'],
    ],
  })
  const rs = routes(
    m,
    [
      [80, 250],
      [840, 250],
    ],
    [
      [440, 40],
      [440, 360],
    ],
  )
  assert.deepEqual(weave(m, [rs[0]]).stars.map(ready), [true, false, false, false, false])
  assert.deepEqual(weave(m, rs).stars.map(ready), [true, false, true, false, true])
  assert.equal(lit(rs[0].nodes.at(-1), 100), BLUE | ROSE)
  const parallel = lagoon({
    sources: [
      [80, 220, BLUE],
      [80, 280, ROSE],
    ],
    goals: [[650, 250, 'mix']],
  })
  assert(
    !ready(
      weave(
        parallel,
        routes(
          parallel,
          [
            [80, 220],
            [780, 220],
          ],
          [
            [80, 280],
            [780, 280],
          ],
        ),
      ).stars[0],
    ),
  )
})

test('a twin needs two distinct luminous routes, not a single whale doubling back', () => {
  const m = lagoon({ goals: [[480, 250, 'twin']] })
  const rs = routes(
    m,
    [
      [80, 250],
      [720, 250],
      [350, 250],
    ],
    [
      [480, 250],
      [480, 400],
    ],
  )
  const half = weave(m, [rs[0]]).stars[0]
  assert(Number.isFinite(half.first) && !ready(half))
  const both = weave(m, rs).stars[0]
  assert(ready(both) && both.at >= both.first)
})

test('dark water in free drawing still lights up; grades and points reward efficient lines', () => {
  const m = free(2)
  const path = stroke(
    m,
    [
      [70, 68],
      [96, 397],
    ],
    1.5,
  )
  weave(m, [path])
  assert.equal(lit(path.nodes[0], 1), 0)
  assert.equal(lit(path.nodes.at(-1), 4), BLUE)
  const challenge = lagoon()
  assert.deepEqual(
    [1, 2, 3, 5, 6].map((n) => grade(challenge, n)),
    [3, 3, 2, 2, 1],
  )
  assert(pointsFor(challenge, [path]) > pointsFor(challenge, [path, path]))
})

test('sharable drawings keep endpoints within quantization and reject malformed input', () => {
  const rs = routes(
    free(),
    [
      [0, 0],
      [431, 200],
      [999, 499],
    ],
    [
      [902, 33],
      [520, 415],
    ],
  )
  const packed = pack(rs),
    decoded = unpack(packed)
  assert.match(packed, /^[a-zA-Z0-9._-]+$/)
  assert.equal(decoded.length, 2)
  for (let i = 0; i < rs.length; i++) {
    assert(dist(rs[i].pts[0], decoded[i][0]) < 10)
    assert(dist(rs[i].pts.at(-1), decoded[i].at(-1)) < 10)
  }
  assert.equal(unpack(pack(Array(20).fill(rs[0]))).length, 18)
  for (const bad of ['', '?payload', '<script>', '0', 'AAAA\n', 'a'.repeat(7201)])
    assert.deepEqual(unpack(bad), [])
})
