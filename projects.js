// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
/* projects.js — the PROJECTS picker's logic, out of index.html so it can be
   tested (tests/projects.test.js).

   WHAT THIS PAGE OWNS: nothing about a GANTT project. It reads the GANTT's
   files through the GANTT's own published reader, `project-format.js`
   (globalThis.APKGanttProject), which owns the format (versioned,
   project.schema.json), the tree walk, the task count, the open-project
   selection and the autosave key. This page never spells a localStorage key
   and never deletes the GANTT's unsaved work: "Discard unsaved edits" links to
   the GANTT with `discardUrl()`, and the GANTT asks before it drops anything.

   WHERE THINGS ARE. The GANTT's location is the one declared in this repo's
   display.json `feeds` (`APK:Softapps/TIME/TIME.gantt`), turned into a URL by
   `ganttDirFromFeed()`; the narratives folder is whatever the GANTT's reader
   says it is, relative to the GANTT. No sibling path is spelled here.

   HOW PROJECTS ARE FOUND. With the OS server, `/api/fs` lists the GANTT folder
   live. Without one (the published static site) the GANTT's own `projects.json`
   index is read — published and kept current by TIME.gantt (its npm test
   fails on a stale index). There is no list of names in this repo. */
(function (root) {
    'use strict';

    /* A project is read in full to be described, so the read needs a ceiling.
       8 MB is far above anything the generator produces and far below a file
       that would stall the page. */
    var MAX_DESCRIBE_BYTES = 8 * 1024 * 1024;
    var SOFTAPPS = 'APK:Softapps/';
    var DEFAULT_FEED = SOFTAPPS + 'TIME/TIME.gantt';

    /* `APK:Softapps/<group>/<repo>` → the URL of that folder from this page,
       which sits at `APK:Softapps/<group>/MANAGEMENT.Projects/`. */
    function ganttDirFromFeed(feed) {
        var path = String(feed || '');
        if (path.indexOf(SOFTAPPS) !== 0) return null;
        var rest = path.slice(SOFTAPPS.length).replace(/\/+$/, '');
        if (!rest || /(^|\/)\.\.?(\/|$)/.test(rest)) return null;
        return '../../' + rest + '/';
    }

    function feedFromDisplay(display) {
        var feeds = display && Array.isArray(display.feeds) ? display.feeds : [];
        for (var i = 0; i < feeds.length; i++) {
            if (/\/TIME\.gantt$/.test(feeds[i]) && ganttDirFromFeed(feeds[i])) return feeds[i];
        }
        return DEFAULT_FEED;
    }

    /* `/api/fs` items → entries: files the GANTT's reader would accept by name. */
    function entriesFromListing(data, P) {
        return (data && data.items || [])
            .filter(function (item) {
                return item.type === 'file' && !item.broken && P.isProjectName(item.name) &&
                    item.name !== P.INDEX_FILE;
            })
            .map(function (item) { return { file: item.name, size: item.size }; });
    }

    /* The GANTT's projects.json → entries. */
    function entriesFromIndex(index, P) {
        return (index && index.projects || [])
            .filter(function (p) { return p && P.isProjectName(p.file); })
            .map(function (p) { return { file: p.file, size: null, generated: p.generated === true }; });
    }

    /* The plan of record is listed whether or not it is built (it is
       generated and gitignored, so a fresh clone and the site 404 on it). */
    function withDefault(entries, P) {
        var have = entries.some(function (e) { return e.file === P.DEFAULT_PROJECT; });
        return have ? entries : entries.concat([{ file: P.DEFAULT_PROJECT, size: null, missing: true }]);
    }

    /* A fetched file → the card's facts. `null` = parsed, but not a project
       (display.json, the schema …): dropped from the list rather than shown as
       broken, because it was never a project. */
    function summarise(entry, data, P) {
        if (!data || typeof data !== 'object' || !Array.isArray(data.roots)) return null;
        var read = P.readProject(data);
        if (read.error) {
            return { file: entry.file, size: entry.size, title: P.titleOf(data, entry.file),
                     broken: true, why: read.error };
        }
        return {
            file: entry.file,
            size: entry.size,
            title: P.titleOf(data, entry.file),
            baseDate: data.baseDate || null,
            roots: data.roots.length,
            tasks: P.countTasks(data.roots),
            formatVersion: P.formatVersionOf(data),
            narrativeId: typeof data.narrative === 'string' ? data.narrative : null,
            broken: false
        };
    }

    function missingCard(entry) {
        return {
            file: entry.file, size: null, missing: true, broken: false,
            title: entry.file.replace(/\.json$/i, ''),
            why: 'not built — run python3 ".apk.scripts/build_timeline_project.py"'
        };
    }

    function brokenCard(entry, why) {
        return { file: entry.file, size: entry.size,
                 title: entry.file.replace(/\.json$/i, ''), broken: true, why: why };
    }

    function narrativeFacts(project, data) {
        return {
            id: data.id || project.narrativeId,
            title: data.title || project.narrativeId,
            summary: data.summary || '',
            drawing: data.drawing || null,
            example: data.example === true
        };
    }

    function sortProjects(projects, P) {
        return projects.slice().sort(function (a, b) {
            if (a.file === P.DEFAULT_PROJECT) return -1;
            if (b.file === P.DEFAULT_PROJECT) return 1;
            return a.file.localeCompare(b.file);
        });
    }

    function formatSize(bytes) {
        if (bytes === null || bytes === undefined) return null;
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    var pure = {
        MAX_DESCRIBE_BYTES: MAX_DESCRIBE_BYTES,
        DEFAULT_FEED: DEFAULT_FEED,
        ganttDirFromFeed: ganttDirFromFeed,
        feedFromDisplay: feedFromDisplay,
        entriesFromListing: entriesFromListing,
        entriesFromIndex: entriesFromIndex,
        withDefault: withDefault,
        summarise: summarise,
        missingCard: missingCard,
        brokenCard: brokenCard,
        narrativeFacts: narrativeFacts,
        sortProjects: sortProjects,
        formatSize: formatSize
    };
    root.APKProjectsPicker = pure;

    if (typeof document === 'undefined') return;   /* node tests: logic only */

    /* ================================================================ page */

    function getJson(url) {
        return fetch(url).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        });
    }

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = function () { reject(new Error('could not load ' + src)); };
            document.head.appendChild(script);
        });
    }

    function setStatus(text) {
        document.getElementById('status').textContent = text;
    }

    function boot(feed) {
        var GANTT_DIR = ganttDirFromFeed(feed);
        var icon = document.createElement('link');
        icon.rel = 'icon';
        icon.href = GANTT_DIR + 'favicon.png';     /* the GANTT's icon: this picks its projects */
        document.head.appendChild(icon);

        return loadScript(GANTT_DIR + 'project-format.js').then(function () {
            var P = root.APKGanttProject;
            if (!P) throw new Error('the GANTT reader did not load');
            var NARRATIVE_DIR = GANTT_DIR + P.NARRATIVES_DIR;

            function listFromServer() {
                return getJson('/api/fs?root=repo&path=' + encodeURIComponent(feed))
                    .then(function (data) { return entriesFromListing(data, P); });
            }

            function listFromIndex() {
                return getJson(GANTT_DIR + P.INDEX_FILE)
                    .then(function (index) { return entriesFromIndex(index, P); });
            }

            function describe(entry) {
                if (entry.missing) return Promise.resolve(missingCard(entry));
                return fetch(GANTT_DIR + encodeURIComponent(entry.file))
                    .then(function (response) {
                        if (response.status === 404 && entry.generated) return 'missing';
                        if (!response.ok) throw new Error('HTTP ' + response.status);
                        var declared = parseInt(response.headers.get('Content-Length'), 10);
                        if (declared > MAX_DESCRIBE_BYTES) {
                            throw new Error('too large to describe — ' +
                                Math.round(declared / 1048576) + ' MB');
                        }
                        return response.json();
                    })
                    .then(function (data) {
                        if (data === 'missing') return missingCard(entry);
                        return summarise(entry, data, P);
                    })
                    .catch(function (err) { return brokenCard(entry, err.message); });
            }

            function describeNarrative(project) {
                if (!project || project.missing || !project.narrativeId) return Promise.resolve(project);
                var url = P.narrativeUrl(project.narrativeId, NARRATIVE_DIR);
                if (!url) {
                    project.narrative = { id: project.narrativeId, missing: 'not an id' };
                    return Promise.resolve(project);
                }
                return getJson(url)
                    .then(function (data) { project.narrative = narrativeFacts(project, data); return project; })
                    .catch(function (err) {
                        project.narrative = { id: project.narrativeId, missing: err.message };
                        return project;
                    });
            }

            function fact(label, value) {
                if (value === null || value === undefined || value === '') return '';
                var span = document.createElement('span');
                span.appendChild(document.createTextNode(label + ' '));
                var strong = document.createElement('b');
                strong.textContent = String(value);
                span.appendChild(strong);
                return span;
            }

            function div(cls, text) {
                var d = document.createElement('div');
                d.className = cls;
                if (text !== undefined) d.textContent = text;
                return d;
            }

            /* The chain, drawn upstream: this project came out of that
               narrative, which came out of that drawing. */
            function chainBlock(narrative) {
                var box = div('chain');
                box.appendChild(div('chain-label', 'From the narrative'));
                if (narrative.missing) {
                    box.appendChild(div('chain-missing', 'Names "' + narrative.id +
                        '", which could not be read (' + narrative.missing + ').'));
                    return box;
                }
                box.appendChild(div('chain-title', narrative.title + (narrative.example ? ' (example)' : '')));
                if (narrative.summary) box.appendChild(div('chain-summary', narrative.summary));
                box.appendChild(div('chain-drawing', narrative.drawing
                    ? '▲ from ' + narrative.drawing : '▲ no drawing named yet'));
                return box;
            }

            function tag(text, cls) {
                var t = document.createElement('span');
                t.className = 'tag' + (cls ? ' ' + cls : '');
                t.textContent = text;
                return t;
            }

            function render(projects) {
                var list = document.getElementById('list');
                var current = P.readSelection();
                list.textContent = '';

                if (!projects.length) {
                    list.appendChild(div('empty', 'No project files found next to the GANTT. ' +
                        'A project is a .json in ' + feed + '.'));
                    return;
                }

                projects.forEach(function (project) {
                    var isCurrent = project.file === current;
                    var card = div('card' + (isCurrent ? ' current' : '') + (project.missing ? ' missing' : ''));
                    card.setAttribute('role', 'listitem');
                    if (isCurrent) card.setAttribute('aria-current', 'true');

                    var head = div('card-head');
                    var name = document.createElement('span');
                    name.className = 'card-name';
                    name.textContent = project.title;
                    head.appendChild(name);
                    card.appendChild(head);
                    card.appendChild(div('card-file', project.file));

                    var facts = div('card-facts');
                    [
                        project.missing ? fact('not built —', project.why) : '',
                        project.broken ? fact('unreadable —', project.why) : '',
                        fact('roots', project.roots),
                        fact('tasks', project.tasks),
                        fact('base', project.baseDate),
                        fact('size', formatSize(project.size))
                    ].forEach(function (node) { if (node) facts.appendChild(node); });
                    card.appendChild(facts);

                    if (project.narrative) card.appendChild(chainBlock(project.narrative));

                    var edits = P.hasAutosave(project.file);
                    var tags = div('tags');
                    if (isCurrent) tags.appendChild(tag('Open project', 'on'));
                    if (edits) tags.appendChild(tag('Unsaved edits held', 'edits'));
                    if (project.file === P.DEFAULT_PROJECT) tags.appendChild(tag('Default'));
                    if (tags.childNodes.length) card.appendChild(tags);

                    var actions = div('actions');

                    if (project.missing) {
                        var how = document.createElement('code');
                        how.className = 'build';
                        how.textContent = 'python3 ".apk.scripts/build_timeline_project.py"';
                        actions.appendChild(how);
                        card.appendChild(actions);
                        list.appendChild(card);
                        return;
                    }

                    /* A real link, not a scripted navigation: this page runs
                       inside an APK:OS window, and a link still works when the
                       window is opened in a tab of its own. */
                    var open = document.createElement('a');
                    open.className = 'primary';
                    open.href = P.openUrl(GANTT_DIR, project.file);
                    open.textContent = 'Open in GANTT';
                    open.addEventListener('click', function () { P.writeSelection(project.file); });
                    actions.appendChild(open);

                    if (!isCurrent && project.file !== P.SANDBOX_PROJECT) {
                        var pick = document.createElement('button');
                        pick.type = 'button';
                        pick.textContent = 'Make it the open project';
                        pick.addEventListener('click', function () {
                            if (P.writeSelection(project.file)) {
                                setStatus('"' + project.file + '" is now the open project. ' +
                                    'The TimeLine display and the strip follow on their next read.');
                                render(projects);
                            } else {
                                setStatus('This browser will not let the page remember a ' +
                                    'choice, so the pick could not be saved. Open in GANTT ' +
                                    'still works — the project travels in the link.');
                            }
                        });
                        actions.appendChild(pick);
                    }

                    /* The GANTT owns its unsaved work. This used to delete the
                       autosave key from here, unseen, from a window that cannot
                       show what is in it; now it opens the GANTT on the project
                       and the GANTT asks. */
                    if (edits) {
                        var drop = document.createElement('a');
                        drop.href = P.discardUrl(GANTT_DIR, project.file);
                        drop.textContent = 'Discard unsaved edits…';
                        drop.title = 'Opens the GANTT on this project; it shows what is held and asks before dropping it';
                        actions.appendChild(drop);
                    }

                    card.appendChild(actions);
                    list.appendChild(card);
                });
            }

            return listFromServer()
                .catch(function () { return []; })
                .then(function (entries) { return entries.length ? entries : listFromIndex(); })
                .then(function (entries) { return withDefault(entries, P); })
                .then(function (entries) { return Promise.all(entries.map(describe)); })
                .then(function (projects) { return Promise.all(projects.filter(Boolean).map(describeNarrative)); })
                .then(function (projects) {
                    projects = sortProjects(projects, P);
                    document.getElementById('note').textContent =
                        projects.length + ' project' + (projects.length === 1 ? '' : 's') +
                        ' in ' + feed + '.';
                    render(projects);
                    setStatus('Open project: ' + P.readSelection());
                });
        });
    }

    var SDK = root.APKSoftapp;
    if (SDK) {
        SDK.describe({
            name: 'Projects',
            does: 'Picks the one open project the GANTT, the TimeLine display and the taskbar strip all read.',
            inputs: [
                { name: 'display.json feeds', from: 'this app (where the GANTT lives)', kind: 'file' },
                { name: 'GANTT folder listing', from: '/api/fs on the OS server', kind: 'http' },
                { name: 'projects.json index', from: 'TIME.gantt (when there is no OS server)', kind: 'file' },
                { name: 'project-format.js', from: 'TIME.gantt (the GANTT reader)', kind: 'file' },
                { name: 'each project .json and its narrative', from: 'TIME.gantt', kind: 'file' }
            ],
            outputs: [
                { name: 'the open-project selection', to: 'browser storage, shared with the GANTT', kind: 'storage' },
                { name: 'Open in GANTT', to: 'a link to the GANTT on that project', kind: 'link' }
            ],
            controls: [
                { name: 'Open in GANTT', how: 'opens the project in the GANTT and makes it the open project' },
                { name: 'Make it the open project', how: 'remembers the pick; the TimeLine and strip follow on their next read' },
                { name: 'Discard unsaved edits…', how: 'opens the GANTT, which shows what is held and asks' },
                { name: 'Open Cannon Widget Launcher', how: 'asks APK:OS to open the Cannon Launcher window' }
            ],
            problems: ['fetch_failed', 'http_not_found', 'bad_json', 'storage_full', 'sdk_missing']
        });
    }

    function load() {
        document.getElementById('note').textContent = 'Reading the GANTT folder…';
        getJson('display.json')
            .then(feedFromDisplay, function () { return DEFAULT_FEED; })
            .then(boot)
            .catch(function (err) {
                document.getElementById('note').textContent =
                    'Could not read the GANTT folder: ' + err.message;
                setStatus('Nothing listed.');
                if (!SDK) return;
                SDK.showProblem(/^HTTP 404/.test(err.message) ? 'http_not_found'
                        : /^HTTP \d/.test(err.message) ? 'http_server_error' : err, {
                    into: document.getElementById('note'),
                    subject: 'the GANTT folder',
                    detail: err.message,
                    fix: ['Check TIME.gantt is next to this app (display.json feeds names where it lives).',
                          'Without the OS server the GANTT\'s projects.json and project-format.js must be published beside it.'],
                    onRetry: load
                });
            });
    }
    load();

    var cannonBtn = document.getElementById('btn-cannon-widget-launcher');
    if (cannonBtn) {
        cannonBtn.onclick = function () {
            var targetApp = {
                id: 'CannonLauncher',
                name: 'Cannon Launcher',
                icon: '💣',
                group: 'Big Picture',
                subGroup: '06a · Big Picture',
                kind: 'cannonlauncher',
                class: 'execution'
            };
            if (window.parent && window.parent.OS && typeof window.parent.OS.launchApp === 'function') {
                window.parent.OS.launchApp(targetApp);
            } else if (window.OS && typeof window.OS.launchApp === 'function') {
                window.OS.launchApp(targetApp);
            } else {
                setStatus('The Cannon Launcher opens as an APK:OS window, and this page is not inside APK:OS. ' +
                    'Open Projects from the APK:OS launcher, then press the button again.');
            }
        };
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
