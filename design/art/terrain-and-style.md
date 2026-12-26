# Terrain Relief and Visual Style

> **Status**: Draft, waiting for the user's approval
> **Last Updated**: 2026-12-26
> **Asked for by the user**: the style of landandliege.com, with mountains and valleys shown by
> illusion, not 3D, never aggressive or in the way of the town
> **Shown in**: `prototypes/terrain-look/`

The site is a reference for feel. All our art is original: no copied sprites, panels or layouts.

## 1. The illusion

The map stays a flat grid. Buildings, paths and distances ignore height. Only the picture uses it.

1. **Lift.** Each spot is drawn a few pixels higher or lower on screen, and what stands there
   moves with it.
2. **Light.** Slopes facing the upper left of the screen are lighter, the others darker and cooler.
   This is recalculated for each view, so the light never turns with the camera.
3. **Lines.** Faint sheep tracks, furrows and fences follow the slope.
4. **Colour.** Low land by the river is lush and blue-green. Middle land is plain green. High land
   is dry, yellow and stony. Then rock, then snow.
5. **Distance.** Tall land far back turns paler.

## 2. Keeping mountains out of the way

- Mountains stand along the edge of a valley, never inside it.
- **Mountains bow.** Above 34 pixels, height is shown in full at the back of the picture and pressed
  down to a fifth at the front. After a turn, a mountain now in front lies low.
- Every building stands on a small level pad cut into the slope.
- No home or field may be hidden by land in any view. Gentle is the proposed strength.

## 3. Style

| Part | Rule |
|---|---|
| Ground | Muted, speckled grass. Never one flat colour |
| Roofs | Steep, large, weathered: grey thatch, straw thatch, dark shingle |
| Walls | Whitewash with few dark timbers, stone footing |
| Trees | Broad, layered crowns on thin trunks. Bushes between them |
| Fields | Visible rows, bare soil edge, hedges. Pastures have rail fences |
| Village ground | Trodden earth around homes, running into the paths |
| Shadows | Long, cool, falling to the right |
| Panels | Near-black green, wooden bar at top and bottom, blackletter title, pixel text, thin gold for what is selected |

## 4. Conflicts with the art bible in PR 3

- **48 colours:** the reference uses many more. Proposal: set a limit for each material instead.
- **No soft edges:** still holds for sprites. Shadows and smoke are drawn see-through on top.
- **Parchment panels:** replaced by the dark panels above, which the user sent as reference.
- `world-map.md` says land is flat for the rules. That can stay true. If the rules later give high
  and low land different soil, the picture already shows three levels.

Isometric tiles, four views, 64 x 32 tiles and upper-left light are unchanged. The reference
pictures show no hills and no turned camera, so those parts are our own.
