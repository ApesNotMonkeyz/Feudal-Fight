# Studio Guide

How this project's agents work together. The studio is the 49 Claude Code Game Studios
agents. No new ones were added: eleven were adapted, because each responsibility below
already had a natural owner. For every skill and agent see
[capability-catalog.md](capability-catalog.md); for the full hierarchy see
[agent-roster.md](agent-roster.md).

## Who owns what

The **owner** decides within approved documents. **Works with** are consulted when their
area is touched, not on every task. The user approves all of it.

| Responsibility | Owner | Works with |
|---|---|---|
| **Leadership** | | |
| Creative direction | `creative-director` | `game-designer`, `art-director`, `narrative-director` |
| Game design direction | `game-designer` | `creative-director` |
| Technical architecture | `technical-director` | `lead-programmer`, `godot-specialist` |
| Production planning | `producer` | department leads |
| **Game design** | | |
| Systems design | `systems-designer` | `game-designer` |
| Political simulation | `systems-designer` (rules) | `world-builder` (factions), `narrative-director` |
| Economic simulation | `economy-designer` | `systems-designer` |
| Combat and warfare | `game-designer` (intent), `systems-designer` (rules and numbers) | `level-designer` |
| Progression and balancing | `systems-designer` | `economy-designer` for rewards and prices |
| Worldbuilding | `world-builder` | `narrative-director` |
| Narrative design | `narrative-director` | `writer` |
| **Engineering** | | |
| Godot development | `godot-specialist` | `godot-gdscript-specialist`, `godot-shader-specialist` |
| Gameplay programming | `gameplay-programmer` | `lead-programmer` |
| World simulation | `gameplay-programmer` | `systems-designer` (rules), `engine-programmer` (tick cost) |
| NPC artificial intelligence | `ai-programmer` | `systems-designer` (numbers), `gameplay-programmer` |
| Procedural generation | `gameplay-programmer` | `level-designer`, `world-builder` (geography) |
| UI and UX implementation | `ui-programmer` | `ux-designer` |
| Performance engineering | `performance-analyst` (measures), `engine-programmer` (fixes) | `technical-artist` for rendering |
| Save systems | `engine-programmer` | `security-engineer`, each system's owner |
| **Art and presentation** | | |
| Pixel art direction | `art-director` | `technical-artist` |
| Asset consistency | `art-director` (look), `technical-artist` (checks) | |
| Animation workflows | `technical-artist` | `art-director`, `gameplay-programmer` |
| Interface design | `ux-designer` (flow), `art-director` (look) | `ui-programmer`, `accessibility-specialist` |
| **Quality assurance** | | |
| Automated testing | `qa-lead` (strategy), `qa-tester` (tests) | the programmer who wrote the code |
| Gameplay validation | `qa-lead` | `qa-tester`, `game-designer` |
| Code review | `lead-programmer` | `godot-gdscript-specialist` |
| Regression testing | `qa-lead` | `qa-tester` |
| Simulation balancing | `systems-designer` (targets and changes) | `qa-tester` (runs), `economy-designer` |

Agents not listed (audio, localization, release, live operations, networking and so on)
remain available when the project needs them. The Unity and Unreal agents do not apply.

## Design documents come first

Before making or recommending a decision, an agent reads the documents that govern it:

| Topic | Where | Approved when |
|---|---|---|
| Vision and scope | `design/game-brief.md`, `design/gdd/game-concept.md`, `design/gdd/game-pillars.md` | the user has approved it |
| A game system | `design/gdd/<system>.md` | its status in `design/gdd/systems-index.md` is `Approved` |
| Shared values | `design/registry/entities.yaml` | registered |
| Architecture | `docs/architecture/` | the ADR status is `Accepted` |
| Look | `design/art/art-bible.md` | its status is `Approved` |

1. **Cite it.** Name the document and section behind each decision.
2. **Draft is not approved.** A decision based on a draft is labelled provisional.
3. **Missing means ask.** If no document covers the question, say so and name the skill that
   would create it (`/design-system`, `/architecture-decision`, `/art-bible`). Do not fill the
   gap with a guess, including one based on the genre or the game's title.
4. **Conflict means stop.** Report both passages and who owns the answer. Documents change
   through their own workflow, never as a side effect of coding.

`modes.workflow` still decides which documents are required.

## When to delegate

Do the work directly by default. Hand it to an agent only when at least one is true:

- it needs deep specialist work that would crowd the conversation;
- an independent look matters, such as a code or design review;
- two or more parts can really run at the same time without needing each other's result;
- a workflow skill calls for that agent.

Do **not** delegate a question that can be answered from one or two files, a small edit, a
rename, a config change, a status update, or a second opinion nobody asked for. Use one
agent before a team, and a `/team-*` skill only when a feature truly spans departments.

**A brief contains:** the goal; the governing documents and section headings; the technique
skills to read, by path; what is out of scope; the output path; how success is checked.

## Workflows

**New system** (politics, economy, warfare, AI, world generation):
`/design-system` with its owner, then `/design-review`, then the user's approval. After that
`/architecture-decision` if the structure is new, `/create-stories`, `/dev-story`,
`/code-review`, and `/story-done`.

**Simulation balancing loop:**
1. `systems-designer` or `economy-designer` writes measurable targets in the design document.
2. `gameplay-programmer` makes the system run headless and repeatably from a seed.
3. `qa-tester` runs the seeds and reports each measure against its range.
4. The designer proposes a change to the data. The user approves it, and step 3 runs again.

**Art:** `/art-bible`, `/asset-spec`, one approved reference asset, the rest of the family,
technical checks by `technical-artist`, then the look approved in game by `art-director`.

**Bug:** `/bug-report`, find the cause, write a failing test, fix, `/code-review`, and a
regression entry from `qa-tester`.

**Disagreement:** player experience goes to `creative-director`, technical questions to
`technical-director`, scope and schedule to `producer`. The user has the final word.

## If agents are unavailable

Agent definitions load when a session starts. Delegation is available only if the session
lists an Agent tool **and** that agent's name. If either is missing, or a call fails, use
this fallback and say so once:

1. Take the roles one at a time in the main conversation. Read `.claude/agents/<name>.md` and
   follow its responsibilities, its "Must NOT Do" list and its document rules.
2. Start that part with `Role: <name> (inline)` so it is clear who is speaking.
3. Stay inside the role's limits, including tools: a designer role does not write code.
4. Finish and write down one role's output before starting the next. The next role works from
   that written output.
5. For reviews, re-read the files from disk and check them against the governing documents.
   Label the result `self-review, not independent`. It does not satisfy a gate that requires
   an independent reviewer; ask the user to review or run it in a session with agents.
6. A `/team-*` skill runs as the same sequence, one role after another.

## Check tools before relying on them

- Confirm a tool exists before planning around it (`command -v godot`, or the session's tool
  list). This covers the engine binary, test runners, Pillow, image generators, browsers and
  connectors.
- If it is missing, say what could not be checked. Never report a test, build or measurement
  that did not run.
- Cloud sessions start from a fresh clone. `.claude/agent-memory/` and
  `production/session-state/` are not committed, so record lasting decisions in the design
  documents or ADRs.

## Adapted agents

Each has a `Project Focus` section, and seven have a longer description so tasks route to
them: `systems-designer`, `economy-designer`, `gameplay-programmer`, `engine-programmer`,
`ai-programmer`, `art-director`, `technical-artist`, `ui-programmer`, `performance-analyst`,
`godot-gdscript-specialist`, `qa-tester`. Reapply those edits if a studio upgrade replaces
the files.
