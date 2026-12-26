# Game Concept: Feudal Fight

*Created: 2026-12-24*
*Status: Approved by the user on 2026-12-24, with one change: the village places its own buildings*

"Feudal Fight" is the repository's name, used here as a working title.

**Source marks.** *(user)* is what the user asked for. *(proposed)* is a gap filled in this
draft, which the user may change. Unmarked text explains one of the two.

## Elevator Pitch

> A pixel-art strategy game where you grow a medieval hamlet into a feudal realm: feed your
> people, survive the winters, and deal, ally or fight with rival lords who are building their
> own lands on the same map.

## Core Identity

| Aspect | Detail |
|---|---|
| **Genre** | Town builder and grand strategy *(user)* |
| **Setting** | Feudal times in a European type of civilisation *(user)*. An invented region, not real countries or dates *(proposed)* |
| **View** | 2D pixel world, isometric diamond tiles, fixed camera angle that turns in four steps *(user)* |
| **Players** | One player against computer-controlled lords *(user: AI players)*. No multiplayer *(proposed)* |
| **Platform** | Browser first, Windows later *(user, in the Godot setup request)* |
| **Control** | The player decides needs and how to meet them. Buildings, fields and paths find their own place, differently in each playthrough *(user)* |
| **Input** | Mouse and keyboard *(proposed)* |
| **Session** | 30 to 90 minutes; one game year is about 24 minutes at normal speed *(proposed)* |

## Core Fantasy

You were given a few families, some poor fields and a promise of protection. Twenty winters
later there is a walled town where the hamlet stood, neighbours who owe you grain or loyalty,
and one who would like to see you starve. You remember every bad harvest on the way.

## Unique Hook

Every rival lord lives by the same rules you do. They sow, hoard, freeze and go hungry on the
same map, so a neighbour's bad harvest is your chance to sell, to help or to attack, and yours
is theirs.

The village is never the same twice. You decide what it needs; the land and its people decide the
shape it takes.

## Core Loop

| Span | What the player does |
|---|---|
| **Moment** (30 s) | Notice a need, choose a way to meet it, move hands, watch the village respond |
| **Season** (6 min) | Prepare for the next season: sow, harvest, stock, grow, bargain |
| **Year** (24 min) | Survive winter, take stock, choose where to grow and whom to deal with |
| **Realm** (hours) | Rise from hamlet to town to lordship over other settlements |

The two halves feed each other. The town makes **surplus**: food, goods, silver and spare
hands. Strategy spends surplus on trade, favours, marriages, soldiers and walls, and brings
back what the town lacks: land, goods, people and safety.

## Stages of Growth *(proposed)*

| Stage | Roughly | What opens up |
|---|---|---|
| Hamlet | 5 to 12 households | Survival: fields, wood, storage |
| Village | 13 to 30 | Crafts, mill, market stall, first treaties |
| Market town | 31 to 70 | Regular trade, taxes, garrison, vassals |
| Lordship | 71 and more, or several settlements | Castles, campaigns, alliances of many realms |

The hamlet's two new families a year would take over 30 years to reach lordship. Each later stage
needs its own, faster growth rate. That belongs to Growth and Ambitions, not yet designed.

## Winning and Losing *(proposed)*

- **Goal:** choose one of three ambitions at the start and complete it: rule the region by
  arms, by oaths (enough lords sworn to you), or by wealth. Play can continue afterwards.
- **Loss:** the last household leaves or dies, or your seat is taken and you hold no other
  settlement. A lord beaten in war can often submit as a vassal and play on.
- A bad winter is a setback with consequences, not an instant end.

## Milestones *(proposed)*

Each one is playable, and tests one question before the next begins.

| # | Milestone | Contains | Question |
|---|---|---|---|
| 1 | **First Winter** | One hamlet, one year, no rivals | Is preparing for winter tense and satisfying? |
| 2 | **The Neighbour** | One rival realm under the same rules; trade and opinion | Do two economies on one map create interesting deals? |
| 3 | **The Region** | 4 to 8 realms, treaties, vassals, soldiers, war | Does strategy grow out of surplus and need? |
| 4 | **Full game** | All stages, events, ambitions, music, polish | Is it worth many playthroughs? |

## Out of Scope *(proposed)*

- Multiplayer.
- Placing buildings, fields or roads by hand *(user)*.
- Controlling single soldiers in battle. You raise, supply, order and position companies.
- Real nations, rulers or historical campaigns.
- Magic and fantasy creatures.
- Free camera rotation, zoom between non-whole pixel sizes, or 3D models in the game.

## Biggest Risks

| Risk | Why it matters | Answer |
|---|---|---|
| Two games in one | The town or the strategy could feel like a chore | Milestone 2 tests the join before the strategy side is built out |
| Many realms at once | Several full towns must run in a browser | Simulate households, not single people, and separate it from drawing (ADR-0001) |
| Four drawings per building | Art cost multiplies | Strict sprite rules, small overlay animations, one shared palette (`design/art/art-bible.md`) |
| The village grows in ugly or silly ways | The player cannot fix it by hand | Simple site rules with few numbers, tested over many worlds (`settlement-growth.md`) |
| Rivals look unfair or stupid | Breaks the hook | Same rules, no hidden bonuses, and their reasons are shown |

## References

| Game | Take | Leave |
|---|---|---|
| Banished | Winter as the real enemy, small population that matters | Isolation; placing everything by hand |
| Crusader Kings | Oaths, opinion, vassals | Family drama as the main system |
| RollerCoaster Tycoon | Isometric view in four turns, readable at a glance | |
| The Settlers II | Goods you can see moving | Road micromanagement |

These were chosen in this draft, not by the user.
