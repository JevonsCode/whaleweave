// Procedural sound effects. Buffers are shared between voices. Nothing plays before a gesture.
const rate = 24000
const tau = Math.PI * 2
const random = (a, b) => a + Math.random() * (b - a)
const ease = (x) => x * x * (3 - 2 * x)
const shape = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : ease(x))
const lengths = {
  mist: 0.94,
  tap: 0.16,
  start: 0.35,
  mark: 0.46,
  pick: 0.48,
  undo: 0.41,
  pass: 0.79,
  deliver: 1.1,
  release: 1.86,
  win: 2.56,
  whale: 2.78,
}
// Minimum separation and dry amplitude. Dense actions share the same acoustic space.
const mix = {
  mist: [0.145, 0.49],
  tap: [0.043, 0.65],
  start: [0.07, 0.66],
  mark: [0.037, 0.62],
  pick: [0.084, 0.64],
  undo: [0.09, 0.68],
  pass: [0.14, 0.78],
  deliver: [0.16, 0.78],
  release: [0.36, 0.83],
  win: [0.75, 0.83],
  whale: [0.76, 0.93],
}

// Draw into a mono buffer. Each operation adds a layer to one sound.
function render(ctx, key) {
  const buffer = ctx.createBuffer(1, Math.ceil(lengths[key] * rate), rate)
  const out = buffer.getChannelData(0)

  // A bubble with quickly changing pressure and scattering at the surface.
  function bubble(at, d, from, to, amp) {
    const start = Math.floor(at * rate)
    const n = Math.min(Math.floor(d * rate), out.length - start)
    let phase = 0
    for (let i = 0; i < n; i++) {
      const t = i / n
      phase += (tau / rate) * (to + (from - to) * Math.exp(-6 * t))
      const env = Math.min(1, i / 55) * (1 - t) ** 3
      out[start + i] += amp * env * (Math.sin(phase) + 0.12 * Math.sin(phase * 1.97))
    }
  }

  function spray(at, d, amp, density) {
    for (let k = 0; k < density; k++) {
      const t = Math.random()
      const hz = random(410, 1840)
      bubble(at + t * d, random(0.035, 0.125), hz, hz * random(1.2, 1.95), amp * (1 - 0.7 * t))
    }
  }

  // Low band of rushing water, darker on the way down.
  function wash(at, d, amp, brightness, peak) {
    const start = Math.floor(at * rate)
    const n = Math.min(Math.floor(d * rate), out.length - start)
    let low = 0,
      base = 0
    for (let i = 0; i < n; i++) {
      const t = i / n
      const env = t < peak ? ease(t / peak) : 1 - ease((t - peak) / (1 - peak))
      low += (random(-1, 1) - low) * brightness * (1 - 0.55 * t)
      base += (low - base) * 0.04
      out[start + i] += (low - base) * amp * env
    }
  }

  // One glass impact excites many inharmonic modes at the same instant.
  function glass(at, d, f, amp) {
    const start = Math.floor(at * rate)
    for (const [ratio, gain] of [
      [1, 0.65],
      [1.011, 0.2],
      [1.727, 0.24],
      [2.653, 0.13],
      [4.06, 0.044],
    ]) {
      const n = Math.min(Math.floor((rate * d) / Math.sqrt(ratio)), out.length - start)
      const hz = (tau * f * ratio) / rate
      for (let i = 0; i < n; i++) {
        const t = i / n
        const env = Math.min(1, i / 164) * (1 - t) ** 3
        out[start + i] += amp * gain * Math.sin(hz * i + 0.1 * Math.sin(t * 8)) * env
      }
    }
  }

  // Continuous breath, slowly sliding fundamental, formant and rough glottal overtones.
  function call(at, d, amp, rise) {
    const start = Math.floor(at * rate)
    const n = Math.min(Math.floor(d * rate), out.length - start)
    let phase = 0,
      air = 0
    for (let i = 0; i < n; i++) {
      const t = i / n
      const riseTime = rise ? 0.24 : 0.39
      const swell = shape(t / riseTime)
      const trail = shape((t - 0.57) / 0.4)
      const breakAt = shape((t - 0.34) / 0.068) - shape((t - 0.53) / 0.24)
      const env = shape(t / 0.17) * (1 - shape((t - 0.56) / 0.44))
      const throat = 0.28 + 0.26 * swell - 0.31 * trail
      const freq = rise
        ? 176 + 85 * swell + 88 * breakAt - 102 * trail
        : 244 - 63 * swell + 26 * breakAt - 65 * trail
      const breath = 1 + 0.016 * Math.sin(51 * t + 2 * Math.sin(6 * t)) + 0.011 * Math.sin(77 * t * t)
      phase += (tau / rate) * freq * breath
      air += (random(-1, 1) - air) * 0.084
      const voice =
        Math.sin(phase + 0.036 * Math.sin(phase * 0.5)) * 0.55 +
        Math.sin(phase * 2 - 0.68) * throat * 0.26 +
        Math.sin(phase * 3 + 1.1) * throat * throat * 0.102 +
        Math.sin(phase * 0.5 + 0.42) * 0.123
      out[start + i] += amp * env * (voice * (1 + 0.35 * air) + 0.23 * air)
    }
  }

  switch (key) {
    case 'tap':
      bubble(0, 0.12, 645, 288, 0.62)
      wash(0, 0.066, 0.5, 0.48, 0.06)
      break
    case 'start':
      bubble(0, 0.22, 174, 285, 0.46)
      wash(0, 0.33, 0.55, 0.18, 0.15)
      spray(0.01, 0.16, 0.099, 9)
      break
    case 'mark':
      glass(0, 0.46, 1035, 0.31)
      bubble(0, 0.16, 487, 1107, 0.25)
      wash(0, 0.048, 0.31, 0.57, 0.09)
      break
    case 'pick':
      bubble(0, 0.168, 334, 739, 0.36)
      glass(0.013, 0.39, 1467, 0.19)
      spray(0.025, 0.18, 0.13, 7)
      break
    case 'undo':
      wash(0, 0.4, 0.78, 0.17, 0.5)
      bubble(0.13, 0.28, 538, 135, 0.38)
      break
    case 'mist':
      spray(0.04, 0.63, 0.2, 32)
      wash(0.018, 0.91, 0.87, 0.35, 0.17)
      bubble(0.024, 0.16, 202, 903, 0.28)
      bubble(0.137, 0.085, 810, 231, 0.19)
      break
    case 'pass':
      wash(0, 0.71, 0.78, 0.24, 0.25)
      spray(0.04, 0.42, 0.16, 22)
      bubble(0.048, 0.36, 190, 547, 0.39)
      glass(0.146, 0.58, 828, 0.25)
      break
    case 'deliver':
      bubble(0, 0.28, 392, 156, 0.37)
      glass(0.008, 1.05, 721, 0.46)
      wash(0.015, 0.75, 0.66, 0.27, 0.21)
      spray(0.05, 0.65, 0.17, 24)
      break
    case 'release':
      wash(0, 0.98, 0.68, 0.19, 0.12)
      spray(0.018, 0.72, 0.12, 38)
      bubble(0, 0.34, 335, 100, 0.46)
      call(0.04, 1.8, 0.312, false)
      break
    case 'whale':
      wash(0, 1.53, 0.59, 0.13, 0.29)
      call(0, 2.76, 0.34, true)
      break
    case 'win':
      glass(0.03, 1.77, 519, 0.52)
      wash(0, 1.64, 0.82, 0.27, 0.19)
      bubble(0, 0.49, 369, 96, 0.49)
      spray(0.1, 1.16, 0.18, 50)
      call(0.28, 2.27, 0.245, true)
      break
  }
  return buffer
}

