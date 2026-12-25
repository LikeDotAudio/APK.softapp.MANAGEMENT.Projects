# Contracts

## Inputs

| Source | Detail | Kept by |
|---|---|---|
| `display.json` `feeds` | `APK:Softapps/TIME/TIME.gantt` gives the GANTT folder | `projects.js:30-49`; default `APK:Softapps/TIME/TIME.gantt`, a path with `..` is refused |
| `GET /api/fs?root=repo&path=<feed>` | `{items:[{name,type,size,broken}]}` | `projects.js:51-59, 190-193` |
| `<gantt>/projects.json` | `{projects:[{file, generated}]}`, used when the API gives nothing | `projects.js:61-66, 195-198` |
| `<gantt>/project-format.js` | global `APKGanttProject` | `projects.js:185` |
| `<gantt>/<file>.json` | needs a `roots` array; `baseDate`, `narrative`, `formatVersion`; not described when `Content-Length` is more than 8 MB; a 404 on a `generated` entry shows "not built" | `projects.js:29, 75-96, 200-218` |
| narrative JSON | `{id, title, summary, drawing, example}` | `projects.js:111-119, 220-233` |

`APKGanttProject` members used: `isProjectName, INDEX_FILE, DEFAULT_PROJECT, SANDBOX_PROJECT, NARRATIVES_DIR, readProject, titleOf, countTasks, formatVersionOf, narrativeUrl, readSelection, writeSelection, hasAutosave, openUrl, discardUrl`.

## Outputs

- The open-project selection, in browser storage, written only through `writeSelection`.
- A link to the GANTT (`openUrl`, `discardUrl` with `discard=autosave`).
- Storage keys, spelled by the GANTT reader and not by this page: `gantt_project_path` (selection), `gantt_autosave_<file>` (unsaved edits, read for the tag only).
- `window.parent.OS.launchApp({id:'CannonLauncher', ...})` (`projects.js:444-464`; fields `id, name, icon, group, subGroup, kind:"cannonlauncher", class`; falls back to `window.OS.launchApp`).

## Exported functions (`globalThis.APKProjectsPicker`, `projects.js:136-151`)

`MAX_DESCRIBE_BYTES, DEFAULT_FEED, ganttDirFromFeed, feedFromDisplay, entriesFromListing, entriesFromIndex, withDefault, summarise, missingCard, brokenCard, narrativeFacts, sortProjects, formatSize`.

## Self-description and problems

`APKSoftapp.describe` at `projects.js:397`. Problem codes: `fetch_failed, http_not_found, bad_json, storage_full, sdk_missing` (from the shared contracts).

`/api/fs` and `display.json` are read with `GET`; the page sends nothing to a server.

## Commands

`npm test` = `node --test tests/*.test.js` (`package.json:6`); it needs the sibling `TIME.gantt` checkout (`tests/projects.test.js:13-17`). The "not built" card names `python3 ".apk.scripts/build_timeline_project.py"` (`projects.js:102, 326`).

## Shared contracts (vendored)

`vendor/apk-contracts/` and `vendor/apk-softapp/`; stylesheet `/APK:OS/vendor/apk-contracts/apk-tokens.css`.

## Launcher (`display.json`)

`id TIME-Projects, stage 06a, role execution, entry index.html, tech web, topic APK.audio/Gui/Display/Projects, requires ["/api/fs"], feeds ["APK:Softapps/TIME/TIME.gantt"]`.

## Audit coverage

Read line by line: `projects.js`, `index.html`, `display.json`, `package.json`, `tests/projects.test.js`, this page. `TIME.gantt/project-format.js` (another repository) was searched for the storage keys only. Not read: `README.md`, `vendor/` (vendored), the other generated pages under `Documentation/`, the screenshots. The tests were not run.
