// UI check scenarios for the owner's colours (ADR 0008, docs/verification/paint.md claim 5). Both shells.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { contrast } from '../../ui/paint/colour.js'
import { PRESETS } from '../../ui/paint/presets.js'
import { SCENES } from '../../ui/paint/scenes/index.js'
import { sleep } from './cdp.mjs'
import { waitFor } from './pages.mjs'

const readJSON = (dir, name) => JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'))
const sideLooks = c => c.js('const s = document.querySelector("#side"); const cs = getComputedStyle(s); return { image: cs.backgroundImage, colour: cs.backgroundColor, ink: s.className.match(/ink-\\w+/)?.[0] || null }')

// Seeded with a dark gradient and an accent; then through the Colours page to one pale colour and back to grey.
async function paint ({ c, dir, shot }) {
  await waitFor(c, 'return getComputedStyle(document.querySelector("#side")).backgroundImage.startsWith("url(\\"blob:")', 'the saved gradient as dithered pixels')
  let side = await sideLooks(c)
  assert.equal(side.ink, 'ink-dark', 'with light text on its dark colours')
  assert.equal(await c.js('return getComputedStyle(document.documentElement).getPropertyValue("--chip-on").trim()'), '#d4512a', 'the accent takes the inverted role')
  await shot?.('seeded')
  await c.js('const { actions } = await import("./keys.js"); actions["new-tab"]()')
  await sleep(600)
  const blankTab = await c.js('const s = document.querySelector("#stage"); return { image: getComputedStyle(s).backgroundImage, field: getComputedStyle(document.querySelector("#omni .field")).backgroundImage, ink: document.querySelector("#omni").className.match(/ink-\\w+/)?.[0] || null, blank: s.classList.contains("blank") }')
  assert.ok(blankTab.blank && blankTab.image.startsWith(side.image), `a blank tab without a sheet wears the window's gradient (${JSON.stringify(blankTab)})`)
  assert.equal(blankTab.ink, 'ink-dark', 'and its address field the window\'s ink')
  assert.match(blankTab.field, /linear-gradient/, 'the address field wears the window\'s colours')
  await shot?.('blank-tab')

  await c.js(`const { actions } = await import('./keys.js'); actions.settings()
    await new Promise(r => setTimeout(r, 400)); [...document.querySelectorAll('.rail-row')].find(b => b.textContent === 'Colours').click()`)
  await sleep(400)
  await shot?.('page')
  await c.js('[...document.querySelectorAll("#panel .segmented button")].find(b => b.textContent === "Colour").click()')
  await sleep(300)
  await c.js('document.querySelector("#panel .swatch[aria-label=\\"Window colour\\"]").click()')
  await sleep(200)
  await c.js('const f = document.querySelector(".picker-hex input"); f.value = "#ebe1d1"; f.dispatchEvent(new Event("input", { bubbles: true }))')
  await sleep(200)
  await shot?.('picker')
  side = await sideLooks(c)
  assert.equal(side.colour, 'rgb(235, 225, 209)', 'the hex typed in the picker paints the sidebar at once')
  assert.equal(side.ink, 'ink-light', 'and its text turns dark on the pale colour')
  await c.js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))')
  await sleep(200)
  assert.deepEqual(await c.js('return [!!document.querySelector(".picker"), !document.querySelector("#panel").hidden]'), [false, true], 'Escape puts the picker away, the panel stays')
  await sleep(1200)
  assert.equal(readJSON(dir, 'settings').paint?.window?.colours?.[0], '#ebe1d1', 'the colour is saved')

  await c.js('[...document.querySelectorAll("#panel .action")].find(b => b.textContent === "Reset").click()')
  await sleep(300)
  side = await sideLooks(c)
  assert.ok(/^none(, none)*$/.test(side.image) && side.colour === 'rgb(242, 242, 242)' && side.ink === null, `Reset gives the stock grey back (${JSON.stringify(side)})`)

  await c.js('const { setPaint } = await import("./paint/apply.js"); setPaint({ window: { kind: "gradient", dither: true } })')
  await waitFor(c, 'return getComputedStyle(document.querySelector("#side")).backgroundImage.startsWith("url(\\"blob:")', 'the dithered gradient')
  const under = await c.js('return getComputedStyle([...document.querySelectorAll("#side .pill")].find(p => p.getBoundingClientRect().width)).backdropFilter')
  assert.match(under, /^blur\(/, `the live tab's pill blurs the dots behind it (${under})`)
  await shot?.('dithered')
}

// Every preset on a blank tab in the dark look: its sidebar text reads on each of its colours at 4.5:1 or more.
async function presets ({ c, shot }) {
  await c.js('const { actions } = await import("./keys.js"); actions["new-tab"]()')
  await sleep(600)
  await c.js('document.activeElement?.blur()')
  for (const [name, paint] of PRESETS.filter(([, p]) => p)) {
    await c.js(`const { setPref } = await import('./state.js'); const { applyPaint } = await import('./paint/apply.js'); setPref('paint', ${JSON.stringify(paint)}); applyPaint()`)
    await sleep(paint.window.dither ? 900 : 300)
    const fg = await c.js('return getComputedStyle(document.querySelector("#side")).getPropertyValue("--fg").trim()')
    const worst = Math.min(...paint.window.colours.slice(0, paint.window.kind === 'colour' ? 1 : 3).map(stop => contrast(stop, fg)))
    assert.ok(worst >= 4.5, `${name}: sidebar text ${fg} reads at ${worst.toFixed(2)}:1 on its worst colour`)
    await shot?.(name.toLowerCase())
  }
}

