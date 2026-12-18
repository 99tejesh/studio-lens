import assert from 'node:assert/strict';
import test from 'node:test';
import { demoCatalog } from './catalog.js';
import { filterComponents, validateCatalog, verifiedScreens } from './model.js';

const ids = entries => entries.map(entry => entry.id);

test('the sample catalog validates and each flow step has a corresponding placement', () => {
  assert.equal(validateCatalog(demoCatalog), demoCatalog);
  for (const flow of demoCatalog.flows) {
    for (const step of flow.steps) {
      const screens = verifiedScreens(demoCatalog, step.controlId);
      assert.ok(screens.some(screen => screen.id === step.screenId), flow.name + ' / ' + step.label);
    }
  }
});

test('counts one verified screen per ID, even after a second capture', () => {
  const data = structuredClone(demoCatalog);
  const rows = data.placements.filter(row => row.controlId === 'mic');
  data.placements.push(...rows.map(row => ({ ...row, theme: 'light' })));
  assert.deepEqual(ids(verifiedScreens(validateCatalog(data), 'mic')), ['lesson', 'practice']);
  assert.equal(verifiedScreens(data, 'language').length, 3);
  assert.deepEqual(verifiedScreens(data, 'unknown'), []);
});

test('stale, inferred and mismatched evidence never leaks into the screen filter', () => {
  const data = structuredClone(demoCatalog);
  const mic = data.placements.find(row => row.controlId === 'mic');
  data.placements = [
    { ...mic, build: 'demo-v1' },
    { ...mic, proof: 'inferred', targetId: undefined },
    { ...mic, proof: 'source' },
    { ...mic, targetId: 'send' },
  ];
  validateCatalog(data);
  assert.deepEqual(verifiedScreens(data, 'mic'), []);
  assert.deepEqual(filterComponents(data, { screenId: 'lesson' }), []);
  data.placements.push(mic);
  assert.deepEqual(ids(filterComponents(data, { screenId: 'lesson' })), ['mic']);
});

test('search, category and screen filters work together without changing the catalog', () => {
  const data = structuredClone(demoCatalog);
  assert.equal(filterComponents(data).length, 12);
  assert.deepEqual(ids(filterComponents(data, { query: '  Mic BUTTON  ' })), ['mic']);
  assert.deepEqual(ids(filterComponents(data, { query: 'voiceInput' })), ['mic']);
  assert.deepEqual(ids(filterComponents(data, {
    query: 'listen', category: 'Voice controls', screenId: 'practice',
  })), ['listen']);
  assert.deepEqual(filterComponents(data, { query: 'microphone', screenId: 'library' }), []);
  assert.deepEqual(data, demoCatalog);
});

test('reports a useful field path for broken or ambiguous catalogs', () => {
  const cases = [
    [c => { c.name = ' '; }, /catalog\.name/],
    [c => { c.sample = 'true'; }, /sample/],
    [c => { c.components.push(c.components[0]); }, /Duplicate ID/],
    [c => { c.components[0].states = ['idle', 'idle']; }, /Duplicate entries/],
    [c => { c.components[1].tokenIds = ['bogus']; }, /components\[1\]\.tokenIds/],
    [c => { c.components[0].aliases = 'mic'; }, /components\[0\]\.aliases/],
    [c => { c.placements[0].screenId = 'bogus'; }, /placements\[0\]\.screenId/],
    [c => { c.flows[0].steps[0].controlId = 'bogus'; }, /steps\[0\]\.controlId/],
    [c => { c.tokens[1].approved = 1; }, /tokens\[1\]\.approved/],
    [c => { c.issues[0].severity = 'bogus'; }, /issues\[0\]\.severity/],
    [c => { c.changes[0].controlId = 'bogus'; }, /changes\[0\]\.controlId/],
  ];
  for (const [mutate, error] of cases) {
    const data = structuredClone(demoCatalog);
    mutate(data);
    assert.throws(() => validateCatalog(data), error);
  }
});
