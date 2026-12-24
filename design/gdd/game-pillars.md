# Game Pillars: Feudal Fight

- **Version**: 0.1
- **Last Updated**: 2026-12-24
- **Status**: Draft

A pillar settles arguments. If a feature serves none of these, it does not go in.

## Pillar 1: Winter Comes for Everyone

**Definition:** Every plan is made against the calendar. Food, fuel and labour are never all
plentiful at the same time.

**Design test:** Between a feature that removes seasonal pressure and one that gives a new way
to prepare for it, choose the second.

| Area | What it means |
|---|---|
| Design | Upgrades change *how* you prepare. None makes winter irrelevant. |
| Art | The season is readable from any screenshot without the interface. |
| Audio | Each season has its own ambience; winter is quieter. |
| Engineering | The calendar drives the simulation; systems ask it, never keep their own clock. |

**Breaks it:** endless food from one building; a winter that only changes the colours.

## Pillar 2: Every Lord Plays by the Same Rules

**Definition:** Rival realms use the same land, people, goods and laws as the player. No free
resources and no hidden knowledge.

**Design test:** If a rival cannot cope without a cheat, improve its decisions or simplify the
rule for everyone.

| Area | What it means |
|---|---|
| Design | A rule is written once, for "a realm", never for "the player". |
| Art | Rival towns use the same buildings, told apart by banner colour and emblem. |
| Narrative | Rivals have reasons a player can discover. |
| Engineering | Player and AI issue the same commands through the same checks. |

**Breaks it:** armies that appear from nothing; difficulty that hands out bonus grain.
Difficulty changes start conditions and how well rivals plan.

## Pillar 3: Surplus Is Power

**Definition:** Strategy is paid for by the town. Every soldier, gift and treaty costs hands,
food or goods that somebody produced.

**Design test:** If a diplomatic or military action has no cost in the town, give it one or
cut it.

| Area | What it means |
|---|---|
| Design | No abstract "influence points". Favour comes from deeds, goods and oaths. |
| Art | Wealth and want are visible: full racks, bare shelves, idle fields in wartime. |
| Interface | Any strategic choice shows what it will cost at home. |
| Engineering | Goods move between ledgers; nothing is created without a source. |

**Breaks it:** soldiers who eat nothing; silver earned from nowhere.

## Pillar 4: A Living World at a Glance

**Definition:** You can see how things are going by looking at the world. Animation is simple,
and each one says something.

**Design test:** Between a richer animation and a clearer one, choose the clearer. Between a
number in a panel and a sign in the world, do the sign first.

| Area | What it means |
|---|---|
| Design | Every important state has a sign in the world: smoke, snow, stacks, empty stalls. |
| Art | Strong silhouettes, one shared palette, readable from all four views. |
| Audio | Work sounds follow real work. |
| Engineering | The view shows simulation state and never invents it. |

**Breaks it:** decoration that looks like a problem; a famine you only find in a table.

## When Pillars Conflict

Pillar 2 wins over convenience, always. Otherwise the lower number wins.

## Anti-Pillars

- **Not a battle game.** Wars are decided by supply, position and timing more than reflexes.
- **Not a spreadsheet.** Depth comes from choices that affect each other, not from many goods.
- **Not a history lesson.** Medieval life gives the logic; fun and clarity win over accuracy.
