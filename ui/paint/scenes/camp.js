// The camp: pines, a tent and a campfire along the sidebar under stars, and the camp at night on a new tab.
import { ground, grey, hill, n, pine, seeded, svgImage, woods } from './draw.js'

function flame (x, base, size) {
  const s = v => n(v * size)
  return `<g class="flame"><path class="flame-outer" d="M${x} ${base - s(30)}C${x + s(4)} ${base - s(18)} ${x + s(12)} ${base - s(14)} ${x + s(10)} ${base - s(4)}C${x + s(9)} ${base + s(1)} ${x - s(9)} ${base + s(1)} ${x - s(10)} ${base - s(4)}C${x - s(11)} ${base - s(13)} ${x - s(3)} ${base - s(16)} ${x} ${base - s(30)}Z"/>` +
    `<path class="flame-core" d="M${x} ${base - s(17)}C${x + s(3)} ${base - s(10)} ${x + s(6)} ${base - s(7)} ${x + s(5)} ${base - s(3)}C${x + s(4)} ${base} ${x - s(4)} ${base} ${x - s(5)} ${base - s(3)}C${x - s(6)} ${base - s(7)} ${x - s(2)} ${base - s(10)} ${x} ${base - s(17)}Z"/></g>`
}

function tent (x, base, w, h) {
  const top = `${x} ${base - h}`
  return `<path class="tent" d="M${x - w / 2} ${base}L${top}L${x + w / 2} ${base}Z"/>` +
    `<path class="tent-lit" d="M${top}L${x + w / 2} ${base}L${x + w * 0.08} ${base}Z"/>` +
    `<path class="tent-door" d="M${x} ${base - h * 0.62}L${x - w * 0.14} ${base}L${x + w * 0.1} ${base}Z"/>`
}

const logs = (x, base) => `<path class="logs" d="M${x - 13} ${base}L${x + 9} ${base - 7}L${x + 11} ${base - 3}L${x - 11} ${base + 2}Z M${x + 13} ${base}L${x - 9} ${base - 7}L${x - 11} ${base - 3}L${x + 11} ${base + 2}Z"/>`

// The sidebar's sky (stars and a thin moon) at the top, its forest at the bottom; both scale with the sidebar's width.
function side () {
  const rnd = seeded(18)
  const stars = Array.from({ length: 26 }, () => `<circle class="star" cx="${n(rnd() * 240)}" cy="${n(8 + rnd() * 300)}" r="${n(0.5 + rnd() * 0.8)}" opacity="${n(0.2 + rnd() * 0.5)}"/>`).join('')
  const moon = '<path class="moon" d="M196 50a15 15 0 1 0 16 20a12 12 0 1 1 -16 -20Z"/>'
  const flies = [[176, 300], [42, 262], [206, 236], [120, 280], [80, 318]].map(([x, y]) => `<circle class="firefly" cx="${x}" cy="${y}" r="1.3"/>`).join('')
  const forest = `<path class="far" d="${woods(rnd, 240, 360, { from: -8, to: 252, gap: 15, at: ground(304, 4, 23), low: 34, high: 74, width: 0.5 })}"/>` +
    `<path class="mid" d="${woods(rnd, 240, 360, { from: -4, to: 250, gap: 30, at: ground(340, 3, 31), low: 70, high: 150, width: 0.46 })}"/>` +
    '<radialGradient id="camp-glow"><stop offset="0" class="glow-in"/><stop offset="1" class="glow-out"/></radialGradient>' +
    '<circle class="glow" cx="160" cy="346" r="58" fill="url(#camp-glow)"/>' +
    `<path class="near" d="M0 360L0 352C60 346 180 348 240 350L240 360Z${pine(rnd, 10, 396, 380, 100)}${pine(rnd, 232, 390, 330, 90)}${pine(rnd, 206, 368, 130, 54)}"/>` +
    tent(92, 353, 62, 46) + logs(160, 352) + flame(160, 350, 1) + flies
  return `<svg class="sky" viewBox="0 0 240 320" aria-hidden="true">${moon}${stars}</svg>` +
    `<svg class="forest" viewBox="0 0 240 360" aria-hidden="true">${forest}</svg>`
}

/** The camp at night as an image URL, wide, the moon at the top left and the fire at the bottom right. */
function picture () {
  const rnd = seeded(7)
  const W = 1600
  const H = 1000
  const stars = Array.from({ length: 160 }, () => `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * 600)}" r="${n(1 + rnd() * 2)}" fill="${grey(110 + Math.round(rnd() * 145))}"/>`).join('')
  // Light as white fading out, so a glow brightens what is under it instead of drawing a disc.
  const glow = (id, peak, edge) => `<radialGradient id="${id}"><stop offset="0" stop-color="${grey(peak)}"/><stop offset="${edge}" stop-color="${grey(peak)}" stop-opacity="0.35"/><stop offset="1" stop-color="${grey(peak)}" stop-opacity="0"/></radialGradient>`
  const near = ground(940, 10, 260)
  const body = `<defs>${glow('halo', 90, 0.3)}${glow('fire', 255, 0.2)}` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${grey(0)}"/><stop offset="1" stop-color="${grey(30)}"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}` +
    `<circle cx="330" cy="220" r="240" fill="url(#halo)"/><circle cx="330" cy="220" r="62" fill="${grey(255)}"/>` +
    `<path d="${hill(W, H, ground(600, 46, 140))}" fill="${grey(44)}"/>` +
    `<path d="${woods(rnd, W, H, { from: -20, to: W + 20, gap: 40, at: ground(760, 12, 170), low: 80, high: 190, width: 0.46 })}" fill="${grey(0)}"/>` +
    `<circle cx="1180" cy="900" r="330" fill="url(#fire)"/>` +
    `<path d="${woods(rnd, W, H, { from: -30, to: 700, gap: 120, at: near, low: 260, high: 460, width: 0.42 })}${pine(rnd, 1520, near(1520) + 30, 840, 300)}${pine(rnd, 1390, near(1390) + 20, 420, 170)}${pine(rnd, 70, H, 940, 320)}" fill="${grey(0)}"/>` +
    `<ellipse cx="1180" cy="960" rx="320" ry="44" fill="url(#fire)" opacity="0.6"/>` +
    `<path d="M880 955L990 800L1100 955Z" fill="${grey(20)}"/><path d="M990 800L1100 955L1010 955Z" fill="${grey(160)}"/><path d="M990 862L970 955L1004 955Z" fill="${grey(0)}"/>` +
    `<g fill="${grey(255)}" transform="translate(1180 950) scale(3.6) translate(-160 -350)">${flame(160, 350, 1)}</g>`
  return svgImage(W, H, body)
}

export const camp = { name: 'Camp', title: 'Camp at night', side, picture }
