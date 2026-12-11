// Winter: northern lights over snowy peaks, dark pines in deep snow, a snowman, and snow falling.
import { grey, n, particles, pine, seeded, stars, svgImage } from './draw.js'

// A range of jagged peaks as one path, and the snow on each peak's top.
function range (rnd, { y, h, count, w }) {
  const step = w / count
  let ridge = `M0 ${w === 240 ? 520 : 1000}L0 ${y}`
  let caps = ''
  for (let i = 0; i < count; i++) {
    const px = step * i + step * (0.3 + rnd() * 0.4)
    const py = y - h * (0.55 + rnd() * 0.45)
    const vx = step * (i + 1)
    const vy = y - h * rnd() * 0.25
    ridge += `L${n(px)} ${n(py)}L${n(vx)} ${n(vy)}`
    const d = (y - py) * 0.32
    caps += `M${n(px)} ${n(py)}L${n(px + d * 0.9)} ${n(py + d)}L${n(px + d * 0.3)} ${n(py + d * 0.8)}L${n(px - d * 0.2)} ${n(py + d * 1.1)}L${n(px - d * 0.8)} ${n(py + d)}Z`
  }
  return { ridge: ridge + `L${w} ${w === 240 ? 520 : 1000}Z`, caps }
}

const aurora = (y, amp, cls) => `<path class="${cls} shimmer" d="M-10 ${y}C40 ${y - amp} 90 ${y + amp} 140 ${y - amp * 0.4}C180 ${y - amp} 220 ${y + amp * 0.6} 250 ${y}L250 ${y + 34}C210 ${y + amp + 30} 170 ${y + 20} 130 ${y + 40}C90 ${y + 60} 50 ${y + 26} -10 ${y + 48}Z"/>`

function snowman (x, base, paint) {
  return `<circle ${paint.snow} cx="${x}" cy="${base - 9}" r="10"/><circle ${paint.snow} cx="${x}" cy="${base - 24}" r="7"/><circle ${paint.snow} cx="${x}" cy="${base - 35}" r="5"/>` +
    `<path ${paint.scarf} d="M${x - 6} ${base - 30}h12v3h-4v7h-3v-7h-5Z"/><path ${paint.nose} d="M${x + 1} ${base - 35}l7 1.5l-7 1.5Z"/>` +
    `<circle ${paint.coal} cx="${x - 2}" cy="${base - 37}" r="0.9"/><circle ${paint.coal} cx="${x + 2}" cy="${base - 37}" r="0.9"/>`
}

function side () {
  const rnd = seeded(71)
  const far = range(rnd, { y: 380, h: 150, count: 4, w: 240 })
  const mid = range(rnd, { y: 430, h: 90, count: 6, w: 240 })
  const pines = [[16, 500, 150], [40, 504, 96], [208, 500, 170], [230, 506, 110], [186, 508, 70]].map(([x, b, h]) => pine(rnd, x, b, h, h * 0.42)).join('')
  const ground = `<path class="far" d="${far.ridge}"/><path class="p1" opacity="0.55" d="${far.caps}"/>` +
    `<path class="mid" d="${mid.ridge}"/><path class="p1" opacity="0.7" d="${mid.caps}"/>` +
    `<path class="near" d="${pines}"/>` +
    '<path class="p1" opacity="0.9" d="M0 520L0 494C50 484 120 500 170 490C200 484 220 488 240 492L240 520Z"/>' +
    snowman(120, 498, { snow: 'class="p1"', scarf: 'class="p5"', nose: 'class="p6"', coal: 'class="p4"' })
  const sky = stars(rnd, 30, 300, 3) + `<g opacity="0.22">${aurora(60, 26, 'p2')}${aurora(110, 20, 'p3')}${aurora(150, 14, 'p2')}</g>`
  const snow = particles(seeded(72), 'fall snow', 110, (x, y) => `<circle class="p1" opacity="0.8" cx="${x}" cy="${y}" r="${n(0.5 + (x * 7 % 10) / 9)}"/>`)
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true">${sky}</svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>${snow}`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(73)
  const far = range(rnd, { y: 720, h: 420, count: 7, w: W })
  const mid = range(rnd, { y: 820, h: 220, count: 10, w: W })
  const lights = [[160, 110, 90], [300, 80, 60]].map(([y, amp, v]) => `<g transform="scale(6.7 3)" opacity="0.7">${aurora(y / 3, amp / 3, '').replace('class=" shimmer"', `fill="${grey(v)}"`)}</g>`).join('')
  const pines = [[90, 1000, 560], [260, 1000, 360], [1450, 1000, 620], [1300, 1010, 330]].map(([x, b, h]) => pine(rnd, x, b, h, h * 0.42)).join('')
  const body = `<rect width="${W}" height="${H}" fill="${grey(4)}"/>` +
    Array.from({ length: 120 }, () => `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * 500)}" r="${n(1 + rnd() * 2)}" fill="${grey(200)}"/>`).join('') + lights +
    `<path d="${far.ridge}" fill="${grey(30)}"/><path d="${far.caps}" fill="${grey(200)}"/>` +
    `<path d="${mid.ridge}" fill="${grey(14)}"/><path d="${mid.caps}" fill="${grey(160)}"/>` +
    `<path d="M0 ${H}L0 900C400 860 900 920 ${W} 880L${W} ${H}Z" fill="${grey(150)}"/><path d="${pines}" fill="${grey(0)}"/>` +
    `<g transform="translate(800 ${H - 60}) scale(5) translate(-120 -498)">${snowman(120, 498, { snow: `fill="${grey(230)}"`, scarf: `fill="${grey(60)}"`, nose: `fill="${grey(120)}"`, coal: `fill="${grey(0)}"` })}</g>`
  return svgImage(W, H, body)
}

export const winter = { name: 'Winter', title: 'Northern lights', side, picture }
