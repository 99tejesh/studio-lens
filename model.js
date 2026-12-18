// A route reference in source code is not evidence of a visible control.
function isCurrentPlacement(catalog, row) {
  return Boolean(catalog.build && row.controlId && row.targetId === row.controlId &&
    row.proof === 'rendered' && row.build === catalog.build);
}

export function verifiedScreens(catalog, controlId) {
  const ids = new Set();
  for (const row of catalog.placements) {
    if (row.controlId === controlId && isCurrentPlacement(catalog, row)) ids.add(row.screenId);
  }
  return catalog.screens.filter(screen => ids.has(screen.id));
}

function normalize(value) {
  return value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[-_]/g, ' ');
}

export function filterComponents(catalog, { query = '', category = '', screenId = '' } = {}) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const matchesScreen = new Set();
  if (screenId) {
    for (const row of catalog.placements) {
      if (row.screenId === screenId && isCurrentPlacement(catalog, row)) matchesScreen.add(row.controlId);
    }
  }
  return catalog.components.filter(item => {
    if (category && item.category !== category) return false;
    if (screenId && !matchesScreen.has(item.id)) return false;
    if (!terms.length) return true;
    const fields = [item.name, item.id, item.category, item.purpose, item.source, ...item.aliases];
    const text = fields.map(normalize).join(' ');
    return terms.every(term => text.includes(term));
  });
}

function requireField(ok, path, message) {
  if (!ok) throw new TypeError(`Invalid catalog at ${path}. ${message}`);
}

function requireText(value, path) {
  requireField(typeof value === 'string' && value.trim().length > 0, path, 'Expected nonempty text.');
}

function requireRecord(value, path, fields) {
  requireField(value && typeof value === 'object' && !Array.isArray(value), path, 'Expected an object.');
  for (const field of fields) requireText(value[field], `${path}.${field}`);
}

function list(value, path) {
  requireField(Array.isArray(value), path, 'Expected an array.');
  return value;
}

function textList(value, path) {
  list(value, path).forEach((item, index) => requireText(item, `${path}[${index}]`));
  requireField(new Set(value).size === value.length, path, 'Duplicate entries.');
}

function requireRef(ids, id, path) {
  requireField(ids.has(id), path, `Unknown reference "${id}".`);
}

// Validate once at the adapter boundary. A stale or inferred link is allowed
// in the data, but the current-screen filters above never treat it as verified.
export function validateCatalog(catalog) {
  requireRecord(catalog, 'catalog', ['name', 'build']);
  requireField(typeof catalog.sample === 'boolean', 'sample', 'Expected a boolean.');

  const fields = {
    components: ['name', 'category', 'purpose', 'source'],
    screens: ['name', 'description'],
    tokens: ['name', 'group', 'value'],
    flows: ['name', 'goal'],
    issues: ['title', 'detail', 'controlId', 'severity'],
    changes: ['title', 'detail', 'controlId', 'version'],
  };
  const ids = {};
  for (const [key, required] of Object.entries(fields)) {
    ids[key] = new Set();
    list(catalog[key], key).forEach((item, index) => {
      const path = `${key}[${index}]`;
      requireRecord(item, path, ['id', ...required]);
      requireField(!ids[key].has(item.id), path + '.id', `Duplicate ID "${item.id}".`);
      ids[key].add(item.id);
    });
  }

  catalog.tokens.forEach((token, index) => {
    requireField(typeof token.approved === 'boolean', `tokens[${index}].approved`, 'Expected a boolean.');
  });
  catalog.components.forEach((item, index) => {
    const path = `components[${index}]`;
    for (const key of ['aliases', 'states', 'guidelines', 'tokenIds']) textList(item[key], path + '.' + key);
    requireField(item.states[0] === 'idle', path + '.states', 'Expected idle as the first state.');
    item.tokenIds.forEach(id => requireRef(ids.tokens, id, path + '.tokenIds'));
  });

  function checkTarget(item, path) {
    requireRef(ids.components, item.controlId, path + '.controlId');
    requireRef(ids.screens, item.screenId, path + '.screenId');
  }
  list(catalog.placements, 'placements').forEach((row, index) => {
    const path = `placements[${index}]`;
    requireRecord(row, path, ['screenId', 'controlId', 'proof', 'build']);
    checkTarget(row, path);
    if (row.proof === 'rendered' || row.targetId !== undefined) requireText(row.targetId, path + '.targetId');
  });
  catalog.flows.forEach((flow, index) => {
    const path = `flows[${index}].steps`;
    const steps = list(flow.steps, path);
    requireField(steps.length, path, 'Expected at least one step.');
    steps.forEach((step, position) => {
      const stepPath = `${path}[${position}]`;
      requireRecord(step, stepPath, ['screenId', 'controlId', 'label']);
      checkTarget(step, stepPath);
    });
  });
  for (const group of ['issues', 'changes']) {
    catalog[group].forEach((item, index) => {
      requireRef(ids.components, item.controlId, `${group}[${index}].controlId`);
    });
  }
  catalog.issues.forEach((issue, index) => {
    requireField(['Review', 'Info'].includes(issue.severity), `issues[${index}].severity`, 'Expected Review or Info.');
  });
  return catalog;
}