// A scene (ADR 0018): its woods sit behind the sidebar without taking clicks, the new tab shows its picture, and
// None on the Colours page takes it all away again.
const sceneRun = (name, caption) => async ({ c, shot }) => {
  const scene = () => c.js('const s = document.querySelector("#side > .scene"); return s && { name: s.dataset.scene, trees: s.querySelectorAll(".forest path").length, z: getComputedStyle(s).zIndex, events: getComputedStyle(s).pointerEvents }')
  const seen = await scene()
  assert.ok(seen && seen.name === name && seen.trees >= 4 && seen.z === '-1' && seen.events === 'none', `the forest is drawn behind the sidebar (${JSON.stringify(seen)})`)
  const slides = 'return [...document.querySelectorAll("#side > .scene :is(.fall, .rise)")].map(l => getComputedStyle(l).transform)'
  const before = await c.js(slides)
  await sleep(300)
  const after = await c.js(slides)
  assert.ok(before.every((t, i) => t !== after[i]), `every sliding layer moves (${before} then ${after})`)
  const row = await c.js('const r = document.querySelector("#side .rows .row").getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!hit.closest(".row")')
  assert.ok(row, 'a tab row still takes the pointer over the scene')
  await shot?.('side')
  await c.js('const { actions } = await import("./keys.js"); actions["new-tab"]()')
  await waitFor(c, `return document.querySelector("#stage.blank .backdrop-credit")?.textContent.startsWith(${JSON.stringify(caption)})`, 'the scene\'s picture on the new tab')
  await sleep(500)
  await shot?.('blank-tab')
  await c.js(`const { actions } = await import('./keys.js'); actions.settings()
    await new Promise(r => setTimeout(r, 400)); [...document.querySelectorAll('.rail-row')].find(b => b.textContent === 'Colours').click()`)
  await sleep(400)
  await c.js('[...document.querySelectorAll("#panel .line")].find(l => l.textContent.startsWith("Scene"))?.scrollIntoView()')
  await sleep(200)
  await shot?.('settings')
  await c.js('[...document.querySelectorAll("#panel .preset")].find(b => b.textContent === "None").click()')
  await sleep(300)
  assert.equal(await scene(), null, 'None takes the scene away')
}

// Every scene's preset in turn: its scene is drawn behind the sidebar, what slides there moves, and a new tab
// shows its picture under its caption.
async function allScenes ({ c, shot }) {
  for (const [, paint] of PRESETS.filter(([, p]) => p?.scene)) {
    await c.js(`const { setPref } = await import('./state.js'); const { applyPaint } = await import('./paint/apply.js'); setPref('paint', ${JSON.stringify(paint)}); applyPaint()`)
    await sleep(300)
    const drawn = await c.js('const s = document.querySelector("#side > .scene"); return s && [s.dataset.scene, s.querySelectorAll("path, circle, rect, ellipse").length]')
    assert.ok(drawn?.[0] === paint.scene && drawn[1] > 20, `${paint.scene} is drawn behind the sidebar (${drawn})`)
    const slides = 'return [...document.querySelectorAll("#side > .scene :is(.fall, .rise, .swim)")].map(l => getComputedStyle(l).transform)'
    const before = await c.js(slides)
    await sleep(300)
    const after = await c.js(slides)
    assert.ok(before.every((t, i) => t !== after[i]), `${paint.scene}: every sliding layer moves`)
    await c.js('const { actions } = await import("./keys.js"); actions["new-tab"]()')
    await waitFor(c, `return document.querySelector("#stage.blank .backdrop-credit")?.textContent.startsWith(${JSON.stringify(SCENES[paint.scene].title)})`, `${paint.scene}'s picture on a new tab`)
    await sleep(500)
    await c.js('document.activeElement?.blur()')
    await shot?.(paint.scene)
  }
}

export const paintScenarios = {
  scenes: { chromium: true, seed: { look: 'dark' }, run: allScenes },
  'paint-presets': { chromium: true, seed: { look: 'dark' }, run: presets },
  camp: { chromium: true, seed: { look: 'dark', settings: { paint: PRESETS.find(([name]) => name === 'Camp')[1] } }, run: sceneRun('camp', 'Camp') },
  'camp-light': { chromium: true, seed: { look: 'light', settings: { paint: { scene: 'camp' } } }, run: sceneRun('camp', 'Camp') },
  cabin: { chromium: true, seed: { look: 'dark', settings: { paint: PRESETS.find(([name]) => name === 'Cabin')[1] } }, run: sceneRun('cabin', 'Cabin') },
  'cabin-light': { chromium: true, seed: { look: 'light', settings: { paint: { scene: 'cabin' } } }, run: sceneRun('cabin', 'Cabin') },
  paint: {
    chromium: true,
    seed: { settings: { paint: { window: { kind: 'gradient', colours: ['#0b2a6f', '#6d4cf5'], shape: 'linear', angle: 160 }, accent: '#d4512a' } } },
    run: paint
  }
}
