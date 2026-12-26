# Terrain Relief and Visual Style

> **Status**: Draft, waiting for the user's approval
> **Last Updated**: 2026-12-26
> **Asked for by the user**: the style of landandliege.com, with mountains and valleys shown by
> illusion, not 3D, never aggressive or in the way of the town; a British landscape of larger plains
> and valleys with occasional mountains; biomes, so trees stand where they naturally grow
> **Shown in**: `prototypes/terrain-look/`

The site is a reference for feel. All our art is original: no copied sprites, panels or layouts.

## 1. The illusion

The map stays a flat grid. Buildings, paths and distances ignore height. Only the picture uses it.

1. **Lift.** Each spot is drawn a few pixels higher or lower on screen, and what stands there
   moves with it.
2. **Light.** Slopes facing the upper left of the screen are lighter, the others darker and cooler.
   This is recalculated for each view, so the light never turns with the camera.
3. **Lines.** Faint sheep tracks, furrows and fences follow the slope.
4. **Colour.** Each biome has its own ground colours (section 4), so low, middle and high land differ.
5. **Distance.** Tall land far back turns paler.

## 2. Keeping mountains out of the way

- Mountains are rare and gather on one side of a land (section 3).
- **Mountains bow.** Above 34 pixels, height is shown in full at the back of the picture and pressed
  down to a fifth at the front. After a turn, a mountain now in front lies low.
- Every building stands on a small level pad cut into the slope.
- No home or field may be hidden by land in any view. Gentle is the proposed strength.

## 3. How the land forms

The order matters, because each step follows from the one before.

1. **Rock.** One side of the land is harder rock. Uplift there makes foothills, then fells. The rest is
   broad plain with soft chalk downs. Some lands have no mountains, and some have one lone hill.
2. **Water.** Every point drains downhill. The greatest stream becomes the river, up to three others
   become side streams, and rivers never run uphill.
3. **Valleys.** Water cuts the land down around it. The main river has the wider valley floor.
4. **Biomes.** From height, slope, wetness and soil.
5. **Village.** Dry, gentle ground near the river, with a wood and higher ground close by.

Tops are rounded and grassy with crags, not sharp peaks. Snow lies only in winter and, on the highest
tops, in spring.

## 4. Biomes

| Biome | Where | Ground | Trees |
|---|---|---|---|
| Water meadow | Low, beside water | Lush, blue-green, reeds | Alder and willow on the banks |
| Lowland plain | Most of the land | Open green | Oak, hazel and some birch in woods; lone oaks and hawthorns |
| Chalk down | Dry, rounded hills | Short, pale turf | Beech on slopes, tops open |
| Heath | Poor, sandy soil | Heather, bracken, gorse | Birch and Scots pine |
| Upland valley | Below the fells | Cool green | Oak low down, birch higher, hawthorn |
| Moor | High and wet | Heather and bracken | Hardly any: a few pines and hawthorns |
| Fell | The highest ground | Grass, scree, crag | None |

- Woods are patches with clear edges, each a stretch of land with its own name.
- Alder, beech, birch and hawthorn sites follow the Woodland Trust's
  [tree species handbook](https://www.woodlandtrust.org.uk/media/50812/tree-species-handbook-woodland-creation-guide.pdf).
  Heights and amounts are our own choices for the picture, not measured from real places.

## 5. Style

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

## 6. Conflicts with the design documents in PR 3

- **48 colours:** the reference uses many more. Proposal: set a limit for each material instead.
- **No soft edges:** still holds for sprites. Shadows and smoke are drawn see-through on top.
- **Parchment panels:** replaced by the dark panels above, which the user sent as reference.
- `world-map.md` rule 4 generates water, fertility, forests, then resources. Section 3 here should
  replace that order, and rule 2 needs a biome for each tile. Not changed yet, since it is approved.
- `world-map.md` says land is flat for the rules. That can stay true. If the rules later give high
  and low land different soil, the picture already shows three levels.

Isometric tiles, four views, 64 x 32 tiles and upper-left light are unchanged. The reference
pictures show no hills and no turned camera, so those parts are our own.
