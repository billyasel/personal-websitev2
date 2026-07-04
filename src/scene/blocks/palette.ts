// Flat placeholder palette. TODO: replace with final materials/textures
// once the texture reference image is provided (see CLAUDE.md).
// Tuned warm + slightly desaturated so zones read as one scene.
export const PALETTE = {
  grass: '#6faf4e',
  grassLight: '#7cbb59',
  leaf: '#5da349', // bushes/foliage — stays flat so it doesn't inherit grass block textures
  dirt: '#8a5a33',
  stone: '#8d8d8d',
  stoneDark: '#6f6f6f',
  path: '#c7b076',
  plank: '#b8905c',
  plankLight: '#c9a26c',
  log: '#7d5631',
  logDark: '#654627',
  logBeam: '#7c5530', // horizontal beams — log texture rotated 90° and tiled per block
  shelfWood: '#9a6c3e',
  bookRed: '#b64c4c',
  bookBlue: '#4c72b6',
  bookGreen: '#57a05a',
  iron: '#3a3a3f',
  gold: '#e8c14f',
  bannerRed: '#a63c3c',
  bannerPurple: '#7c4ca6',
  chalkboard: '#2f4038',
  screen: '#6fe3d9',
  paper: '#e8e6e0',
  cloud: '#f4f7f7',
  fire: '#e8843a',
  fireCore: '#f6c944',
  rubber: '#4a4a50',
} as const
