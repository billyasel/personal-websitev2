# Block textures (custom art goes here)

Drop hand-made texture files in this folder. Wiring lives in
`src/scene/blocks/textures.ts`: each file is imported there, grouped into a
texture set (side/top/bottom faces), and mapped from a palette color — so a
new texture is: drop the file, add it to `SETS`, point a `COLOR_MAP` entry
at it. Palette colors with no mapping keep rendering as flat colors.

**Already wired:** grass_top_light/dark, grass_side, dirt, stone, path,
plank, log_side, log_top, and both banner artworks (rendered on the
community-hall banner meshes, art pinned to the top of the cloth).

## Format

- **16×16 px PNG** per block face (32×32 also fine — pick one and stay
  consistent). Keep them chunky; they'll be rendered with
  nearest-neighbor filtering (no smoothing), so every pixel shows.
- Original art only — no files ripped from Minecraft.
- Name files exactly as below so wiring them up is mechanical.

## Core set (covers ~95% of what's on screen)

| File                | Palette key         | Used for                                   |
| ------------------- | ------------------- | ------------------------------------------ |
| `grass_top.png`     | `grass`/`grassLight`| island surface (speckling becomes texture) |
| `grass_side.png`    | `grass` + `dirt`    | island edge blocks (dirt with a green lip) |
| `dirt.png`          | `dirt`              | island underside layers                    |
| `stone.png`         | `stone`             | rocks, community wall, trophy shelf        |
| `stone_dark.png`    | `stoneDark`         | wall returns, forecourt checker, core      |
| `path.png`          | `path`              | sandy walking paths + plaza                |
| `plank.png`         | `plank`             | building floors, gate sign board           |
| `plank_light.png`   | `plankLight`        | building walls, benches, chair             |
| `log_side.png`      | `log`               | pillars, gate arch, fences, signpost       |
| `log_top.png`       | `log` (Y faces)     | cut ends of pillars/beams                  |
| `log_dark.png`      | `logDark`           | beam rings, desks, campfire logs           |
| `bookshelf.png`     | `shelfWood` + books | bookshelf fronts (frame + book spines)     |
| `shelf_wood.png`    | `shelfWood`         | bookshelf sides/back, workbench body       |

## Accent set (small objects — optional, can stay flat colors)

| File                | Palette key    | Used for                            |
| ------------------- | -------------- | ----------------------------------- |
| `rubber.png`        | `rubber`       | gym floor pad (dark checker tile A) |
| `iron.png`          | `iron`         | gym tile B, barbell plates, monitor |
| `gold.png`          | `gold`         | trophy, medal, tool accents         |
| `banner_red.png`    | `bannerRed`    | community banner / medal ribbon     |
| `banner_purple.png` | `bannerPurple` | community banner                    |
| `chalkboard.png`    | `chalkboard`   | community chalkboard face           |
| `paper.png`         | `paper`        | sign faces, journal, window pane    |
| `screen.png`        | `screen`       | terminal screen (reads as emissive) |
| `fire.png`          | `fire`/`fireCore` | campfire flame + wall lamps      |
| `cloud.png`         | `cloud`        | floating clouds (fine to skip)      |

Add more as needed — anything extra gets mapped during the texture pass.
