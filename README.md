# MANAGEMENT.Projects — open-project picker

A single-page softapp for `APK.audio` that lists the GANTT's project files, describes each one
from the file itself (roots, tasks, base date, the narrative it came from), and sets which one is
the open project. The choice is one localStorage key, `gantt_project_path`, shared with
TIME.gantt, the TimeLine display and the taskbar strip. It lists the folder through `/api/fs`
and falls back to probing three known file names when that API is absent.

- [Principles](Documentation/🏛Philosophy/PRINCIPLES.md) — what it keeps, and where it falls short of what it claims.
- [Architecture](Documentation/🧩Manual and Artifacts/ARCHITECTURE.md) — how it is launched, its parts, and its data flow.
- [Delivery](Documentation/🌍Publishing/DELIVERY.md) — which image carries it and where it lands.

Remote: https://github.com/LikeDotAudio/APK.softapp.MANAGEMENT.Projects

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 13:31 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
