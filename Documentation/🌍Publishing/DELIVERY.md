# MANAGEMENT.Projects delivery

MANAGEMENT.Projects is static files. It is served as it sits in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.MANAGEMENT.Projects (private), a
  submodule of the APK.audio monorepo at
  `PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects`.
- **Build:** none. There is no bundler, package file or compile step.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile:29` copies the whole
  `PODS/POD.THIN/Softapps` tree to `/srv/www/Softapps` and links it as `/srv/www/APK:Softapps`
  (`Dockerfile:33`). That image (web-static) is the only one that carries Softapps. Since
  PLAN-3421.01 the Storage-Portal image built by
  `PODS/POD.database/DATABASE.server.SQL/Docker/Dockerfile` keeps an empty `Softapps/`
  placeholder, and its `SRC/nginx.conf:90` proxies `/APK:Softapps/` and `/Softapps/` to
  web-static.
- **What it needs beside it:** the `TIME/TIME.gantt` and `TIME/TIME.Narratives` softapps, at the
  same relative place, and WEB.OsApi for `/api/fs`. In the OsApi image `TIME.gantt` is the
  `os-gantt` volume (`PODS/POD.THIN/WEB.OsApi/Docker/docker-compose.yml`).
- **Where it lands:**
  `/APK:Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html` on web-static, and the
  same path on the Storage-Portal at :8080 through the proxy. No container, port, volume or config
  file of its own.
- **After an edit:** run `up-stack.sh WEB.Frontend-Assets`
  (`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh`). Rebuilding `DATABASE.server.SQL` is not
  needed for Softapps, since that image proxies them. Then commit in this repository and bump the
  submodule pointer in APK.audio.
