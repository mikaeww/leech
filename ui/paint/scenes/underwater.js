// Under the sea: light falling in from the surface, kelp swaying over a coral reef, fish passing, bubbles rising.
import { grey, n, particles, seeded, svgImage, swimmers } from './draw.js'

// A strand of kelp as a ribbon that waves up from its foot.
function kelp (rnd, x, base, h, attrs) {
  const steps = 10
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const y = base - h * i / steps
    const sway = Math.sin(i * 0.9 + x) * 5
    const w = 3.2 * (1 - i / steps * 0.6) + rnd() * 0.8
    left.push(`${n(x + sway - w)} ${n(y)}`)
    right.unshift(`${n(x + sway + w)} ${n(y)}`)
  }
  return `<path ${attrs} d="M${left.join('L')}L${right.join('L')}Z"/>`
}

const fish = (x, y, s, cls) => `<path class="${cls}" d="M${x} ${y}c${n(s * 0.6)} ${n(-s * 0.55)} ${n(s * 1.6)} ${n(-s * 0.55)} ${n(s * 2.2)} 0l${n(s * 0.7)} ${n(-s * 0.45)}v${n(s * 0.9)}l${n(-s * 0.7)} ${n(-s * 0.45)}c${n(-s * 0.6)} ${n(s * 0.55)} ${n(-s * 1.6)} ${n(s * 0.55)} ${n(-s * 2.2)} 0Z"/>`

// Coral: a cluster of rounded tubes of two colours, and a fan behind them.
function reef (rnd, x, base) {
  const tubes = Array.from({ length: 5 }, (_, i) => {
    const h = 14 + rnd() * 22
    return `<rect class="${i % 2 ? 'p3' : 'p4'}" x="${n(x + i * 6 - 14)}" y="${n(base - h)}" width="5" height="${n(h + 4)}" rx="2.5"/>`
  }).join('')
  return `<path class="p3" opacity="0.55" d="M${x + 18} ${base}C${x - 4} ${base - 30} ${x + 18} ${base - 52} ${x + 30} ${base - 40}C${x + 46} ${base - 50} ${x + 52} ${base - 20} ${x + 30} ${base}Z"/>` + tubes
}

function side () {
  const rnd = seeded(61)
  const rays = [[30, 10, 70], [92, 18, 54], [150, 14, 80], [206, 12, 50]].map(([x, w, spread]) =>
    `<path class="p1 shimmer" d="M${x - w} 0L${x + w} 0L${x + w + spread} 400L${x - w - spread * 0.4} 400Z"/>`).join('')
  const strands = [12, 30, 52, 176, 196, 222].map(x => kelp(rnd, x, 530, 150 + rnd() * 190, 'class="p2 sway"')).join('')
  const ground = strands + '<path class="near" d="M0 520L0 488C40 478 70 470 110 480C150 490 190 474 240 482L240 520Z"/>' +
    reef(rnd, 84, 492) + reef(rnd, 150, 496) + '<path class="p6" d="M0 520L0 506C80 498 160 504 240 498L240 520Z"/>'
  const school = swimmers(rnd, 14, 250, 460, (x, y) => fish(x, y, 2.4 + (x * 7 % 3), x % 3 > 1 ? 'p5' : 'mid'))
  const bubbles = particles(seeded(62), 'rise bubbles', 46, (x, y) => `<circle class="l1" stroke-width="0.6" opacity="0.5" cx="${x}" cy="${y}" r="${n(0.8 + (x * 13 % 10) / 6)}"/>`)
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true"><g opacity="0.08">${rays}</g></svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>${school}${bubbles}`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(63)
  const rays = [[200, 40, 300], [560, 60, 260], [900, 50, 380], [1300, 70, 300]].map(([x, w, spread]) =>
    `<path d="M${x - w} 0L${x + w} 0L${x + w + spread} ${H}L${x - w - spread * 0.4} ${H}Z" fill="${grey(255)}" opacity="0.06"/>`).join('')
  const school = Array.from({ length: 40 }, () => fish(n(700 + rnd() * 600), n(300 + rnd() * 260), 12 + rnd() * 8, '').replace('class=""', `fill="${grey(220)}"`)).join('')
  const strands = Array.from({ length: 14 }, (_, i) => kelp(rnd, i < 7 ? i * 40 + 20 : 1300 + (i - 7) * 45, H + 20, 300 + rnd() * 500, `fill="${grey(0)}"`)).join('')
  const body = `<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${grey(8)}"/><stop offset="0.7" stop-color="${grey(0)}"/></linearGradient>` +
    `<rect width="${W}" height="${H}" fill="url(#deep)"/>${rays}${school}` +
    `<g transform="translate(0 ${H}) scale(6.6 3) translate(0 -520)"><path d="M0 520L0 488C40 478 70 470 110 480C150 490 190 474 240 482L240 520Z" fill="${grey(14)}"/></g>` +
    `<g transform="translate(560 ${H - 20}) scale(4) translate(-84 -492)">${reef(rnd, 84, 492).replace(/class="p\d"/g, `fill="${grey(60)}"`)}</g>${strands}` +
    Array.from({ length: 50 }, () => `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * H)}" r="${n(3 + rnd() * 6)}" fill="none" stroke="${grey(170)}" stroke-width="2"/>`).join('')
  return svgImage(W, H, body)
}

export const underwater = { name: 'Reef', title: 'Under the sea', side, picture }
