---
name: add-game-content
description: "Add or change one building, good, crop, unit or event in Feudal Fight, all the way through: design row, data, art, rival lords, tests. Use for requests like 'add a brewery' or 'make a new crop'. Not for a whole new system; that is /design-system."
argument-hint: "[what to add, e.g. brewery]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
---

# Add Game Content

New content touches design, data, art, the AI and tests. Missing one of them is the usual way a
strategy game ends up with a building rivals never build or a good nobody needs.

## 1. Does It Belong?

Read `design/gdd/game-pillars.md` and the design document that owns this kind of content (see
`design/gdd/systems-index.md`). Answer in one line each:

- Which pillar does it serve?
- What choice does it give the player that they do not have now?
- Which need does it meet, and what is its catch compared with the other ways to meet that need?
- What does it cost, and who produces that?
- For a good: does it have at least two uses, or is it needed to live?
- Which milestone is it for? If later than the current one, say so and suggest waiting.

If there is no owning document, stop and suggest `/design-system`. If the answers are weak, say so
and offer a simpler way to get the same effect.

## 2. Propose

Show the user the new table row, its effect on the example year in `farming-and-food.md` if it
touches food, fuel or labour (redo the sums, do not estimate), and the list of files that will
change. Get approval for the whole set before writing.

## 3. Make the Changes, in This Order

1. **Design:** the row in the owning document, for a building also its way in
   `settlement-growth.md` and what its site score looks for, and any document its Dependencies name.
2. **Registry:** `design/registry/entities.yaml`, if two or more documents mention it.
3. **Test:** a failing test for its rule, using the numbers in the design row.
4. **Data:** its entry in `assets/data/`. Code changes only if the rule itself is new.
5. **Rival lords:** when should a lord want it? Add it to their planning data, or write down why
   they do not need it.
6. **Art:** `four-view-sprite` for anything that stands in the world. An icon for a good.
7. **Text:** its name and one-line description, through the translation file.

If the code for a step does not exist yet, do the design steps and list the others as waiting.

## 4. Check

- [ ] The tests pass, and the new one was seen to fail first.
- [ ] A rival realm can use it under the same rules.
- [ ] Its state can be seen in the world, not only in a panel.
- [ ] The design row and the data file hold the same numbers.
- [ ] A screenshot from the running game is in `production/qa/evidence/`.

Report each line as done, not done or not possible yet. Do not skip any silently.

## Next Step

`/balance-check` if it touches food, fuel, labour or silver. Otherwise `/code-review`.
