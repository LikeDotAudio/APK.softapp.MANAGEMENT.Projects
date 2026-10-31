# 🔍 Architecture audit — MANAGEMENT.Projects (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
The shell-wide "which project is open" picker: lists the GANTT's project files, describes each (task count, size, narrative chain) and sets the selection the GANTT, TimeLine display and taskbar strip all read. `index.html` (markup + CSS), `projects.js` (ES5 logic, tested), `display.json`. Sampled: all of it. (Re-scored after the 2026-10-30 remediation.)

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| TIME.gantt | loads its published reader `project-format.js` and its `projects.json` index; location from `display.json` `feeds` | Customer of a published contract |
| TIME.Narratives | `P.narrativeUrl` (folder named by the GANTT reader) | Customer, through the GANTT |
| WEB.OsApi | `GET /api/fs?root=repo&path=<feed>`; `display.json` `requires: ["/api/fs"]` | Customer |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 2 | Reads the GANTT only through its published reader and index; the location still assumes Softapps' `<group>/<repo>` layout (derived from `feeds`). |
| Boundary Integrity | 3 | No storage key or child key spelled here; discarding is the GANTT's act. |
| Duplication Control | 3 | Tree walk, count, selection and narrative URL come from the GANTT's module; no project list. |
| Testing & Contracts | 3 | `npm test` runs the logic against the real GANTT reader and files. |
| Change management | 3 | Versioned format; a newer `formatVersion` is refused with its reason. |

Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

Delivered items are recorded in [🌍Publishing/DELIVERY.md](../%F0%9F%8C%8DPublishing/DELIVERY.md) ("Delivered from the 2026-10-30 audit").

## Findings
1. **Good — no second catalogue when an API exists.** `listFromServer()` lists the GANTT folder through `/api/fs`, so adding a project there is enough; a byte ceiling (`MAX_DESCRIBE_BYTES`) protects the page. Without the API the GANTT's own `projects.json` stands in.
