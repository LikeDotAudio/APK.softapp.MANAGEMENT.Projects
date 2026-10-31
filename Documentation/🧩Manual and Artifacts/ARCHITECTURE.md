# MANAGEMENT.Projects architecture

## Using it

The OS launcher finds the app through `display.json`. WEB.OsApi's `project_apps()` walks the
repository, reads `entry`, `tech`, `stage`, `role`, `feeds` and `requires` from each folder's
`display.json` (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:3870`), and files this folder as a `web`
project app named "Projects" at stage `06a`, with `requires: /api/fs` and `feeds:
APK:Softapps/TIME/TIME.gantt`. The node's URL is
`/repo/PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html`
(`server.py:3838`). The Launch Pad mounts it in an iframe
(`PODS/POD.THIN/OS/Apps/Project/mount-project-app/mount-project-app.js:18`), with the source
built by `OS.projectAppUrl` (`PODS/POD.THIN/OS/Launch Pad/project-apps/load-project-apps.js:47`).
There is no `app` or `route` key.

To open it on its own, browse to
`/APK:Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html` on web-static or on the
Storage-Portal at :8080. It finds the GANTT from its own `display.json` `feeds`
(`APK:Softapps/TIME/TIME.gantt` → `../../TIME/TIME.gantt/`, `ganttDirFromFeed`), and the narratives
from the GANTT's reader (`NARRATIVES_DIR`, relative to the GANTT). Without `/api/fs` it reads the
GANTT's `projects.json`.

```sh
npm test     # node --test tests/*.test.js — needs the sibling TIME.gantt checkout
```

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, stage `06a`, `entry`, `tech`, `requires`, `feeds`. |
| Page | `index.html` | Header, project list, status footer, CSS; loads `projects.js`. |
| Logic | `projects.js` | Pure part (`globalThis.APKProjectsPicker`: `ganttDirFromFeed`, `feedFromDisplay`, `entriesFromListing`, `entriesFromIndex`, `withDefault`, `summarise`, `sortProjects`) and the page boot. |
| GANTT reader | `TIME.gantt/project-format.js` | Loaded at boot; `readProject`, `countTasks`, `titleOf`, `readSelection`/`writeSelection`, `hasAutosave`, `openUrl`, `discardUrl`, `narrativeUrl`. |
| Tests | `tests/projects.test.js`, `package.json` | `npm test`. |
| Cannon button | `projects.js` | Opens the OS Cannon Launcher through `window.parent.OS.launchApp`. |

## Data flow

0. **Locate.** Read `display.json`; the `feeds` entry ending `TIME.gantt` gives the GANTT folder.
   Load `<gantt>/project-format.js`.
1. **List.** `GET /api/fs?root=repo&path=<feed>` → every file whose name the GANTT reader accepts
   (`isProjectName`). If that fails or is empty, read `<gantt>/projects.json` (published and
   kept current by TIME.gantt).
2. **Default.** `APK.audio.json` is added as "not built" if neither leg found it (or if the index
   lists it as generated and it 404s).
3. **Describe.** Each file is fetched; over 8 MB is refused. A JSON without `roots` (display.json,
   the schema) is dropped as not a project; `P.readProject` refuses a newer `formatVersion` (card
   marked unreadable with the reason); otherwise title, base date, roots, `P.countTasks`, the
   narrative id.
4. **Chain.** `P.narrativeUrl(id, <gantt>/NARRATIVES_DIR)` → title, summary, drawing, example.
5. **Read local state.** `P.readSelection()` marks the open project; `P.hasAutosave(file)` marks
   unsaved GANTT edits.
6. **Act.** "Open in GANTT" = `P.writeSelection` + link `P.openUrl`. "Make it the open project" =
   `P.writeSelection` (not offered for the sandbox, which never claims the shell). "Discard
   unsaved edits…" is a link `P.discardUrl` — the GANTT opens on that project and asks; this page
   deletes nothing.
7. **Publish.** Nothing goes on the bus.
