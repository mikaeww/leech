// The beach: the sun going down into the sea behind two palms, its light trembling on the water.
import { fade, grey, n, seeded, stars, svgImage } from './draw.js'

// A palm: a leaning trunk from its foot to its crown, and fronds drooping from the crown in a fan.
function palm (x, base, h, lean, paint) {
  const tx = x + lean
  const ty = base - h
  const trunk = `<path ${paint.trunk} stroke-width="${n(h * 0.035)}" stroke-linecap="round" d="M${x} ${base}Q${n(x + lean * 0.15)} ${n(base - h * 0.55)} ${tx} ${ty}"/>`
  const fronds = [-150, -115, -70, -30, 10, 45].map(angle => {
    const a = angle * Math.PI / 180
    const len = h * 0.42
    const tip = [tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.5 + len * 0.45]
    const bend = [tx + Math.cos(a) * len * 0.5, ty + Math.sin(a) * len * 0.6 - len * 0.12]
    return `<path ${paint.leaf} d="M${tx} ${ty}Q${n(bend[0])} ${n(bend[1] - 4)} ${n(tip[0])} ${n(tip[1])}Q${n(bend[0])} ${n(bend[1] + 5)} ${tx} ${n(ty + 3)}Z"/>`
  }).join('')
  return trunk + fronds
}

const gull = (x, y, s) => `<path class="l6" stroke-width="0.8" opacity="0.7" d="M${x - s} ${y}q${s / 2} ${-s / 2} ${s} 0q${s / 2} ${-s / 2} ${s} 0"/>`

// The sun sits on the horizon at 380; the sea, the sand and the palms are drawn over its lower half.
function side () {
  const rnd = seeded(41)
  const glints = Array.from({ length: 12 }, (_, i) => {
    const w = 64 - i * 4.5
    return `<rect class="p5 shimmer" x="${n(150 - w / 2 + (rnd() - 0.5) * 10)}" y="${384 + i * 6}" width="${n(w)}" height="1.6" rx="0.8"/>`
  }).join('')
  const ground = fade('beach-sun', 'p1', 'p2') +
    '<circle class="p2" cx="150" cy="380" r="130" opacity="0.08"/><circle class="p2" cx="150" cy="380" r="86" opacity="0.16"/>' +
    '<circle cx="150" cy="378" r="48" fill="url(#beach-sun)"/>' +
    '<path class="p6" opacity="0.55" d="M0 380L0 352C20 350 34 362 58 366C76 370 92 376 104 380Z"/>' +
    `<rect class="p3" x="0" y="380" width="240" height="140"/><g opacity="0.75">${glints}</g>` +
    '<path class="p4" d="M0 520L0 468C60 456 150 462 240 450L240 520Z"/>' +
    '<path class="l1" stroke-width="1" opacity="0.5" d="M0 467C60 455 150 461 240 449"/>' +
    palm(22, 524, 250, 34, { trunk: 'class="l6"', leaf: 'class="p6"' }) +
    palm(222, 524, 150, -18, { trunk: 'class="l6"', leaf: 'class="p6"' })
  const sky = stars(rnd, 14, 160, 3) + gull(70, 230, 6) + gull(92, 214, 4) + gull(180, 250, 5)
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true">${sky}</svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(43)
  const glints = Array.from({ length: 22 }, (_, i) => {
    const w = 420 - i * 17
    return `<rect x="${n(1000 - w / 2 + (rnd() - 0.5) * 60)}" y="${650 + i * 11}" width="${n(w)}" height="5" fill="${grey(200 - i * 6)}"/>`
  }).join('')
  const body = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${grey(10)}"/><stop offset="1" stop-color="${grey(120)}"/></linearGradient>` +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="1000" cy="640" r="330" fill="${grey(255)}" opacity="0.12"/><circle cx="1000" cy="640" r="200" fill="${grey(255)}" opacity="0.2"/><circle cx="1000" cy="636" r="130" fill="${grey(250)}"/>` +
    `<rect y="640" width="${W}" height="${H - 640}" fill="${grey(24)}"/>${glints}` +
    `<path d="M0 640L0 580C120 570 260 610 420 640Z" fill="${grey(8)}"/>` +
    `<path d="M0 ${H}L0 900C500 860 1100 880 ${W} 850L${W} ${H}Z" fill="${grey(70)}"/>` +
    `<g transform="scale(4.2)">${palm(30, 250, 240, 40, { trunk: `stroke="${grey(0)}" fill="none"`, leaf: `fill="${grey(0)}"` })}</g>` +
    `<g transform="translate(1400 0) scale(3)">${palm(20, 345, 150, -24, { trunk: `stroke="${grey(0)}" fill="none"`, leaf: `fill="${grey(0)}"` })}</g>` +
    `<g transform="scale(6)" stroke="${grey(170)}" fill="none">${gull(60, 40, 6).replace('class="l6" ', '')}${gull(80, 30, 4).replace('class="l6" ', '')}</g>`
  return svgImage(W, H, body)
}

export const beach = { name: 'Beach', title: 'Beach at sunset', side, picture }
