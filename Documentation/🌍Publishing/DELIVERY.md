# MANAGEMENT.Projects delivery

MANAGEMENT.Projects is static files. It is served as it sits in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.MANAGEMENT.Projects (private), a
  submodule of the APK.audio monorepo at
  `PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects`.
- **Build:** none. `package.json` exists only for `npm test` (node ≥ 22, nothing to install),
  which runs `tests/projects.test.js` against the sibling TIME.gantt reader and files.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile:29` copies the whole
  `PODS/POD.THIN/Softapps` tree to `/srv/www/Softapps` and links it as `/srv/www/APK:Softapps`
  (`Dockerfile:33`). That image (web-static) is the only one that carries Softapps. Since
  PLAN-3421.01 the Storage-Portal image built by
  `PODS/POD.database/DATABASE.server.SQL/Docker/Dockerfile` keeps an empty `Softapps/`
  placeholder, and its `SRC/nginx.conf:90` proxies `/APK:Softapps/` and `/Softapps/` to
  web-static.
- **What it needs beside it:** the `TIME/TIME.gantt` softapp where `display.json` `feeds` says
  (its `project-format.js` and `projects.json`), the narratives folder its reader names, and WEB.OsApi for `/api/fs`. In the OsApi image `TIME.gantt` is the
  `os-gantt` volume (`PODS/POD.THIN/WEB.OsApi/Docker/docker-compose.yml`).
- **Where it lands:**
  `/APK:Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html` on web-static, and the
  same path on the Storage-Portal at :8080 through the proxy. No container, port, volume or config
  file of its own.
- **After an edit:** run `up-stack.sh WEB.Frontend-Assets`
  (`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh`). Rebuilding `DATABASE.server.SQL` is not
  needed for Softapps, since that image proxies them. Then commit in this repository and bump the
  submodule pointer in APK.audio.

## Delivered from the 2026-10-30 audit

Part of the APK:OS shell: the "Projects" tile (Launch Pad, stage 06a); it sets the open project the GANTT, the TimeLine display and the taskbar strip read.

- **No cross-app localStorage writes; discard no longer deletes the GANTT's autosave** — selection and autosave go through TIME.gantt's published `project-format.js` (`readSelection`, `writeSelection`, `hasAutosave`); "Discard unsaved edits…" is now a link to `TIME.gantt/index.html?project=<f>&discard=autosave`, where the GANTT asks before dropping its own work (fixes this page deleting unsaved work it could not see). Also no longer offers to make the sandbox the open project. Verified: `npm test` (source asserted free of the keys and `removeItem`); page loaded headless in Chrome.
- **GANTT's reader instead of `childrenOf`/`countTasks`** — `projects.js` describes every file with `P.readProject` / `P.countTasks` / `P.titleOf`; a newer `formatVersion` is shown as unreadable with the reason. Verified: tests/projects.test.js on the real `show.json`.
- **Hard-coded `KNOWN` list removed** — without `/api/fs` the page reads the GANTT's `projects.json` (published and kept current by TIME.gantt's `npm test`). `sandbox.json`, which the old list missed, now appears. Verified: headless load against a plain static server listed all four projects.
- **Locations from the manifest** — the GANTT folder comes from `display.json` `feeds` (`ganttDirFromFeed`), the narratives folder from the GANTT reader, the favicon from the GANTT dir; no `../../TIME/…` literal remains.
- **Script moved to `projects.js` with node tests** — `tests/projects.test.js` (7 tests: location, index/listing, describe, newer format, selection, sorting) via `npm test`. Also fixed the stale narrative README path in the header comment.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`ce8f123`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`d443d31`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`bfd697a`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`7ca29f4`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`13d9e4a`)
- docs(smoke): pass — results in the wiki (`a129c58`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`8116207`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`cc05e43`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`2c5b650`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
