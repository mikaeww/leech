// The cabin: a wooden house with lit windows on a misty slope of firs, after the owner's rainy-forest wallpaper.
import { ground, grey, particles, pine, seeded, svgImage, woods } from './draw.js'

// A gabled house standing on `by`, `w` wide; `paint` gives each part its fill (classes in the sidebar, greys in
// the picture), so both draw the same house.
function house (cx, by, w, paint) {
  const h = w * 0.5
  const peak = w * 0.62
  const top = by - h
  return `<rect ${paint.roof} x="${cx + w * 0.2}" y="${top - peak * 0.8}" width="${w * 0.09}" height="${w * 0.3}"/>` +
    `<path ${paint.roof} d="M${cx - w / 2 - w * 0.14} ${top + w * 0.06}L${cx} ${top - peak}L${cx + w / 2 + w * 0.14} ${top + w * 0.06}Z"/>` +
    `<path ${paint.wood} d="M${cx - w / 2 + w * 0.04} ${top}L${cx} ${top - peak + w * 0.13}L${cx + w / 2 - w * 0.04} ${top}Z"/>` +
    `<rect ${paint.wood} x="${cx - w / 2}" y="${top}" width="${w}" height="${h}"/>` +
    `<rect ${paint.balcony} x="${cx - w / 2 - w * 0.08}" y="${by - h * 0.55}" width="${w * 1.16}" height="${w * 0.07}"/>` +
    [[cx - w * 0.07, top - peak * 0.42], [cx - w * 0.34, by - h * 0.4], [cx + w * 0.2, by - h * 0.4], [cx - w * 0.3, top + h * 0.1], [cx + w * 0.16, top + h * 0.1]]
      .map(([x, y]) => `<rect ${paint.lit} x="${x}" y="${y}" width="${w * 0.14}" height="${w * 0.11}"/>`).join('')
}

// Mist between two layers of slope: the window's colour lifted towards fog, strongest in the middle of the band.
const mist = (id, y, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mist-out"/><stop offset="0.5" class="mist-in"/><stop offset="1" class="mist-out"/></linearGradient>` +
  `<rect x="0" y="${y}" width="240" height="${h}" fill="url(#${id})"/>`

// Slopes of firs rising to the right, mist between them, the house in a clearing and two tall firs framing it.
function side () {
  const rnd = seeded(31)
  const fir = { width: 0.34 }
  const smoke = [0, 1, 2].map(i => `<circle class="smoke" cx="${156 + i * 3}" cy="${392 - i * 9}" r="${3 + i * 1.5}"/>`).join('')
  const forest = `<path class="far" d="${woods(rnd, 240, 520, { ...fir, from: -6, to: 250, gap: 9, at: x => 250 - x * 0.35 + 4 * Math.sin(x / 13), low: 26, high: 56 })}"/>` +
    mist('cabin-mist-1', 150, 190) +
    `<path class="mid" d="${woods(rnd, 240, 520, { ...fir, from: -6, to: 250, gap: 13, at: x => 360 - x * 0.18 + 3 * Math.sin(x / 17), low: 44, high: 96 })}"/>` +
    mist('cabin-mist-2', 330, 120) +
    `<g class="cabin">${house(140, 462, 62, { roof: 'class="roof"', wood: 'class="wood"', balcony: 'class="balcony"', lit: 'class="lit"' })}</g>` + smoke +
    `<path class="near" d="M0 520L0 466C70 458 170 462 240 468L240 520Z${pine(rnd, 8, 600, 560, 120)}${pine(rnd, 236, 580, 480, 108)}${pine(rnd, 74, 540, 150, 52)}"/>`
  const rain = particles(seeded(5), 'fall rain', 160, (x, y) => `<path class="drop" d="M${x} ${y}l-2.5 13"/>`)
  return `<svg class="forest" viewBox="0 0 240 520" aria-hidden="true">${forest}</svg>${rain}`
}

// The same valley wide and in greys: fog lightens what is far, the house's windows are the brightest thing in it.
function picture () {
  const rnd = seeded(12)
  const W = 1600
  const H = 1000
  const fog = (id, y, h, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${grey(v)}" stop-opacity="0"/><stop offset="0.5" stop-color="${grey(v)}" stop-opacity="0.55"/><stop offset="1" stop-color="${grey(v)}" stop-opacity="0"/></linearGradient>` +
    `<rect y="${y}" width="${W}" height="${h}" fill="url(#${id})"/>`
  const near = ground(900, 14, 220)
  const body = `<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${grey(96)}"/><stop offset="0.5" stop-color="${grey(52)}"/></linearGradient>` +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<path d="${woods(rnd, W, H, { from: -20, to: W + 20, gap: 20, at: x => 330 - x * 0.28 + 14 * Math.sin(x / 70), low: 70, high: 140, width: 0.34 })}" fill="${grey(12)}"/>` +
    fog('fog1', 180, 420, 120) +
    `<path d="${woods(rnd, W, H, { from: -20, to: W + 20, gap: 32, at: x => 640 - x * 0.12 + 10 * Math.sin(x / 90), low: 120, high: 230, width: 0.34 })}" fill="${grey(4)}"/>` +
    fog('fog2', 560, 260, 100) +
    house(1000, 760, 250, { roof: `fill="${grey(80)}"`, wood: `fill="${grey(4)}"`, balcony: `fill="${grey(120)}"`, lit: `fill="${grey(245)}"` }) +
    `<path d="${woods(rnd, W, H, { from: -30, to: W + 30, gap: 80, at: near, low: 110, high: 190, width: 0.36 })}" fill="${grey(0)}"/>` +
    Array.from({ length: 260 }, () => `<path d="M${Math.round(rnd() * W)} ${Math.round(rnd() * H)}l-9 46" stroke="${grey(70)}" stroke-width="2"/>`).join('') +
    `<path d="${pine(rnd, 110, H + 120, 1080, 380)}${pine(rnd, 1500, H + 100, 1000, 360)}${pine(rnd, 1330, near(1330) + 30, 380, 140)}" fill="${grey(0)}"/>`
  return svgImage(W, H, body)
}

export const cabin = { name: 'Cabin', title: 'Cabin in the rain', side, picture }
