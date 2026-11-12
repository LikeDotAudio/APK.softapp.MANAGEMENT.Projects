# Smoke test — MANAGEMENT.Projects

Is `MANAGEMENT.Projects` deployed? Written by `.apk.scripts/smoke.py` from the module's own shape; what each check means is in that script's header.

← [Wiki home](../README.md)

**❌ FAIL** — 2/3 checks, since 2026-11-12 00:16 EST

| Check | Target | Result | Detail |
|---|---|---|---|
| pushed | [APK.softapp.MANAGEMENT.Projects](https://github.com/LikeDotAudio/APK.softapp.MANAGEMENT.Projects.git) | ❌ | 1 commit(s) not pushed |
| web | [index.html](https://apk.audio/APK%3ASoftapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html) | ✅ | HTTP 200 |
| app | `OS/Projects` → `PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html` | ✅ | present |

Re-run: `python3 .apk.scripts/smoke.py PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects`

<!-- smoke:sig 43924afeef21 since 2026-11-12 00:16 EST -->
