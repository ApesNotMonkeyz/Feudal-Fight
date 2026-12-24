# Art Bible: Feudal Fight

> **Status**: Approved, except sizes marked *(test)*
> **Owned By**: art-director
> **Last Updated**: 2026-12-24
> **Decided by the user**: 2D pixel art, isometric diamond tiles, four views, simple animation

Sizes marked *(test)* must be confirmed with one real cottage and one villager on screen before
more art is made.

## 1. Visual Identity Statement

**A small, warm place in a big, cold year.** Earthy land, simple shapes, and firelight as the
strongest colour.

- **Readable before pretty.** If a detail hides what a building is, remove it. (Pillar 4)
- **Every sign is true.** Smoke means a lit hearth; a full rack means full stores. (Pillar 4)
- **The season comes first.** If a screenshot does not tell the season, fix the ground and trees
  before the buildings. (Pillar 1)

## 2. Mood & Atmosphere

| State | Feeling | Look |
|---|---|---|
| Spring | Relief, unease | Pale green, wet brown earth, thin light |
| Summer | Ease, industry | Deep green, long days, dust on roads |
| Autumn | Urgency | Gold fields, red leaves, low sun |
| Winter | Quiet, threat | Blue-grey snow, smoke, orange windows |
| Famine or war | Dread | No new filter: bare stalls, cold chimneys, idle fields |

## 3. Shape Language

- Each building has one trait seen from all four sides: the mill's wheel, the granary's posts,
  the hall's long ridge.
- Peasant buildings are low and rounded with thatch. Power is tall and square with stone.
- People read by silhouette and tool, not by face.

## 4. Color System

- One shared palette of at most 48 colours in `assets/art/palette/feudal_palette.png`, one pixel
  per colour. All sprites use only these.
- Roles: earth, foliage, thatch and wood, stone, snow and water, fire, realm colours.
- **Fire orange** is kept for hearths, torches and danger.
- **Realm colours** appear only on banners, shields and roof trim, always with an emblem, so
  colour-blind players can tell realms apart.
- Warning signs differ in shape as well as colour.

## 5. Character Design Direction

- Villagers stand about 20 pixels high *(test)* and have four facings.
- Clothing shows work and standing: undyed peasants, aproned crafters, coloured retainers.
- Rivals' people look the same, apart from realm colour.

## 6. Environment Design Language

- North European timber, thatch, fieldstone. Invented place, no real heraldry.
- The village arranges itself, so every building must look right beside any other, with its door on
  any side. Path pieces must join in all directions. Field edges follow uneven shapes.
- Ground tiles have 3 or 4 variants to break repetition. Clutter only where people work.
- Wealth and trouble are shown by props (stacks, racks, carts), added as separate sprites.

## 7. UI/HUD Visual Direction

- Plain parchment and dark wood panels, few ornaments. The world stays visible.
- A pixel font for headings. Body text uses a clear font at 16 pixels or more on screen.
- Icons are 16 x 16 and use the shared palette.

## 8. Asset Standards

### Grid and views

- A ground tile is **64 x 32** pixels *(test)*: a 2:1 diamond.
- Views are numbered 0 to 3. Each step turns the camera 90 degrees. The mapping is in ADR-0002.
- A building with footprint `w x h` has a base `(w + h) x 32` pixels wide, in every view.
- The sprite's bottom centre is the lowest corner of its footprint when the footprint is square;
  otherwise the manifest gives an anchor for each view.
- Light comes from the **upper left of the screen in every view**. So a building needs four real
  drawings. It is never mirrored or rotated.
- People, animals and carts may mirror the left facing from the right.

### Animation

- Each animation tells the player something. Idle buildings are still.
- Buildings do not have full-frame animations. Smoke, wheels, flames and flags are small
  separate sprites placed on top.
- Walking is 4 frames, working 2 to 4, played at 6 to 8 frames per second.

### Seasons

- Ground, trees and crops have a version for each season.
- Buildings have one snow layer per view, drawn on top. No other seasonal versions.

### Files

- PNG with full or no transparency per pixel, no soft edges. No text in images.
- `assets/art/<kind>/<name>/<name>_<animation>_<view>.png`, all lowercase with underscores.
  Example: `assets/art/buildings/cottage/cottage_idle_2.png`.
- Frames lie side by side in one row.
- Each folder has `<name>_sprite.json`. Its fields are listed in the `four-view-sprite` skill,
  whose checker enforces this section.

### Cost of one building

4 views + 4 snow layers + its small overlays. Weigh this before adding a building.

## 9. Reference Direction

| Reference | Take | Avoid |
|---|---|---|
| RollerCoaster Tycoon | Clear four-view buildings | Busy, bright palette |
| Banished | Winter mood, humble houses | Realistic texture |
| Medieval calendar pages (such as the Très Riches Heures) | Work of each month, strong seasons | Copying real arms or people |
