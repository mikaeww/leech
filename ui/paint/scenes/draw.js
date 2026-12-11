// The pieces every scene is drawn from (ADR 0018): a seeded chance, pines, rolling ground and the hills under it,
// all as SVG path data. No DOM here: look/backdrop.js brings the scenes into the unit tests through paint/raster.js.

// mulberry32: a small seeded generator, so the trees never move between starts.
export function seeded (seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function n (v) { return Math.round(v * 10) / 10 }

// A pine as one path: tiers of drooping branches down both sides, each side drawn with its own chance, then a trunk.
export function pine (rnd, x, base, h, w) {
  const tiers = 4 + Math.round(h / 50)
  const step = h * 0.86 / tiers
  const half = dir => {
    const points = []
    for (let k = 1; k <= tiers; k++) {
      const y = base - h + step * k + (rnd() - 0.5) * step * 0.2
      const reach = w / 2 * (0.16 + 0.84 * k / tiers) * (0.82 + rnd() * 0.36)
      points.push([x + dir * reach, y])
      if (k < tiers) points.push([x + dir * reach * 0.45, y - step * 0.3])
    }
    const foot = points.at(-1)[1]
    points.push([x + dir * w * 0.05, foot], [x + dir * w * 0.05, base])
    return points
  }
  const tip = [x + (rnd() - 0.5) * w * 0.06, base - h]
  const outline = [tip, ...half(1), ...half(-1).reverse()]
  return 'M' + outline.map(([px, py]) => `${n(px)} ${n(py)}`).join('L') + 'Z'
}

// The height of a rolling ground at x; a row of pines and the hill under it share one, so no trunk floats.
export function ground (y, amp, period) { return x => y + amp * (Math.sin(x / period) + 0.5 * Math.sin(x / period * 2.7 + 1)) }

export function hill (w, h, at) { return `M0 ${h}` + Array.from({ length: 33 }, (_, i) => `L${n(w * i / 32)} ${n(at(w * i / 32))}`).join('') + `L${w} ${h}Z` }

// A row of pines from left to right, sunk to their lowest branches: in a crowd, trunks read as gaps of sky.
function row (rnd, { from, to, gap, at, low, high, width }) {
  const paths = []
  for (let x = from; x < to; x += gap * (0.6 + rnd() * 0.8)) {
    const h = low + rnd() * (high - low)
    paths.push(pine(rnd, x, at(x) + h * 0.13, h, h * width * (0.85 + rnd() * 0.3)))
  }
  return paths.join('')
}

// A hill and the pines on it, as one path.
export function woods (rnd, w, h, spec) { return hill(w, h, spec.at) + row(rnd, spec) }

export function grey (v) { return `rgb(${v} ${v} ${v})` }

/** A greyscale picture for look/backdrop.js to dither, as an image URL. */
export function svgImage (w, h, body) {
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)
}

/** A sliding layer of `count` things drawn by `one(x, y)` over a 240-wide sidebar: the pattern twice, one period
 * above the other, so sliding by one period (half the layer, scenes.css) loops without a seam. */
export function particles (rnd, cls, count, one) {
  const period = 1800
  const items = Array.from({ length: count }, () => [rnd() * 240, rnd() * period])
  const drawn = [0, period].map(dy => items.map(([x, y]) => one(n(x), n(y + dy))).join('')).join('')
  return `<svg class="${cls}" viewBox="0 0 240 ${period * 2}" aria-hidden="true">${drawn}</svg>`
}

/** `count` stars over a 240-wide sky `h` tall; every `twinkling`th one blinks. */
export function stars (rnd, count, h, twinkling = 4) {
  return Array.from({ length: count }, (_, i) => `<circle class="star${i % twinkling ? '' : ' twinkle'}" cx="${n(rnd() * 240)}" cy="${n(rnd() * h)}" r="${n(0.4 + rnd() * 0.9)}" opacity="${n(0.25 + rnd() * 0.6)}"/>`).join('')
}

/** A layer twice the sidebar's width that slides left by half (scenes.css .swim): `count` things drawn by
 * `one(x, y)` between heights `top` and `bottom` of the 520-tall ground, each drawn again one width on. */
export function swimmers (rnd, count, top, bottom, one) {
  const items = Array.from({ length: count }, () => [rnd() * 240, top + rnd() * (bottom - top)])
  const drawn = [0, 240].map(dx => items.map(([x, y]) => one(n(x + dx), n(y))).join('')).join('')
  return `<svg class="swim" viewBox="0 0 480 520" aria-hidden="true">${drawn}</svg>`
}

/** A vertical gradient whose stops take scene colours by class (scenes.css .p1 to .p6). */
export function fade (id, from, to) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="${from}"/><stop offset="1" class="${to}"/></linearGradient>`
}
