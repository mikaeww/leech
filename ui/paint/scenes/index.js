// The scenes the paint setting can lay behind the sidebar and on a new tab (ADR 0018), by name.
import { cabin } from './cabin.js'
import { camp } from './camp.js'

export const SCENES = { camp, cabin }

/** Draws scene `name` behind the sidebar's contents, or takes any scene away when it is null. */
export function showScene (name) {
  const side = document.querySelector('#side')
  const shown = side.querySelector(':scope > .scene')
  if (shown?.dataset.scene === name) return
  shown?.remove()
  if (!SCENES[name]) return
  const el = document.createElement('div')
  el.className = 'scene'
  el.dataset.scene = name
  el.innerHTML = SCENES[name].side()
  side.prepend(el)
}

const pictures = {}

/** Scene `name`'s picture for a new tab, drawn once: its image URL and its caption. */
export function scenePicture (name) {
  pictures[name] ??= SCENES[name].picture()
  return { url: pictures[name], title: SCENES[name].title }
}
