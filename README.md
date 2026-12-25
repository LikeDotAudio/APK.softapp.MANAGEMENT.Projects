# MANAGEMENT.Projects — open-project picker

A single-page softapp for `APK.audio` that lists the GANTT's project files, describes each one
from the file itself (roots, tasks, base date, the narrative it came from), and sets which one is
the open project. Everything about a GANTT project — the format, the tree walk, the open-project
selection, the autosave — is read through TIME.gantt's published `project-format.js`; this page
spells no storage key. It lists the folder through `/api/fs` and, when that API is absent, reads
the GANTT's own `projects.json` index. Logic in `projects.js`; `npm test` runs it against the
real TIME.gantt reader and files.

- [Principles](Documentation/🏛Philosophy/PRINCIPLES.md) — what it keeps, and where it falls short of what it claims.
- [Architecture](Documentation/🧩Manual and Artifacts/ARCHITECTURE.md) — how it is launched, its parts, and its data flow.
- [Delivery](Documentation/🌍Publishing/DELIVERY.md) — which image carries it and where it lands.

Remote: https://github.com/LikeDotAudio/APK.softapp.MANAGEMENT.Projects

**Docs:** [Manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md) · [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md) · [Character](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md) · [Development ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 3/3 since 2026-11-12 00:40 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
