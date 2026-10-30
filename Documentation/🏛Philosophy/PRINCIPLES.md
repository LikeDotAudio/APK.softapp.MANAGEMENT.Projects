# MANAGEMENT.Projects principles

MANAGEMENT.Projects is the page that says which plan the APK.audio shell is reading. The GANTT
holds one project at a time, and the strip above the APK:OS taskbar, the TimeLine display and the
GANTT itself all read whichever project is named in one localStorage key. This page lists the
project files that sit next to the GANTT, describes each one from the file itself, shows the
narrative a project came out of, and sets that key. It keeps no catalogue of its own.

## The rules it keeps

1. **One setting for the whole shell.** The open project is the localStorage key
   `gantt_project_path` (`index.html:317`). This page writes it (`writeSelection`,
   `index.html:362`); the GANTT reads it (`TIME.gantt/js/core/state.js:45`) and so does the
   taskbar strip (`PODS/POD.THIN/OS/TimeLine/strip/read-gantt-project.js:90`).
2. **The projects are the files next to the GANTT, not a second list.** Discovery asks
   `/api/fs` for the GANTT folder (`listFromServer`, `index.html:388`) and keeps every `.json`
   that is a readable file.
3. **A project is described from the file, not from a cached summary.** `describe`
   (`index.html:445`) fetches each project and counts its roots and tasks itself.
4. **Reads are bounded.** A project whose `Content-Length` is over 8 MB
   (`MAX_DESCRIBE_BYTES`, `index.html:329`) is reported as too large rather than parsed
   (`index.html:460`).
5. **Broken is shown, not hidden.** An unreadable project stays on the list marked unreadable
   (`index.html:488`), and a narrative that cannot be read is drawn as a broken link on the card
   (`chainBlock`, `index.html:541`).
6. **The plan of record is listed even when it is not built.** `withDefault` (`index.html:418`)
   adds `APK.audio.json` when discovery did not find it, and the card shows the build command
   instead of an Open link.
7. **The choice travels in the link.** "Open in GANTT" is a plain link carrying
   `?project=<file>` (`index.html:678`), so it still works when storage is blocked or the page is
   opened in its own tab; the GANTT reads that parameter
   (`TIME.gantt/js/utils/persistence.js:130`).
8. **Unsaved edits are visible before a pick.** The GANTT's autosave key
   `gantt_autosave_<file>` (`index.html:375`) is checked for every card, and discarding it asks
   first (`index.html:709`).

## Where it breaks them

- **A hard-coded list of project names.** When `/api/fs` does not answer, `listByProbe`
  (`index.html:426`) probes only `KNOWN` (`index.html:331`): `APK.audio.json`, `sample.json`,
  `show.json`. `TIME.gantt` also tracks `sandbox.json`, so on any origin without `/api/fs` (the
  published site, a plain static server) that project is never listed.
- **The `/api/fs` path does not resolve in a checkout.** The page asks for
  `root=repo&path=APK:Softapps/TIME/TIME.gantt` (`index.html:311`, `index.html:389`). In a
  checkout `REPO_ROOT` is the repository root (`PODS/POD.THIN/WEB.OsApi/SRC/os_roots.py:82`),
  which has no `APK:Softapps` folder, so the listing answers 404 and the page falls back to the
  hard-coded probe. In the OsApi image the same path is the `os-gantt` volume
  (`PODS/POD.THIN/WEB.OsApi/Docker/Dockerfile:67`), while the projects themselves are fetched
  from the page's own origin by relative path (`GANTT_DIR`, `index.html:310`); the two can list
  different files.
- **Stale documentation path.** The header comment points at
  `APK:Documentation/02_Manual and Artifacts/APK:Softapps/TIME/Narratives/MANUAL PROCESSED - README.md`
  (`index.html:29`). That file is now
  `Documentation/🧩Manual and Artifacts/Softapps/TIME/Narratives/MANUAL PROCESSED - README.md` in
  APK.audio.
- **A copied app descriptor.** The "Open Cannon Widget Launcher" button (`index.html:761`)
  hard-codes the Cannon Launcher's id, group, stage and kind instead of reading
  `PODS/POD.THIN/OS/Cannon Launcher/display.json`. Opened outside an APK:OS window it does nothing
  and says nothing (`index.html:771`).
- **Inert manifest keys.** `topic` (`display.json:14`) names `APK.audio/Gui/Display/Projects`; the
  page has no bus client and publishes nothing. `id`, `kind` and `class` are not read by the
  project-app walker (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:2753`).
