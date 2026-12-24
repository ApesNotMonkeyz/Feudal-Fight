# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: [CHOOSE: Web / Godot 4 / Unity / Unreal Engine 5]
- **Language**: [CHOOSE: TypeScript / GDScript / C# / C++ / Blueprint]
- **Version Control**: Git with trunk-based development
- **Build System**: [SPECIFY after choosing engine]
- **Asset Pipeline**: [SPECIFY after choosing engine]

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**User-driven collaboration, not autonomous execution.**
Every task follows: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **First session?** Say "make me a game" (`/prototype`), or run `/start` to begin
> the guided onboarding flow.

## Coding Standards

@.claude/docs/coding-standards.md

## This Game: Feudal Fight

A 2D pixel, isometric mix of town builder and grand strategy in feudal Europe-like lands. Read
these before any design, code or art decision:

| Question | Document |
|---|---|
| What are we making, and in what order? | `design/gdd/game-concept.md` |
| Which option fits the game? | `design/gdd/game-pillars.md` |
| Which systems exist, and are they approved? | `design/gdd/systems-index.md` |
| How should it look? | `design/art/art-bible.md` |
| How is the code divided? | `docs/architecture/adr-0001-simulation-separate-from-view.md`, `adr-0002-four-way-isometric-view.md` |

**Rules that always apply** (details load from `.claude/rules/simulation-code.md` and
`four-view-art.md`; read them yourself before creating the first file in a folder):

1. **Same rules for every realm.** No code, data or shortcut that only the player or only a rival gets.
2. **The simulation knows nothing about the screen.** Rules in `src/simulation/`, rival lords in
   `src/ai/`, drawing in `src/view/`, interface in `src/ui/`.
3. **Nothing from nothing.** Every good, coin and soldier has a source in the world.
4. **The world never turns, only the picture.** Four views, four real drawings per building.
5. **Numbers live in design documents and `assets/data/`,** never in code, and the two agree.
6. **Finish a milestone before starting the next.** Ideas for later go in the systems index.

**Project skills:** `add-game-content` for any new building, good, crop, unit or event;
`four-view-sprite` for any art that stands in the world.

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
