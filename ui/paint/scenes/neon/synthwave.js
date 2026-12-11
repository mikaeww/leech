// Synthwave: a striped sun setting behind wireframe mountains, a neon grid running to the horizon, stars above.
import { fade, grey, n, seeded, stars, svgImage } from '../draw.js'

// The floor's grid seen in perspective from below the horizon: rows closer together towards it, columns meeting
// at the vanishing point.
function grid (cx, horizon, bottom, w) {
  const rows = Array.from({ length: 9 }, (_, i) => {
    const y = horizon + (bottom - horizon) * ((i + 1) / 9) ** 2.2
    return `M${-w} ${n(y)}H${2 * w}`
  }).join('')
  const columns = Array.from({ length: 15 }, (_, i) => {
    const x = cx + (i - 7) * w * 0.22
    return `M${n(cx + (x - cx) * 0.06)} ${horizon}L${n(x)} ${bottom}`
  }).join('')
  return rows + columns
}

const mountains = (y, s) => `M${-10 * s} ${y}L${30 * s} ${y - 40 * s}L${52 * s} ${y - 18 * s}L${80 * s} ${y - 58 * s}L${112 * s} ${y - 6 * s}L${150 * s} ${y - 36 * s}L${178 * s} ${y - 14 * s}L${210 * s} ${y - 50 * s}L${250 * s} ${y}Z`

// The sun's stripes: gaps that widen towards its foot, cut out with a mask.
function stripes (id, cx, cy, r) {
  const gaps = Array.from({ length: 6 }, (_, i) => `<rect x="${cx - r}" y="${n(cy + r * (0.05 + i * 0.16))}" width="${2 * r}" height="${n(r * (0.03 + i * 0.022))}" fill="black"/>`).join('')
  return `<mask id="${id}"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="white"/>${gaps}</mask>`
}

function side () {
  const rnd = seeded(111)
  const ground = fade('synth-sun', 'p1', 'p2') + stripes('synth-stripes', 120, 330, 72) +
    '<circle class="p2" cx="120" cy="330" r="118" opacity="0.12"/>' +
    '<circle cx="120" cy="330" r="72" fill="url(#synth-sun)" mask="url(#synth-stripes)"/>' +
    `<path class="p5" d="${mountains(372, 0.96)}"/><path class="l6" stroke-width="0.8" d="${mountains(372, 0.96)}"/>` +
    '<rect class="p5" x="0" y="370" width="240" height="150"/>' +
    `<path class="l4" stroke-width="0.7" opacity="0.85" d="${grid(120, 370, 520, 240)}"/>` +
    '<path class="l6 shimmer" stroke-width="1.4" d="M0 370H240"/>'
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true">${stars(rnd, 46, 280, 3)}</svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(113)
  const body = `<rect width="${W}" height="${H}" fill="${grey(0)}"/>` +
    Array.from({ length: 120 }, () => `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * 520)}" r="${n(1 + rnd() * 2)}" fill="${grey(150 + Math.round(rnd() * 100))}"/>`).join('') +
    `<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${grey(255)}"/><stop offset="1" stop-color="${grey(150)}"/></linearGradient>` +
    stripes('stripes', 800, 520, 300) + `<circle cx="800" cy="520" r="460" fill="${grey(255)}" opacity="0.08"/>` +
    `<circle cx="800" cy="520" r="300" fill="url(#sun)" mask="url(#stripes)"/>` +
    `<path d="${mountains(700, 6.67)}" fill="${grey(0)}" stroke="${grey(200)}" stroke-width="4"/>` +
    `<rect y="700" width="${W}" height="${H - 700}" fill="${grey(0)}"/>` +
    `<path d="${grid(800, 700, H, W)}" stroke="${grey(160)}" stroke-width="4" fill="none"/><path d="M0 700H${W}" stroke="${grey(255)}" stroke-width="6"/>`
  return svgImage(W, H, body)
}

export const synthwave = { name: 'Synthwave', title: 'Synthwave', side, picture }
