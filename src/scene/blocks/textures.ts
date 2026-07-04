import { PALETTE } from './palette'
import type { Block } from './builders'

// Maps palette colors onto the hand-made textures in src/assets/textures.
// Palette entries with no texture yet keep rendering as flat colors, so
// dropping in a new file + adding a set/mapping here is all a new texture
// needs. Tints let one texture serve several palette roles (stone/stoneDark,
// log/logDark, plank walls vs. floors).

import grassTopLightUrl from '../../assets/textures/grass_top_light.webp'
import grassTopDarkUrl from '../../assets/textures/grass_top_dark.webp'
import grassSideUrl from '../../assets/textures/grass_side.jpg'
import dirtUrl from '../../assets/textures/dirt.webp'
import stoneUrl from '../../assets/textures/stone.webp'
import pathUrl from '../../assets/textures/path.webp'
import plankUrl from '../../assets/textures/plank.jpg'
import logSideUrl from '../../assets/textures/log_side.png'
import logTopUrl from '../../assets/textures/log_top.webp'
import bannerRedUrl from '../../assets/textures/Red_Banner_Texture.png'
import bannerPurpleUrl from '../../assets/textures/Purple_Banner_Texture.png'
import goldUrl from '../../assets/textures/Gold.png'
import frontBookshelfUrl from '../../assets/textures/front_bookshelf.webp'
import ovenFrontUrl from '../../assets/textures/oven_front.webp'
import ovenSideUrl from '../../assets/textures/oven_side.webp'
import ovenTopUrl from '../../assets/textures/oven_top.webp'
import torchUrl from '../../assets/textures/torch.webp'

export {
  bannerRedUrl,
  bannerPurpleUrl,
  goldUrl,
  frontBookshelfUrl,
  ovenFrontUrl,
  ovenSideUrl,
  ovenTopUrl,
  torchUrl,
  plankUrl,
}

export interface TextureSet {
  /** Texture for the four vertical faces. */
  side: string
  /** Top (+y) face; defaults to side. */
  top?: string
  /** Bottom (-y) face; defaults to top, then side. */
  bottom?: string
  /** Rotate all textures 90° (horizontal logs: bark runs along the beam). */
  rotate?: boolean
}

const SETS = {
  grassDark: { side: grassSideUrl, top: grassTopDarkUrl, bottom: dirtUrl },
  grassLight: { side: grassSideUrl, top: grassTopLightUrl, bottom: dirtUrl },
  dirt: { side: dirtUrl },
  stone: { side: stoneUrl },
  path: { side: pathUrl },
  plank: { side: plankUrl },
  log: { side: logSideUrl, top: logTopUrl },
  logBeam: { side: logSideUrl, rotate: true },
} satisfies Record<string, TextureSet>

type SetKey = keyof typeof SETS

/** Which texture set + tint each palette color renders with. */
const COLOR_MAP: Record<string, { set: SetKey; tint: string }> = {
  [PALETTE.grass]: { set: 'grassDark', tint: '#ffffff' },
  [PALETTE.grassLight]: { set: 'grassLight', tint: '#ffffff' },
  [PALETTE.dirt]: { set: 'dirt', tint: '#ffffff' },
  [PALETTE.stone]: { set: 'stone', tint: '#ffffff' },
  [PALETTE.stoneDark]: { set: 'stone', tint: '#a3a3a3' },
  [PALETTE.path]: { set: 'path', tint: '#ffffff' },
  [PALETTE.plankLight]: { set: 'plank', tint: '#ffffff' },
  [PALETTE.plank]: { set: 'plank', tint: '#d3c3a9' },
  [PALETTE.log]: { set: 'log', tint: '#ffffff' },
  [PALETTE.logDark]: { set: 'log', tint: '#9f8b76' },
  [PALETTE.logBeam]: { set: 'logBeam', tint: '#9f8b76' },
}

export interface TexturedGroup extends TextureSet {
  key: SetKey
  /** Blocks with color rewritten to the per-instance tint. */
  blocks: Block[]
}

/** Split static blocks into per-texture instanced groups + flat leftovers. */
export function partitionBlocks(blocks: Block[]): {
  groups: TexturedGroup[]
  flat: Block[]
} {
  const bySet = new Map<SetKey, Block[]>()
  const flat: Block[] = []
  for (const b of blocks) {
    const mapping = COLOR_MAP[b.color]
    if (!mapping) {
      flat.push(b)
      continue
    }
    const list = bySet.get(mapping.set) ?? []
    list.push({ ...b, color: mapping.tint })
    bySet.set(mapping.set, list)
  }
  const groups: TexturedGroup[] = [...bySet.entries()].map(([key, list]) => ({
    key,
    ...SETS[key],
    blocks: list,
  }))
  return { groups, flat }
}
