// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
/* The picker's logic against the GANTT's real reader and real files.
   Needs the sibling TIME.gantt checkout (it is the contract under test).
   Run: npm test */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../projects.js';

const here = new URL('..', import.meta.url);
const display = JSON.parse(fs.readFileSync(new URL('display.json', here), 'utf8'));
const X = globalThis.APKProjectsPicker;
const ganttDir = new URL(X.ganttDirFromFeed(X.feedFromDisplay(display)), here);
await import(new URL('project-format.js', ganttDir));
const P = globalThis.APKGanttProject;
const gantt = f => JSON.parse(fs.readFileSync(new URL(f, ganttDir), 'utf8'));

test('the GANTT location comes from display.json feeds', () => {
    assert.equal(X.feedFromDisplay(display), 'APK:Softapps/TIME/TIME.gantt');
    assert.equal(X.ganttDirFromFeed('APK:Softapps/TIME/TIME.gantt'), '../../TIME/TIME.gantt/');
    assert.equal(X.ganttDirFromFeed('APK:Softapps/../x'), null);
    assert.equal(X.ganttDirFromFeed('/etc'), null);
    assert.equal(X.feedFromDisplay({}), X.DEFAULT_FEED);
    assert.ok(fs.existsSync(new URL('project-format.js', ganttDir)), 'reader is where the feed says');
});

test('static host: the list is the GANTT\'s projects.json, plus the default', () => {
    const entries = X.withDefault(X.entriesFromIndex(gantt('projects.json'), P), P);
    const files = entries.map(e => e.file);
    assert.ok(files.includes('sample.json'));
    assert.ok(files.includes('show.json'));
    assert.equal(files.filter(f => f === P.DEFAULT_PROJECT).length, 1);
});

test('server listing keeps project-named files only', () => {
    const items = [
        { type: 'file', name: 'show.json', size: 10 },
        { type: 'file', name: 'projects.json', size: 1 },
        { type: 'file', name: 'favicon.png', size: 1 },
        { type: 'dir', name: 'js' },
        { type: 'file', name: 'x.json', broken: true },
    ];
    assert.deepEqual(X.entriesFromListing({ items }, P), [{ file: 'show.json', size: 10 }]);
    assert.equal(X.withDefault([], P)[0].missing, true);
});

test('summarise describes a real project through the GANTT reader', () => {
    const card = X.summarise({ file: 'show.json', size: 1 }, gantt('show.json'), P);
    assert.equal(card.broken, false);
    assert.equal(card.title, gantt('show.json').project);
    assert.equal(card.tasks, P.countTasks(gantt('show.json').roots));
    assert.equal(card.narrativeId, 'the-nightly');
    assert.equal(card.formatVersion, 1);
});

test('summarise drops non-projects and flags newer formats', () => {
    assert.equal(X.summarise({ file: 'display.json' }, display, P), null);
    const v2 = X.summarise({ file: 'n.json' }, { formatVersion: 2, roots: [] }, P);
    assert.equal(v2.broken, true);
    assert.match(v2.why, /newer/);
});

test('selection goes through the GANTT reader; discard is a link, not a delete', () => {
    const m = new Map();
    const s = { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
    assert.equal(P.writeSelection('show.json', s), true);
    assert.equal(P.readSelection(s), 'show.json');
    const src = fs.readFileSync(new URL('projects.js', here), 'utf8');
    assert.doesNotMatch(src, /gantt_project_path|gantt_autosave_|removeItem/);
    assert.match(P.discardUrl('../../TIME/TIME.gantt/', 'show.json'), /discard=autosave/);
});

test('sorting puts the default first', () => {
    const sorted = X.sortProjects([{ file: 'show.json' }, { file: P.DEFAULT_PROJECT }, { file: 'a.json' }], P);
    assert.deepEqual(sorted.map(p => p.file), [P.DEFAULT_PROJECT, 'a.json', 'show.json']);
    assert.equal(X.formatSize(2048), '2 KB');
});
