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
Storage-Portal at :8080. It must be served next to `TIME/TIME.gantt` and `TIME/TIME.Narratives`,
because it fetches both by relative path. Without `/api/fs` it still works, from its probe list.

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, stage `06a`, `entry`, `tech`, `requires`, `feeds`. |
| Page | `index.html` | Header, project list, status footer; all CSS and JS inline. |
| Locations | `index.html:310` | `GANTT_DIR`, `GANTT_REPO_PATH`, `NARRATIVE_DIR`, the selection key and the default project. |
| Probe list | `index.html:331` | `KNOWN`: the three file names probed when there is no folder listing. |
| Discovery | `index.html:388` | `listFromServer` (`/api/fs`), `withDefault`, `listByProbe` (HEAD requests). |
| Description | `index.html:445` | `describe` (reads a project, counts roots and tasks) and `describeNarrative`. |
| Cards | `index.html:581` | `render`: one card per project, with tags, the narrative chain and actions. |
| Cannon button | `index.html:759` | Opens the OS Cannon Launcher through `window.parent.OS.launchApp`. |

## Data flow

1. **List.** `GET /api/fs?root=repo&path=APK:Softapps/TIME/TIME.gantt` returns the folder's
   items; every non-broken `.json` file is kept with its size. If the request fails or returns
   nothing, each name in `KNOWN` is probed with `HEAD ../../TIME/TIME.gantt/<file>`.
2. **Default.** `APK.audio.json` is added as "not built" if neither leg found it.
3. **Describe.** Each project is fetched from `../../TIME/TIME.gantt/<file>`. A response whose
   `Content-Length` is over 8 MB is refused. From the JSON the page takes `name`/`title`/`project`,
   `baseDate`, the number of `roots`, a recursive task count over `roots`, `parents`, `children`
   and `siblings`, and the optional `narrative` id.
4. **Chain.** A project naming a narrative fetches `../../TIME/TIME.Narratives/<id>.json` and
   takes its `title`, `summary`, `drawing` and `example` flag.
5. **Read local state.** `localStorage.gantt_project_path` marks the open project (default
   `APK.audio.json`); `localStorage.gantt_autosave_<file>` marks a project with unsaved GANTT
   edits.
6. **Act.** "Open in GANTT" writes `gantt_project_path` and follows
   `../../TIME/TIME.gantt/index.html?project=<file>`. "Make it the open project" writes the key
   and redraws. "Discard unsaved edits" removes `gantt_autosave_<file>` after a confirm.
7. **Publish.** Nothing goes on the bus. The only shared state written is the localStorage key on
   the page's origin, which the GANTT, the TimeLine display and the taskbar strip read.