// The two channels run at unrelated rates to avoid a repeating, metronomic surf.
function surf(ctx, side) {
  const duration = side < 0 ? 5.77 : 6.423
  const buf = ctx.createBuffer(1, Math.round(duration * rate), rate)
  const out = buf.getChannelData(0)
  let lo = 0,
    bass = 0,
    foam = 0
  for (let i = 0; i < out.length; i++) {
    const noise = random(-1, 1)
    lo += (noise - lo) * 0.045
    bass += (lo - bass) * 0.015
    foam += (noise - foam) * 0.38
    const t = (tau * i) / out.length
    const window = Math.min(1, i / 250, (out.length - 1 - i) / 250)
    const swell = 0.52 - 0.33 * Math.cos(t) + 0.13 * Math.sin(2 * t + 0.83 * side)
    out[i] = window * ((lo - bass) * (0.28 + swell) + foam * 0.13 * swell * swell)
  }
  return buf
}

export class SeaAudio {
  constructor() {
    this.enabled = true
    this.active = false
    this.cache = new Map()
    this.voices = new Set()
    this.last = new Map()
    this.surge = 0
    this.prepare()
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 32))
    const work = [
      'tap',
      'start',
      'left',
      'right',
      'mark',
      'mist',
      'release',
      'pick',
      'pass',
      'deliver',
      'whale',
      'undo',
      'win',
    ]
    const cook = () => {
      if (!this.ctx || this.ctx.state === 'closed') return
      this.sample(work.shift())
      if (work.length) idle(cook)
    }
    idle(cook)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.sleep()
      else if (this.active && this.enabled) this.unlock()
    })
  }
  // Setting up an output device may be slow on the first page load.
  // Prepare it before the game becomes interactive, resume only on a gesture.
  prepare() {
    if (this.ctx && this.ctx.state !== 'closed') return
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return
    try {
      let ctx
      try {
        ctx = new Context({ latencyHint: 'interactive', sampleRate: 48000 })
      } catch {
        ctx = new Context()
      }
      const bus = ctx.createGain(),
        level = ctx.createGain(),
        limiter = ctx.createDynamicsCompressor()
      level.gain.value = 0
      limiter.threshold.value = -13
      limiter.knee.value = 9
      limiter.ratio.value = 10
      limiter.attack.value = 0.003
      limiter.release.value = 0.23
      bus.connect(limiter)
      limiter.connect(level)
      level.connect(ctx.destination)
      // Two damped, low-level reflections in a wide acoustic space.
      for (const side of [-1, 1]) {
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 1650
        const delay = ctx.createDelay(0.5),
          gain = ctx.createGain()
        delay.delayTime.value = side < 0 ? 0.238 : 0.357
        gain.gain.value = 0.162
        bus.connect(filter)
        filter.connect(delay)
        delay.connect(gain)
        gain.connect(filter)
        this.pan(ctx, gain, limiter, side * 0.69)
      }
      this.ctx = ctx
      this.bus = bus
      this.level = level
      this.limiter = limiter
      this.voices.clear()
      this.last.clear()
      this.primed = false
      this.live = false
    } catch {
      /* Effects remain optional when Web Audio output is unavailable. */
    }
  }
  pan(ctx, node, target, value) {
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner()
      pan.pan.value = value
      node.connect(pan)
      pan.connect(target)
    } else node.connect(target)
  }
  sample(key) {
    if (!this.cache.has(key)) {
      const b =
        key === 'left' ? surf(this.ctx, -1) : key === 'right' ? surf(this.ctx, 1) : render(this.ctx, key)
      this.cache.set(key, b)
    }
    return this.cache.get(key)
  }
  unlock() {
    if (!this.enabled || document.hidden) return
    this.prepare()
    if (!this.ctx) return
    this.active = true
    const ctx = this.ctx
    try {
      if (!this.primed) {
        const anchor = ctx.createBufferSource()
        anchor.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        anchor.connect(this.bus)
        anchor.start()
        this.primed = true
        for (const side of [-1, 1]) {
          const source = ctx.createBufferSource(),
            gain = ctx.createGain()
          source.buffer = this.sample(side < 0 ? 'left' : 'right')
          source.loop = true
          gain.gain.value = 0.122
          source.connect(gain)
          this.pan(ctx, gain, this.limiter, side * 0.68)
          source.start(ctx.currentTime, side < 0 ? 1.3 : 3.5)
        }
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (!this.live) {
        this.live = true
        this.level.gain.setTargetAtTime(0.55, ctx.currentTime, 0.016)
      }
    } catch {
      /* A failed unlock can be retried on the next pointer down. */
    }
  }
  sleep() {
    this.live = false
    if (!this.ctx) return
    // Fade before stopping a live sound to avoid a click on the mute button.
    const at = this.ctx.currentTime + (document.hidden ? 0 : 0.036)
    for (const v of this.voices) v.stop(at)
    this.voices.clear()
    this.last.clear()
    this.level.gain.setTargetAtTime(0, this.ctx.currentTime, 0.007)
    if (document.hidden) {
      this.ctx.suspend().catch(() => {})
    } else {
      setTimeout(() => {
        if (!this.live) this.ctx.suspend().catch(() => {})
      }, 60)
    }
  }
  setEnabled(enabled) {
    this.enabled = !!enabled
    if (!this.enabled) this.sleep()
    else if (this.active || navigator.userActivation?.isActive) this.unlock()
  }
  effect(key, x = 0.5) {
    if (!this.live || !Object.prototype.hasOwnProperty.call(mix, key) || document.hidden) return
    const ctx = this.ctx,
      now = ctx.currentTime
    const [gap, amp] = mix[key]
    // Leave room for a completion burst even if many relays fire together.
    const cap = key === 'win' ? 36 : 35
    if (now - (this.last.get(key) ?? -10) < gap || this.voices.size >= cap) return
    // A quick chain widens the spray and fills the opposite stereo channel.
    // Long gaps bring back the quiet, isolated water drop.
    const passed = key === 'pass' || key === 'deliver'
    if (passed) {
      const elapsed = now - Math.max(this.last.get('pass') ?? -10, this.last.get('deliver') ?? -10)
      this.surge = elapsed < 1.4 ? Math.min(4, this.surge + 1) : 0
    }
    this.last.set(key, now)
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    source.buffer = this.sample(key)
    const variance = key === 'whale' || key === 'release' ? 0.134 : 0.068
    source.playbackRate.value = random(1 - variance, 1 + variance)
    gain.gain.value = key === 'mist' ? amp * (0.18 + this.surge * 0.18) : amp
    source.connect(gain)
    this.pan(
      ctx,
      gain,
      this.bus,
      Number.isFinite(x) ? Math.max(-0.62, Math.min(0.62, (x - 0.5) * 1.24)) : 0,
    )
    this.voices.add(source)
    source.onended = () => this.voices.delete(source)
    source.start(now)
    if (passed && this.surge) this.effect('mist', 1 - x)
  }
}
