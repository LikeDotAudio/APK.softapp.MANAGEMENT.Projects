# Contracts

## Inputs

| Source | Detail | Kept by |
|---|---|---|
| `display.json` `feeds` | `APK:Softapps/TIME/TIME.gantt` gives the GANTT folder | `projects.js:43` |
| `GET /api/fs?root=repo&path=<feed>` | `{items:[{name,type,size,broken}]}` | `projects.js:190` |
| `<gantt>/projects.json` | `{projects:[{file, generated}]}`, used when the API gives nothing | `projects.js:195` |
| `<gantt>/project-format.js` | global `APKGanttProject` | `projects.js:185` |
| `<gantt>/<file>.json` | needs a `roots` array; `baseDate`, `narrative`, `formatVersion` | `projects.js:78` |
| narrative JSON | `{id, title, summary, drawing, example}` | `projects.js:111` |

`APKGanttProject` members used: `isProjectName, INDEX_FILE, DEFAULT_PROJECT, SANDBOX_PROJECT, NARRATIVES_DIR, readProject, titleOf, countTasks, formatVersionOf, narrativeUrl, readSelection, writeSelection, hasAutosave, openUrl, discardUrl`.

## Outputs

- The open-project selection, in browser storage, written only through `writeSelection`.
- A link to the GANTT (`openUrl`, `discardUrl` with `?discard=autosave`).
- `window.parent.OS.launchApp({id:'CannonLauncher', ...})` (`projects.js:445`).

## Exported functions (`globalThis.APKProjectsPicker`, `projects.js:136`)

`MAX_DESCRIBE_BYTES, DEFAULT_FEED, ganttDirFromFeed, feedFromDisplay, entriesFromListing, entriesFromIndex, withDefault, summarise, missingCard, brokenCard, narrativeFacts, sortProjects, formatSize`.

## Self-description and problems

`APKSoftapp.describe` at `projects.js:397`. Problem codes: `fetch_failed, http_not_found, bad_json, storage_full, sdk_missing` (from the shared contracts).

## Shared contracts (vendored)

`vendor/apk-contracts/` and `vendor/apk-softapp/`; stylesheet `/APK:OS/vendor/apk-contracts/apk-tokens.css`.

## Launcher (`display.json`)

`id TIME-Projects, stage 06a, role execution, entry index.html, tech web, topic APK.audio/Gui/Display/Projects, requires ["/api/fs"], feeds ["APK:Softapps/TIME/TIME.gantt"]`.
