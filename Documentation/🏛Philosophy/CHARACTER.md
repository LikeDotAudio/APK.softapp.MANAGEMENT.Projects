# Character

A modest picker. It reads what another app owns, and it never deletes that app's work.

## Voice

- `projects.js:6`: "WHAT THIS PAGE OWNS: nothing about a GANTT project."
- `projects.js`: "This used to delete the autosave key from here, unseen, from a window that cannot show what is in it".
- `index.html`: "A project with no `narrative` key is not a broken project, it is a project whose narrative has not been written".

## What it cares about

- A broken file stays on the list with the reason.
- A link must still work when storage is blocked.
- The chain from drawing to narrative to project is walked, not described.

## Odd choices and scars

- The page once removed another app's autosave. Now it opens the GANTT, which asks.
- The plan of record is listed even when it is absent, because it is generated and git-ignored.
- The Cannon button copies the launcher descriptor into the code. See the principles page.
