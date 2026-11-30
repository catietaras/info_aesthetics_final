import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const context = { window: {} };
vm.runInNewContext(fs.readFileSync('public/data/projects-data.js', 'utf8'), context);
const projects = JSON.parse(JSON.stringify(context.window.PROJECTS_DATA));
const code = ts.transpileModule(fs.readFileSync('src/lib/projectTimeline.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { activeInDecade, accumulatedByDecade, timelineYear } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const expected = {
  NYC009: [1990], NYC113: [1930], NYC023: [], NYC025: [1970],
  NYC027: [2010], NYC047: [2010, 2020], NYC049: [2010],
  NYC056: [1990, 2000, 2010], NYC059: [2000], NYC061: [2010],
  NYC067: [1990], NYC076: [1990, 2000], NYC089: [2000], NYC110: [2010],
};
assert.equal(projects.length, 36);
assert.equal(new Set(projects.map(p => p.id)).size, 36);
assert.equal(projects.filter(p => p.contributionPeriods).length, 14);
const decades = Array.from({ length: 15 }, (_, i) => 1880 + i * 10);
for (const [id, expectedDecades] of Object.entries(expected)) {
  const project = projects.find(p => p.id === id);
  assert.ok(project, id);
  assert.deepEqual(decades.filter(decade => activeInDecade(project, decade)), expectedDecades, id);
  assert.ok(project.sources.length >= 2 && project.sources.every(s => s.url.startsWith('https://')), id);
  assert.ok(project.latitude > 40.4 && project.latitude < 40.95, id);
  assert.ok(project.longitude > -74.3 && project.longitude < -73.6, id);
  assert.ok(Number.isFinite(project.x) && Number.isFinite(project.y), id);
  if (project.timelineYear !== null) {
    const firstDecade = Math.floor(project.timelineYear / 10) * 10;
    assert.equal(accumulatedByDecade(project, firstDecade - 10), false, id);
    assert.equal(accumulatedByDecade(project, firstDecade), true, id);
  }
}
const originalWtc = projects.find(p => p.id === 'NYC023');
assert.equal(timelineYear(originalWtc), null);
assert.ok(decades.every(d => !accumulatedByDecade(originalWtc, d)));
assert.equal(projects.filter(p => accumulatedByDecade(p, 2020)).length, 35);
assert.equal(projects.find(p => p.id === 'NYC061').year, 1939, 'Original opening retained separately');
assert.equal(activeInDecade(projects.find(p => p.id === 'NYC061'), 1930), false);
assert.equal(activeInDecade(projects.find(p => p.id === 'NYC047'), 1940), false);
assert.equal(activeInDecade(projects.find(p => p.id === 'NYC049'), 1960), false);
assert.equal(fs.readFileSync('projects-data.js', 'utf8'), fs.readFileSync('public/data/projects-data.js', 'utf8'));
console.log('PASS: 14 additions, decade boundaries, multi-decade phases, undated exclusion, original dates, source links and locations.');
