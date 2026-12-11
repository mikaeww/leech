// Space: a ringed planet hanging over a cratered moon, nebula glow and a sky full of stars, a flag planted below.
import { grey, n, seeded, stars, svgImage } from './draw.js'

// A planet with bands, its ring passing behind it at the top and in front of it at the bottom.
function planet (cx, cy, r, paint) {
  const ring = sweep => `<path ${paint.ring} stroke-width="${n(r * 0.07)}" transform="rotate(-18 ${cx} ${cy})" d="M${n(cx - r * 1.75)} ${cy}A${n(r * 1.75)} ${n(r * 0.36)} 0 0 ${sweep} ${n(cx + r * 1.75)} ${cy}"/>`
  const bands = [-0.5, -0.12, 0.3, 0.62].map((t, i) => `<rect ${paint.band} opacity="${i % 2 ? 0.45 : 0.8}" x="${cx - r}" y="${n(cy + t * r)}" width="${r * 2}" height="${n(r * (i % 2 ? 0.1 : 0.18))}"/>`).join('')
  const id = paint.clip
  return ring(1) + `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle ${paint.body} cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<g clip-path="url(#${id})">${bands}<circle ${paint.shade} cx="${n(cx - r * 0.45)}" cy="${n(cy - r * 0.3)}" r="${r}"/></g>` + ring(0)
}

const crater = (x, y, r, attrs) => `<ellipse ${attrs} cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.32)}"/>`

function side () {
  const rnd = seeded(91)
  const sky = '<circle class="p4" cx="60" cy="150" r="90" opacity="0.1"/><circle class="p5" cx="100" cy="200" r="60" opacity="0.08"/><circle class="p4" cx="20" cy="250" r="50" opacity="0.08"/>' +
    stars(rnd, 70, 400, 3) +
    planet(196, 232, 46, { ring: 'class="l3"', band: 'class="p2"', body: 'class="p1"', shade: 'class="far"', clip: 'space-planet' }) +
    '<circle class="p6" cx="206" cy="64" r="9"/><circle class="far" cx="203" cy="62" r="2.4"/><circle class="far" cx="209" cy="68" r="1.6"/>'
  const ground = '<path class="p6" opacity="0.5" d="M0 520L0 470C40 452 80 448 120 458C160 468 200 448 240 452L240 520Z"/>' +
    '<path class="near" d="M0 520L0 488C50 478 110 494 160 484C190 478 220 482 240 486L240 520Z"/>' +
    crater(40, 500, 12, 'class="far"') + crater(150, 506, 16, 'class="far"') + crater(206, 496, 7, 'class="far"') +
    '<path class="l6" stroke-width="1.2" d="M96 490V446"/><path class="p5" d="M96 446h16l-4 5l4 5h-16Z"/>'
  return `<svg class="top" viewBox="0 0 240 400" aria-hidden="true">${sky}</svg>` +
    `<svg class="base" viewBox="0 0 240 520" aria-hidden="true">${ground}</svg>`
}

function picture () {
  const W = 1600
  const H = 1000
  const rnd = seeded(93)
  const body = `<rect width="${W}" height="${H}" fill="${grey(0)}"/>` +
    `<circle cx="300" cy="300" r="380" fill="${grey(255)}" opacity="0.06"/><circle cx="420" cy="420" r="240" fill="${grey(255)}" opacity="0.05"/>` +
    Array.from({ length: 260 }, () => `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * H)}" r="${n(0.8 + rnd() * 2.2)}" fill="${grey(120 + Math.round(rnd() * 135))}"/>`).join('') +
    planet(1050, 380, 230, { ring: `stroke="${grey(230)}" fill="none"`, band: `fill="${grey(90)}"`, body: `fill="${grey(170)}"`, shade: `fill="${grey(0)}" opacity="0.5"`, clip: 'p' }) +
    `<circle cx="330" cy="200" r="50" fill="${grey(150)}"/>` +
    `<path d="M0 ${H}L0 840C400 780 800 860 1100 820C1300 790 1500 800 ${W} 820L${W} ${H}Z" fill="${grey(60)}"/>` +
    crater(300, 900, 120, `fill="${grey(20)}"`) + crater(1000, 930, 160, `fill="${grey(20)}"`) +
    `<path d="M640 860V600" stroke="${grey(200)}" stroke-width="6"/><path d="M640 600h110l-26 32l26 32h-110Z" fill="${grey(230)}"/>`
  return svgImage(W, H, body)
}

export const space = { name: 'Space', title: 'Ringed planet', side, picture }
