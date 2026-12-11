// Cherry blossom night: a full moon behind a blossoming branch, a torii on a hill, a pagoda and a snowy peak far off,
// petals drifting down.
import { grey, n, particles, seeded, svgImage } from './draw.js'

// A branch growing in from the left edge, with twigs, and blossom clusters along both.
function branch (rnd, attrs) {
  const limbs = [
    [[-4, 40], [50, 34], [110, 62], [170, 58]],
    [[60, 38], [84, 16], [118, 8]],
    [[104, 60], [126, 90], [150, 104]],
    [[20, 37], [34, 70], [26, 96]]
  ]
  const wood = limbs.map((pts, i) => `<path ${attrs.wood} stroke-width="${i ? 1.8 : 3.6}" stroke-linecap="round" d="M${pts.map(p => p.join(' ')).join('L')}"/>`).join('')
  const blossoms = limbs.flat().flatMap(([x, y]) => Array.from({ length: 5 }, () =>
    `<circle ${rnd() > 0.35 ? attrs.light : attrs.deep} cx="${n(x + (rnd() - 0.5) * 22)}" cy="${n(y + (rnd() - 0.5) * 16)}" r="${n(2 + rnd() * 3)}"/>`)).join('')
  return wood + blossoms
}

function torii (x, base, w, attrs) {
  const h = w * 0.85
  return `<g ${attrs}><rect x="${n(x - w * 0.36)}" y="${n(base - h)}" width="${n(w * 0.08)}" height="${n(h)}"/><rect x="${n(x + w * 0.28)}" y="${n(base - h)}" width="${n(w * 0.08)}" height="${n(h)}"/>` +
    `<rect x="${n(x - w * 0.44)}" y="${n(base - h * 0.78)}" width="${n(w * 0.88)}" height="${n(w * 0.06)}"/>` +
    `<path d="M${n(x - w * 0.6)} ${n(base - h * 1.02)}Q${x} ${n(base - h * 0.92)} ${n(x + w * 0.6)} ${n(base - h * 1.02)}L${n(x + w * 0.56)} ${n(base - h * 0.92)}Q${x} ${n(base - h * 0.84)} ${n(x - w * 0.56)} ${n(base - h * 0.92)}Z"/></g>`
}

function pagoda (x, base, s) {
  return Array.from({ length: 4 }, (_, i) => {
    const y = base - i * s * 0.9
    const w = s * (1.4 - i * 0.22)
    return `M${n(x - w)} ${n(y - s * 0.5)}Q${x} ${n(y - s * 0.75)} ${n(x + w)} ${n(y - s * 0.5)}L${n(x + w * 0.5)} ${n(y - s * 0.35)}L${n(x + w * 0.5)} ${n(y)}L${n(x - w * 0.5)} ${n(y)}L${n(x - w * 0.5)} ${n(y - s * 0.35)}Z`
  }).join('') + `M${x - 0.6} ${n(base - s * 3.4)}h1.2v${n(s * 0.8)}h-1.2Z`
}

function side () {
  const rnd = seeded(81)
  const sky = '<circle class="p1" cx="150" cy="150" r="60" opacity="0.08"/><circle class="p1" cx="150" cy="150" r="34" opacity="0.92"/>' +
    `<g transform="translate(0 46)">${branch(rnd, { wood: 'class="l5"', light: 'class="p2"', deep: 'class="p3"' })}</g>`
  const ground = '<path class="far" d="M0 420L70 380C100 340 120 322 140 320C160 322 180 340 210 380L240 400L240 520L0 520Z"/>' +
    '<path class="p6" opacity="0.4" d="M118 334C128 324 134 320 140 320C146 320 152 324 162 334L154 338L147 333L140 340L132 333L125 339Z"/>' +
    `<path class="mid" d="${pagoda(50, 452, 16)}M0 520L0 450C60 440 120 452 240 444L240 520Z"/>` +
    '<path class="near" d="M0 520L0 488C70 470 150 470 240 486L240 520Z"/>' + torii(160, 478, 56, 'class="p4"')
  const petals = particles(seeded(82), 'fall petals', 60, (x, y) => `<ellipse class="${x % 2 > 1 ? 'p2' : 'p3'}" opacity="0.85" cx="${x}" cy="${y}" rx="2" ry="1.1" transform="rotate(${Math.round(x * 37 % 180)} ${x} ${y})"/>`)
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true">${sky}</svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>${petals}`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(83)
  const body = `<rect width="${W}" height="${H}" fill="${grey(10)}"/>` +
    `<circle cx="1050" cy="260" r="330" fill="${grey(255)}" opacity="0.1"/><circle cx="1050" cy="260" r="170" fill="${grey(250)}"/>` +
    `<path d="M300 760L800 420C880 370 940 350 1000 350C1060 350 1120 370 1200 420L1700 760Z" fill="${grey(40)}"/>` +
    `<path d="M880 400C930 362 970 350 1000 350C1030 350 1070 362 1120 400L1090 412L1050 396L1000 420L955 398L912 414Z" fill="${grey(190)}"/>` +
    `<path d="${pagoda(330, 800, 70)}M0 ${H}L0 790C400 760 900 800 ${W} 770L${W} ${H}Z" fill="${grey(14)}"/>` +
    `<path d="M0 ${H}L0 900C500 850 1100 850 ${W} 890L${W} ${H}Z" fill="${grey(0)}"/>` +
    torii(1180, 905, 300, `fill="${grey(110)}"`) +
    `<g transform="scale(6.5)">${branch(rnd, { wood: `stroke="${grey(0)}" fill="none"`, light: `fill="${grey(220)}"`, deep: `fill="${grey(150)}"` })}</g>` +
    Array.from({ length: 70 }, () => `<ellipse cx="${n(rnd() * W)}" cy="${n(rnd() * H)}" rx="9" ry="5" fill="${grey(200)}"/>`).join('')
  return svgImage(W, H, body)
}

export const sakura = { name: 'Sakura', title: 'Cherry blossom night', side, picture }
