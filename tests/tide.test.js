import test from 'node:test'
import assert from 'node:assert/strict'
import { printLink, pack, penOrigin, chart, dist, free, stroke, weave } from '../ocean.js'
import { drift, driftingLights, harvest, tideLength, rendezvous } from '../tide.js'

test('moving refills stay outside dark reefs, gates, sources and goals', () => {
  for (let n = 10; n <= 36; n++)
    for (let part = 0; part < chart(n).count; part++) {
      const m = chart(n, part),
        lights = driftingLights(m)
      assert(lights.length <= 2)
      for (let f of lights)
        for (let i = 0; i < 140; i++) {
          const p = drift(f, i * 0.2)
          assert(m.rocks.every((r) => dist(p, r) > r[2] + 36))
          assert([...m.goals, ...m.sources, ...m.arches].every((q) => dist(p, q) > 53))
        }
    }
  assert.deepEqual(driftingLights(free()), [])
})
test('cannot take the same light twice or collect a refill beyond a clipped path', () => {
  const m = chart(10),
    lights = driftingLights(m)
  assert.equal(lights.length, 1)
  for (let t = 0; t < 12; t += 0.3) {
    const path = stroke(m, [
      [410, 340],
      [674, 315],
      [685, 247],
      [800, 289],
      [900, 459],
    ])
    const dust = harvest(lights, 0, path.pts, t)
    assert.equal(dust, 1)
    assert.equal(harvest(lights, dust, path.pts, t), 0)
    assert.equal(
      harvest(
        lights,
        0,
        [
          [0, 0],
          [20, 20],
        ],
        t,
      ),
      0,
    )
    const longer = stroke({ ...m, breath: tideLength(m, dust, false) }, [
      [410, 340],
      [674, 315],
      [685, 247],
      [800, 289],
      [900, 459],
    ])
    assert.ok(path.short && !longer.short)
    assert.equal(tideLength(m, 3, true), m.breath + 2 * 260 + 148)
  }
})
test('two whales must be together near a lit crossing for the timing bonus', () => {
  const map = chart(4),
    routes = [
      stroke(map, [
        [90, 280],
        [421, 280],
      ]),
      stroke(
        map,
        [
          [90, 280],
          [305, 355],
        ],
        0.06,
      ),
    ]
  const S = { level: 4, mode: 'story', map, routes, net: weave(map, routes), t: 0.05 }
  assert.equal(rendezvous(S), undefined)
  S.t = 0.12
  assert.ok(rendezvous(S))
  S.echo = true
  assert.equal(rendezvous(S), undefined)
  S.echo = false
  S.t = 0.91
  assert.equal(rendezvous(S), undefined)
})
test('a spring cannot steal the violet continuation in voyage 28', () => {
  const m = chart(28),
    paths = [
      [
        [415, 90],
        [560, 205],
      ],
      [
        [580, 400],
        [560, 205],
        [681.7, 149.1],
      ],
      [
        [681.7, 149.1],
        [745, 120],
        [890, 100],
        [812.4, 183.4],
      ],
      [
        [812.4, 183.4],
        [755, 245],
        [539.8, 363.5],
      ],
      [
        [539.8, 363.5],
        [410, 435],
        [315, 280],
      ],
      [
        [315, 280],
        [155, 415],
      ],
    ]
  const routes = []
  for (let [p, ...rest] of paths) {
    const origin = penOrigin(m, routes, p)
    assert.deepEqual(origin, p)
    routes.push(stroke(m, [origin, ...rest]))
  }
  assert(weave(m, routes).stars.every((g) => Number.isFinite(g.at)))
  assert.deepEqual(penOrigin(m, [], [540, 364]), [580, 400])
})
test('a large postcard QR keeps the endpoints and orientation of all eighteen tracks', () => {
  const routes = Array.from({ length: 18 }, (_, i) =>
    stroke(free(), [
      [50, i * 20],
      [870, 460],
      [91, 330],
      [945, 50],
      [130, 150],
    ]),
  )
  const url = 'https://jevonscode.github.io/whaleweave/#sea2=' + pack(routes) + '~563'
  const short = printLink(url)
  assert(url.length > 520 && short.length < 412)
  assert(short.endsWith('~563'))
  const lines = (s) =>
    s
      .split('=')[1]
      .split('~')[0]
      .split('.')
      .map((a) => [a.slice(0, 2), a.slice(-2)])
  assert.deepEqual(lines(short), lines(url))
  assert.equal(printLink(short), short)
})
