// The city: a skyline at night in the rain, lit windows in three depths, a neon sign and a blinking mast.
import { grey, n, particles, seeded, svgImage } from '../draw.js'

const LIGHTS = ['p1', 'p1', 'p1', 'p2', 'p3']

// A row of towers standing on `base`, each with a grid of windows of which some are lit; `s` scales the towers and
// their windows together, so the wide picture gets windows it can show. Also says where the tallest roof is.
function towers (rnd, { base, low, high, from, to, lit, glass = 1, s = 1 }) {
  let blocks = ''
  let windows = ''
  let peak = [0, base]
  for (let x = from; x < to;) {
    const w = (14 + rnd() * 20) * s
    const h = low + rnd() * (high - low)
    blocks += `M${n(x)} ${base}V${n(base - h)}H${n(x + w)}V${base}Z`
    if (base - h < peak[1]) peak = [x + w / 2, base - h]
    for (let wy = base - h + 6 * s; wy < base - 6 * s; wy += 7 * s) {
      for (let wx = x + 3 * s; wx < x + w - 4 * s; wx += 5 * s) {
        if (rnd() < lit) windows += `<rect class="${LIGHTS[Math.floor(rnd() * LIGHTS.length)]}${rnd() < 0.08 ? ' blink' : ''}" opacity="${glass}" x="${n(wx)}" y="${n(wy)}" width="${n(2.4 * s)}" height="${n(3.2 * s)}"/>`
      }
    }
    x += w + rnd() * 3 * s
  }
  return { blocks, windows, peak }
}

function side () {
  const rnd = seeded(101)
  const far = towers(rnd, { base: 470, low: 120, high: 300, from: -6, to: 246, lit: 0.18, glass: 0.45 })
  const mid = towers(rnd, { base: 494, low: 70, high: 190, from: -10, to: 250, lit: 0.26, glass: 0.7 })
  const near = towers(rnd, { base: 520, low: 30, high: 110, from: -8, to: 250, lit: 0.3, glass: 0.95 })
  const [mx, my] = far.peak
  const ground = '<ellipse class="p3" cx="120" cy="470" rx="200" ry="90" opacity="0.12"/>' +
    `<path class="far" d="${far.blocks}M${n(mx - 0.6)} ${n(my)}v-26h1.2v26Z"/>${far.windows}<circle class="p4 blink" cx="${n(mx)}" cy="${n(my - 27)}" r="2"/>` +
    `<path class="mid" d="${mid.blocks}"/>${mid.windows}` +
    `<path class="p5" d="${near.blocks}"/>${near.windows}` +
    '<rect class="l3" stroke-width="3" opacity="0.25" x="196" y="404" width="14" height="44" rx="3"/><rect class="l3 shimmer" stroke-width="1.2" x="196" y="404" width="14" height="44" rx="3"/>' +
    '<circle class="p2 blink" cx="203" cy="416" r="2.4"/><circle class="p3" cx="203" cy="426" r="2.4"/><circle class="p2 blink" cx="203" cy="436" r="2.4"/>'
  const rain = particles(seeded(102), 'fall rain', 150, (x, y) => `<path class="drop" d="M${x} ${y}l-2 12"/>`)
  return `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>${rain}`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(103)
  const layer = (spec, fill, lit) => {
    const t = towers(rnd, { ...spec, from: -40, to: W + 40, s: 5.5 })
    return `<path d="${t.blocks}" fill="${grey(fill)}"/>` + t.windows.replace(/class="[^"]*" opacity="[^"]*"/g, `fill="${grey(lit)}"`)
  }
  const body = `<linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stop-color="${grey(0)}"/><stop offset="1" stop-color="${grey(70)}"/></linearGradient>` +
    `<rect width="${W}" height="${H}" fill="url(#glow)"/>` +
    layer({ base: 820, low: 300, high: 640, lit: 0.16 }, 22, 110) +
    layer({ base: 920, low: 180, high: 420, lit: 0.24 }, 8, 180) +
    layer({ base: 1000, low: 60, high: 220, lit: 0.3 }, 0, 245) +
    Array.from({ length: 220 }, () => `<path d="M${Math.round(rnd() * W)} ${Math.round(rnd() * H)}l-7 40" stroke="${grey(80)}" stroke-width="2"/>`).join('')
  return svgImage(W, H, body)
}

export const city = { name: 'City', title: 'City in the rain', side, picture }
