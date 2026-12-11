// The new tab's picture (and the first run's): a public-domain NASA photo, mostly black sky so the dots stay
// sparse, ordered-dithered live in the theme's two greys, filling whatever `stage` it is given. With a scene on
// (ADR 0018) the new tab shows the scene's own picture instead.
import { scenePicture } from '../paint/scenes/index.js'

const PICTURES = [
  { file: 'earthrise.jpg', title: 'Earthrise', credit: 'NASA, Apollo 8' },
  { file: 'crescent-saturn.jpg', title: 'Crescent Saturn', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { file: 'blue-marble.jpg', title: 'The Blue Marble', credit: 'NASA, Apollo 17' },
  { file: 'earth-smiled.jpg', title: 'The Day the Earth Smiled', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { file: 'saturn.jpg', title: 'Saturn', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { file: 'crescents.jpg', title: 'Crescents Large and Small', credit: 'NASA/JPL/Space Science Institute' }
]
// Bayer 8x8, as thresholds in 0..1; the painted window's dither uses the same matrix (paint/raster.js).
export const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64)
// One dot is this many CSS pixels unless the owner chose another size (--dot-size): coarse enough to read as
// dither, fine enough to stay a picture.
const DOT = 3

// The fade-in again from the start, for each new picture.
function arrive (canvas) {
  canvas.classList.remove('arriving')
  void canvas.offsetWidth
  canvas.classList.add('arriving')
}

const sceneOn = only => (!only && document.documentElement.dataset.scene) || null

// What shows next: the scene's own picture while one is on, else the next photo (or always `only`).
function upNext (only, index) {
  const scene = sceneOn(only)
  if (scene) {
    const { url, title } = scenePicture(scene)
    return { scene, index, src: url, caption: `${title} · Leech` }
  }
  const at = only ? PICTURES.findIndex(p => p.file === only) : (index + 1) % PICTURES.length
  const { file, title, credit } = PICTURES[at]
  return { scene, index: at, src: `backdrops/${file}`, caption: `${title} · ${credit}` }
}

/** The picture for `stage`: a new one each time it shows, or always the one in `only` (a file of PICTURES). */
export function createBackdrop (stage, only = null) {
  const canvas = document.createElement('canvas')
  canvas.className = 'backdrop'
  const caption = document.createElement('p')
  caption.className = 'backdrop-credit'
  stage.prepend(canvas, caption)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  let index = -1
  try { index = Number(localStorage.getItem('leech.backdrop') ?? -1) } catch {}
  let picture = null
  let shown = false

  function draw () {
    if (!picture?.complete || !shown) return
    // The canvas's own box: it may cover only part of the stage (the first run's picture takes half).
    const dot = Number(getComputedStyle(stage).getPropertyValue('--dot-size')) || DOT
    const w = Math.max(1, Math.round(canvas.clientWidth / dot))
    const h = Math.max(1, Math.round(canvas.clientHeight / dot))
    canvas.width = w
    canvas.height = h
    // Cover: fill the stage, crop what overhangs, centred.
    const scale = Math.max(w / picture.naturalWidth, h / picture.naturalHeight)
    const dw = picture.naturalWidth * scale
    const dh = picture.naturalHeight * scale
    ctx.drawImage(picture, (w - dw) / 2, (h - dh) / 2, dw, dh)
    const image = ctx.getImageData(0, 0, w, h)
    dither(image, ...shades(stage))
    ctx.putImageData(image, 0, 0)
  }

  let showing = null
  function next () {
    const up = upNext(only, index)
    showing = up.scene
    index = up.index
    if (!only && !up.scene) try { localStorage.setItem('leech.backdrop', String(index)) } catch {}
    caption.textContent = up.caption
    picture = new Image()
    picture.onload = () => { draw(); arrive(canvas) }
    picture.src = up.src
  }

  let pending = 0
  new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(draw) }).observe(stage)
  // A scene switched on or off while the picture is up brings its own picture at once, not with the next blank tab.
  new MutationObserver(() => shown && sceneOn(only) !== showing ? next() : draw())
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-scene'] })

  // A new picture for each blank tab that comes up, not on every render while it stays up.
  let tab = null
  return (on, id) => {
    shown = on
    stage.classList.toggle('blank', on)
    if (on && id !== tab) next()
    tab = on ? id : null
  }
}

// The stage's own values, so a stage can colour its dots (the first run's run from --dots to --dots-2).
function shades (stage) {
  const style = getComputedStyle(stage)
  const lit = rgb(style.getPropertyValue('--dots'))
  const lit2 = style.getPropertyValue('--dots-2').trim() ? rgb(style.getPropertyValue('--dots-2')) : lit
  return [rgb(style.getPropertyValue('--page')), [lit, lit2], style.getPropertyValue('--dots-clear').trim() === '1']
}

// Each pixel becomes lit or unlit by its brightness against the Bayer threshold; lit dots shade from the first
// colour at the top left to the second at the bottom right, unlit ones are --page or, with `clear`, nothing.
function dither (image, [lr, lg, lb], [a, b], clear) {
  const { width: w, height: h, data: px } = image
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const on = px[i] / 255 > BAYER[(y & 7) * 8 + (x & 7)]
      const t = (x + y) / (w + h)
      px[i] = on ? a[0] + (b[0] - a[0]) * t : lr
      px[i + 1] = on ? a[1] + (b[1] - a[1]) * t : lg
      px[i + 2] = on ? a[2] + (b[2] - a[2]) * t : lb
      px[i + 3] = on || !clear ? 255 : 0
    }
  }
}

function rgb (color) {
  const hex = color.trim().replace('#', '')
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
}
