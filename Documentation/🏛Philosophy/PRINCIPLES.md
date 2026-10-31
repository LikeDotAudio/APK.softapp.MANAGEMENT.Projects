# MANAGEMENT.Projects principles

MANAGEMENT.Projects is the page that says which plan the APK.audio shell is reading. The GANTT
holds one project at a time, and the strip above the APK:OS taskbar, the TimeLine display and the
GANTT itself all read whichever project is named in one localStorage key. This page lists the
project files that sit next to the GANTT, describes each one from the file itself, shows the
narrative a project came out of, and sets that key. It keeps no catalogue of its own.

## The rules it keeps

1. **The GANTT owns the project; this page reads it through the GANTT's reader.** Format, tree
   walk, task count, selection and autosave come from `TIME.gantt/project-format.js`
   (`globalThis.APKGanttProject`). No storage key, child key or format rule is spelled here
   (`tests/projects.test.js` asserts the source has no `gantt_project_path`, `gantt_autosave_` or
   `removeItem`).
2. **Never delete another app's unsaved work.** "Discard unsaved edits…" is a link that opens the
   GANTT with `?discard=autosave`; the GANTT, which can show what is held, asks and discards.
3. **No list of projects in this repo.** Discovery asks `/api/fs`; without it, the GANTT's own
   `projects.json` (published by the folder's owner, checked by its `npm test`). House rule: no
   hard-coded discovery lists.
4. **Locations come from the manifest.** The GANTT is the `feeds` entry of `display.json`; the
   narratives folder is the GANTT reader's `NARRATIVES_DIR`.
5. **A project is described from the file, not from a cached summary.** `describe` fetches each
   project and counts it through the reader.
6. **Reads are bounded.** Over 8 MB (`MAX_DESCRIBE_BYTES`) is reported as too large, not parsed.
7. **Broken is shown, not hidden.** An unreadable project (or a newer `formatVersion`) stays on
   the list with the reason; an unreadable narrative is drawn as a broken link.
8. **The plan of record is listed even when it is not built**, with the build command.
9. **The choice travels in the link.** "Open in GANTT" carries `?project=<file>`, so it works when
   storage is blocked.

## Where it breaks them

- **The `/api/fs` path does not resolve in a checkout.** The page asks for
  `root=repo&path=APK:Softapps/TIME/TIME.gantt` (`projects.js`, `listFromServer`). In a
  checkout `REPO_ROOT` is the repository root (`PODS/POD.THIN/WEB.OsApi/SRC/os_roots.py:82`),
  which has no `APK:Softapps` folder, so the listing answers 404 and the page falls back to the
  GANTT's `projects.json`. In the OsApi image the same path is the `os-gantt` volume
  (`PODS/POD.THIN/WEB.OsApi/Docker/Dockerfile:67`), while the projects themselves are fetched
  from the page's own origin (`ganttDirFromFeed`); the two can list different files.
- **A copied app descriptor.** The "Open Cannon Widget Launcher" button (`projects.js`)
  hard-codes the Cannon Launcher's id, group, stage and kind instead of reading
  `PODS/POD.THIN/OS/Cannon Launcher/display.json`. Opened outside an APK:OS window it does nothing
  and says nothing .
- **Inert manifest keys.** `topic` (`display.json:14`) names `APK.audio/Gui/Display/Projects`; the
  page has no bus client and publishes nothing. `id`, `kind` and `class` are not read by the
  project-app walker (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:2753`).
