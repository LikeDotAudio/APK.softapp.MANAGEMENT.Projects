# Manual: Projects

This manual uses Simplified Technical English.

## Purpose

Projects shows the GANTT project files. It sets which project is open. The GANTT, the TimeLine display and the taskbar strip read the same setting.

## Before you start

- Use a web browser.
- Keep `TIME.gantt` next to this folder. The page reads the files from there.

## Start

1. In APK OS, open "Projects" from the launcher.
2. To use it alone, open `/APK:Softapps/MANAGEMENT_AND_UTILITIES/MANAGEMENT.Projects/index.html` on the web server.

## Operate

1. Read the cards. Each card shows the roots, the tasks, the base date and the size.
2. To open a project, press "Open in GANTT".
3. To select a project without opening it, press "Make it the open project".
4. To drop unsaved edits, press "Discard unsaved edits…".

CAUTION: The GANTT asks before it drops edits. A dropped edit does not come back.

The sandbox project cannot be the open project.

## Screen

![Projects page](../%F0%9F%93%B8Shots/projects.png)

| Item | Meaning |
|---|---|
| Orange border and "Open project" | The project that the shell reads. |
| "Default" | The plan of record, `APK.audio.json`. |
| "From the narrative" | The narrative that the project names. |
| "not built" | The file does not exist yet. The card shows the build command. |
| "unreadable" | The file is broken, too large or from a newer format. |

## Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| "Could not read the GANTT folder" | `TIME.gantt` is missing or not served. | Check the folder. Press the retry button. |
| A card says "not built" | The generated plan is absent. | Run `python3 ".apk.scripts/build_timeline_project.py"`. |
| The pick is not saved | The browser blocks storage. | Use "Open in GANTT". |
| The Cannon button shows a message | The page is not inside APK OS. | Open Projects from APK OS. |

## Limits

- A file over 8 MB is not described.
- The page publishes nothing on the bus.
- The help button can cover the start of the status line.
