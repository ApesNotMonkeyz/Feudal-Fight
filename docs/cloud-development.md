# Cloud development

The project is built and tested without a personal computer. Godot runs in two places:

- **Claude Code cloud sessions**, for writing and testing changes.
- **GitHub Actions**, which checks every pull request and every change to `main`.

Both use the same scripts, so they give the same answer.
En norsk veiledning står [nederst](#norsk-veiledning).

## What is pinned

| Part | Version | Where |
|---|---|---|
| Godot, standard build (GDScript) | 4.8-stable, build `6b1d9928d` | `tools/godot/versions.env` |
| Export templates | 4.8.stable | same file, same release |
| gdUnit4 (tests) | 6.2.3, by commit | same file |
| Renderer | Compatibility | `project.godot` |
| GitHub Actions steps | by commit | `.github/workflows/tests.yml` |

Downloads are compared with the checksums that the Godot project publishes. A file that does
not match stops the setup.

## Commands

```bash
tools/godot/setup.sh          # install Godot, web and Windows templates, gdUnit4
tools/ci/check.sh             # all the checks CI runs on a pull request
tools/ci/check.sh import test # only some of them
tools/ci/check.sh windows     # export for Windows
```

`setup.sh` takes about 20 seconds the first time and does nothing when all is in place. A new
cloud session starts without Godot, so run it once per session.

| Check | Fails when |
|---|---|
| `import` | Godot reports an error while importing the project |
| `validate` | a script does not parse, or a scene or resource does not load or points at a missing file |
| `test` | a gdUnit4 test fails, leaves nodes behind, or no tests ran |
| `smoke` | the main scene has a script error or does not print `BOOT_OK` |
| `web` | the export fails, a file is missing, or the game does not start in headless Chrome |
| `windows` | the export fails. The `.exe` cannot be started on Linux, so nothing tests that it runs |

Logs are written to `build/logs/`, the test report to `reports/`, and exports to `build/web/` and
`build/windows/`. Git ignores all of them.

`src/boot/` is a technical start scene, not gameplay. When a real main scene replaces it, that
scene must also print the `BOOT_OK` line, or the marker in `tools/ci/check.sh` must change.

## Network

Tested on 24 December 2026 in the built-in environment, with its default limited network access:

| Address | Result |
|---|---|
| Godot release files on `github.com` | works, and is what `setup.sh` uses |
| gdUnit4 through git on `github.com` | works |
| `godotengine.org`, `downloads.godotengine.org` | blocked, and not needed |

No Claude environment setting has to change. The default network access in a new environment
includes the GitHub addresses. If `setup.sh` reports 403, check that **Network access** is
**Limited** with **Allow package managers** ticked, and not **None**.

Session hooks do not run in a project's cloud threads, so the repository cannot install Godot by
itself there. `CLAUDE.md` tells Claude to run `setup.sh` instead. To have Godot ready before Claude
starts, put this in the environment's setup script:

```bash
if [ -d Feudal-Fight ]; then bash Feudal-Fight/tools/godot/setup.sh; fi
```

This is optional and has not been tested in a saved environment.

## GitHub Actions

`.github/workflows/tests.yml` runs on every pull request, on every push to `main`, and by hand. A
push to another branch is checked once it has a pull request, so nothing runs twice.

- It can only read the code, and it uses no secrets.
- The first failing check stops the run. A run is stopped after 15 minutes.
- A newer commit cancels the older run on the same pull request.
- Godot and the templates are cached until `versions.env` or `setup.sh` changes.
- **logs** is kept for 14 days and **web-build** for 7.

## Web and Windows exports

The web export uses no threads, so it runs on ordinary web hosts without special headers. The
Windows export is unsigned, so Windows will warn before it opens. Signing needs a certificate and
is not set up. Never commit keys: Godot stores them in `.godot/`, which Git ignores.

## Upgrading Godot

1. In `tools/godot/versions.env`, change the version, the build ID and both checksums. The
   checksums are in the matching file under
   [godot-builds/releases](https://github.com/godotengine/godot-builds/tree/main/releases).
2. Change `config/features` in `project.godot`, `engine.version` in `project.yaml`, and
   `docs/engine-reference/godot/VERSION.md`.
3. Run `tools/godot/setup.sh` and `tools/ci/check.sh`, and read the official migration guide.

---

## Norsk veiledning

Du trenger ikke å installere noe på din egen maskin.

### Må jeg stille inn noe?

Nei. Oppsettet virker med standardinnstillingene. Når du starter en ny tråd, kan du be Claude:
«Kjør `tools/godot/setup.sh` og `tools/ci/check.sh`.»

### Se om et bygg var vellykket

1. Åpne <https://github.com/ApesNotMonkeyz/Feudal-Fight> og velg **Pull requests**.
2. Åpne pull requesten din og bla ned til boksen med sjekker.
3. Se på linjen **CI / Godot checks**:
   - ✅ grønn hake: alt virker.
   - ❌ rødt kryss: noe er feil.
   - 🟡 gul prikk: sjekken kjører fortsatt. Vent et par minutter.

For `main`: velg fanen **Actions**, og deretter **CI** i listen til venstre. Den øverste linjen er
den nyeste kjøringen.

### Finne ut hva som gikk galt

1. Trykk på **CI / Godot checks** (eller på kjøringen under **Actions**), og velg **Summary**.
2. Under **Annotations** står feilen i én setning. Lenger ned står hvilke sjekker som gikk bra.
3. Under **Artifacts** kan du laste ned **logs** med alle detaljer.
4. Du kan også kopiere feilmeldingen til Claude og be om hjelp.

### Prøve spillet i nettleseren

**web-build** under **Artifacts** er en zip-fil med nettversjonen. Den kan ikke åpnes ved å
dobbeltklikke på `index.html`, for den må ligge på en nettside. Be Claude om å publisere den når
du vil prøve spillet.

### Starte en kjøring selv

Knappen dukker først opp når arbeidsflyten ligger på `main`.

1. Åpne <https://github.com/ApesNotMonkeyz/Feudal-Fight/actions/workflows/tests.yml>.
2. Trykk **Run workflow** til høyre.
3. Velg gren under **Use workflow from**. Kryss av for **Also build a Windows version** hvis du vil
   ha en Windows-versjon.
4. Trykk den grønne knappen **Run workflow**, og last siden på nytt etter noen sekunder.

### Valgfritt: la Godot være klar når en tråd starter

Dette sparer omtrent 20 sekunder per tråd. Det er ikke nødvendig.

1. Åpne prosjektet i Claude, og velg **Project settings**.
2. Åpne menyen **Cloud environment**, og velg **Add cloud environment**.
3. Skriv et navn, for eksempel `Feudal-Fight`.
4. La **Network access** stå på **Limited**, med **Allow package managers** krysset av.
5. Velg **Setup script**, og lim inn:

   ```bash
   if [ -d Feudal-Fight ]; then bash Feudal-Fight/tools/godot/setup.sh; fi
   ```

6. Trykk **Add environment**. Det gjelder for tråder du starter etterpå.
