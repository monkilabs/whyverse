#!/usr/bin/env node
// Copied from github.com/monkilabs/sengu, templates/check.mjs, version 0.5 (MIT).
// Its tests are there too: change it there, then copy it here.
//
// The rules of Sengu, the manifesto for rebuildable software, that a machine can check.
// Copy it into your repository and run it in CI.
// It needs Node 22 or newer and nothing else. Port it if your project speaks another language.
//
//   node check.mjs                      checks everything, and exits with 1 on a problem
//   node check.mjs --records-after-merge
//                                       leaves out rules 8 and 9, for a project where a job writes unit.json
//                                       after the merge. That job then runs this script without the option
//   node check.mjs record [--model vendor/model-5 --tool agent@3] [--tests-by vendor/model-7] [--reviewed-by vendor/model-6] [--rebuilt] [--date 2026-12-26] [unit.id …]
//                                       writes unit.json for every unit in whose folder something has changed,
//                                       or for the units you name
//
// --model and --tool say who wrote the code. They aren't needed when the code hasn't changed.
// --rebuilt says that the code was written anew, so its author and its age count from now. It needs the names of the units. Without it, a new author is only the last
// one who changed the unit. --date is for code that is older than today.
// --tests-by says who wrote the acceptance tests, or checked all of them. It has to be said again when they have changed. Write "same session" if it was the session that wrote the code.
// A low-risk unit without tests doesn't need it. --reviewed-by is for critical units, and counts for this change only.
//
// Write models as maker/model, such as vendor/model-5: a critical unit needs its tests and its review from another maker.
// Without a maker, the part before the first hyphen counts as one. Code that a person wrote has the model person/their-name,
// and two people count as two makers. Code of an author that nobody knows has the model "unknown".
//
// In a Git repository it looks at every file that Git doesn't ignore. Names that start with a dot are left out.
// A SPEC.md under a folder called templates is no unit.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';

/** Outside a Git repository nobody can say which folders are generated, so these are taken to be. */
const GENERATED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage']);
const DRILL_DAYS = 31;
const UNITS_WITHOUT_DRILL = 5;
const SAME = 'same session';
const NOBODY = 'none';
const RISKS = ['critical', 'standard', 'low'];
/** Specs that belong to no unit. Their tests can be anywhere. */
const APP_SPECS = /^docs\/(flows\/.+|quality-targets)\.md$/;
const ID = /^- ([A-Z][A-Z0-9]*-A?\d+)\b/gm;
/** Anywhere but in the template's own sentence about it. */
const isOpen = (text) => /\bOPEN:/.test(text.replaceAll('`OPEN: …`', ''));

const root = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const hash = (text) => `sha256:${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (GENERATED.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function filesOfGit() {
  try {
    const list = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });
    // A file that was deleted and not committed yet is still in the list, and a submodule is a folder.
    return list.split('\0').filter(Boolean).map((path) => join(root, path)).filter((file) => statSync(file, { throwIfNoEntry: false })?.isFile());
  } catch {
    return null;
  }
}

/** Folder by folder, so that a hash doesn't depend on who made the list. */
function inOrder(a, b) {
  const [one, two] = [a.split(sep), b.split(sep)];
  const at = one.findIndex((name, index) => name !== two[index]);
  return at === -1 ? 0 : two[at] === undefined || one[at] > two[at] ? 1 : -1;
}

// The few lines of YAML that manifest.yaml uses: plain values, and a list of exceptions.
function readManifest() {
  const file = join(root, 'manifest.yaml');
  if (!existsSync(file)) return null;
  const blocks = {};
  let name = null;
  for (const line of read(file).split('\n')) {
    if (/^\s*#/.test(line) || !line.trim()) continue;
    const top = /^(\w+):(.*)$/.exec(line);
    if (top) blocks[(name = top[1])] = [top[2]];
    else if (name) blocks[name].push(line);
  }
  const exceptions = [];
  let field = null;
  for (const line of (blocks.exceptions ?? []).slice(1)) {
    const entry = /^\s*(-\s+)?(rule|gate|owner|reason|until|units):\s*(.*)$/.exec(line);
    if (entry) {
      if (entry[1]) exceptions.push({});
      if (!exceptions.length) continue;
      field = entry[2];
      exceptions.at(-1)[field] = entry[3].replace(/^[>|]-?$/, '').replace(/\s+#.*$/, '').replace(/^(["'])(.*)\1$/, '$2');
    } else if (field) exceptions.at(-1)[field] = `${exceptions.at(-1)[field]} ${line.trim()}`.trim();
  }
  for (const exception of exceptions) exception.units = exception.units?.match(/[\w./-]+/g);
  const code = (blocks.code ?? []).join(' ').replace(/#.*/, '').match(/[\w./@-]+/g) ?? [];
  return { exceptions, code, lastRebuild: /\d{4}-\d{2}-\d{2}/.exec((blocks.last_rebuild ?? []).join(' ').replace(/#.*/, ''))?.[0] };
}

const pathOf = (file) => relative(root, file).split(sep).join('/');
const files = (filesOfGit() ?? [...walk(root)]).filter((file) => !pathOf(file).split('/').some((name) => name.startsWith('.'))).sort(inOrder);
const units = files
  .filter((file) => basename(file) === 'SPEC.md' && !pathOf(file).split('/').includes('templates'))
  .map((file) => {
    const dir = file.slice(0, -'SPEC.md'.length);
    const spec = read(file);
    return {
      dir,
      spec,
      id: /^id:\s*([^\s#]+)/m.exec(spec)?.[1] ?? relative(root, dir),
      risk: /^risk:\s*(\w+)/m.exec(spec)?.[1],
      /** Its requirements stand in a spec that several apps share, and are checked there. */
      shared: /^shared:\s*[^\s#]/m.test(spec),
      ids: [...spec.matchAll(ID)].map((match) => match[1]),
    };
  });
const appSpecs = files
  .filter((file) => APP_SPECS.test(pathOf(file)))
  .map((file) => ({ id: pathOf(file), spec: read(file), ids: [...read(file).matchAll(ID)].map((match) => match[1]) }));
for (const unit of units) {
  // Everything in the folder, without the units inside it. A rebuild may replace only the code.
  const parts = { code: [], tests: [], rest: [] };
  for (const file of files) {
    if (!file.startsWith(unit.dir) || units.some((other) => other !== unit && other.dir.startsWith(unit.dir) && file.startsWith(other.dir))) continue;
    const name = file.slice(unit.dir.length);
    if (name === 'SPEC.md' || name === 'unit.json') continue;
    parts[/^acceptance[\\/]/.test(name) ? 'tests' : /^(contract\.|(migrations|content)[\\/])/.test(name) ? 'rest' : 'code'].push(file);
  }
  const hashOf = (some) => hash(some.map((file) => `${file.slice(unit.dir.length).replaceAll(sep, '/')}\n${hash(readFileSync(file))}`).join('\n'));
  unit.hashes = { spec: hash(unit.spec), code: hashOf(parts.code), tests: hashOf(parts.tests), rest: hashOf(parts.rest) };
  unit.tested = parts.tests.length > 0;
  unit.coded = parts.code.length > 0;
  unit.file = join(unit.dir, 'unit.json');
  unit.record = existsSync(unit.file) ? JSON.parse(read(unit.file)) : null;
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'record') record(rest);
else if (command === undefined || (command === '--records-after-merge' && !rest.length)) check(command === undefined);
else {
  console.error(`Unknown: ${process.argv.slice(2).join(' ')}. The first lines of this script say what it takes.`);
  process.exit(1);
}

function changesOf({ record, hashes }) {
  return Object.keys(hashes).filter((part) => record?.[part] !== hashes[part]);
}

function familyOf(model) {
  if (model.startsWith('person/')) return model;
  return model.includes('/') ? model.split('/')[0] : model.split('-')[0];
}

function record(args) {
  const options = {};
  const named = [];
  while (args.length) {
    const arg = args.shift();
    if (arg === '--rebuilt') options.rebuilt = true;
    else if (arg.startsWith('--')) options[arg.slice(2)] = args.shift();
    else named.push(arg);
  }
  const stop = (text) => {
    console.error(text);
    process.exit(1);
  };
  const unknown = named.filter((id) => !units.some((unit) => unit.id === id));
  if (options.rebuilt && !named.length) stop('Name the units that were rebuilt, after the options.');
  if (unknown.length) stop(`No unit is called ${unknown.join(', ')}.`);
  const chosen = units.filter((unit) => (named.length ? named.includes(unit.id) : changesOf(unit).length > 0));
  // What a record from an older version of this script doesn't know counts as unchanged.
  const same = (unit, part) => (unit.record !== null && unit.record[part] === undefined && ['tests', 'rest'].includes(part)) || unit.record?.[part] === unit.hashes[part];
  const isSame = (unit) => Object.keys(unit.hashes).every((part) => same(unit, part));
  // A spec that several apps share has tests and no code, so nobody wrote it.
  const isNew = (unit) => unit.coded && (options.rebuilt || !unit.record?.built?.model);
  // Who changed anything else didn't write the code. A unit that is named and hasn't changed gets the author it's given.
  const isWritten = (unit) => isNew(unit) || (unit.coded && !same(unit, 'code')) || (named.length > 0 && isSame(unit) && options.model !== undefined);
  const testers = (unit) => (unit.risk === 'low' && !unit.tested ? NOBODY : (options['tests-by'] ?? (same(unit, 'tests') ? unit.record?.acceptance_tests_by : undefined)));
  const listOf = (some) => some.map((unit) => unit.id).join(', ');
  const written = chosen.filter(isWritten);
  if (written.length && !(options.model && options.tool)) stop(`Say who wrote the code of ${listOf(written)}: --model and --tool.`);
  const untested = chosen.filter((unit) => !testers(unit));
  if (untested.length) stop(`Say who wrote the acceptance tests of ${listOf(untested)}: --tests-by.`);
  for (const unit of chosen) {
    const who = { model: options.model, tool: options.tool, date: options.date ?? today };
    const old = unit.record ?? {};
    const next = {
      ...old,
      id: unit.id,
      ...unit.hashes,
      built: isNew(unit) ? { ...old.built, ...who } : (old.built ?? null),
      changed: isNew(unit) ? null : isWritten(unit) ? who : (old.changed ?? null),
      acceptance_tests_by: testers(unit),
      reviewed_by: options['reviewed-by'] ?? (isSame(unit) && !isWritten(unit) ? old.reviewed_by : 'reviewed_by' in old ? null : undefined),
    };
    writeFileSync(unit.file, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`${unit.id}: ${isNew(unit) ? `built by ${who.model}` : isWritten(unit) ? `changed by ${who.model}` : 'the same code, so its authors stay'}`);
  }
}

function check(withRecords) {
  const problems = [];
  const report = (rule, where, text) => problems.push({ rule, where, text });
  const manifest = readManifest();
  if (!manifest) report(7, 'manifest.yaml', 'is missing. Copy it from templates/manifest.yaml.');

  for (const [index, exception] of (manifest?.exceptions ?? []).entries()) {
    const missing = ['owner', 'reason', 'until'].filter((name) => !exception[name]);
    if (!exception.rule && !exception.gate) missing.unshift('rule or gate');
    const where = `manifest.yaml, exception ${index + 1}`;
    if (missing.length) report(7, where, `has no ${missing.join(', ')}.`);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(exception.until)) report(7, where, 'needs an end date such as 2027-03-31.');
    else if (exception.until < today) report(7, where, `ended on ${exception.until}. ${exception.rule ? `Follow rule ${exception.rule}` : `Build the gate "${exception.gate}"`}, or agree on a new date.`);
  }

  const cited = new Map();
  const prefixes = new Set([...units, ...appSpecs].flatMap(({ ids }) => ids.map((id) => id.split('-')[0])));
  for (const file of files) {
    if (!pathOf(file).split('/').includes('acceptance') && !/[._](test|spec)\.\w+$|^test_/.test(basename(file))) continue;
    for (const [id, prefix] of read(file).matchAll(/\b([A-Z][A-Z0-9]*)-A?\d+\b/g)) if (prefixes.has(prefix)) cited.set(id, [...(cited.get(id) ?? []), file]);
  }
  for (const folder of manifest?.code ?? []) {
    for (const file of files) {
      const path = pathOf(file);
      if (path.startsWith(`${folder.replace(/\/$/, '')}/`) && !path.endsWith('.md') && !units.some((unit) => file.startsWith(unit.dir)))
        report(4, path, 'belongs to no unit. Move it into one, or give its folder a SPEC.md.');
    }
  }
  const known = new Map();
  const asks = (where, text) => isOpen(text) && report(1, where, 'has an open question. Ask a person, and write the answer into the spec.');
  for (const { id: spec, spec: text, ids } of appSpecs) {
    asks(spec, text);
    for (const id of ids) {
      if (known.has(id)) report(2, spec, `uses ${id}, which ${known.get(id)} has already.`);
      known.set(id, spec);
      if (!cited.has(id)) report(2, spec, `${id} has no test. Name it in the title of one.`);
    }
  }
  for (const unit of units) {
    for (const id of unit.ids) {
      if (known.has(id)) report(2, unit.id, `uses ${id}, which ${known.get(id)} has already.`);
      known.set(id, unit.id);
      // A rebuild deletes the tests beside the code, so they don't count.
      if (!cited.get(id)?.some((file) => file.startsWith(join(unit.dir, 'acceptance') + sep))) report(2, unit.id, `${id} has no test in acceptance/. Name it in the title of one.`);
    }
    if (!unit.ids.length && !unit.shared && unit.risk !== 'low') report(2, unit.id, 'has no requirement with an ID. Only a low-risk unit can do without.');
    if (!RISKS.includes(unit.risk)) report(4, unit.id, `needs a risk in its SPEC.md: ${RISKS.join(', ')}.`);
    asks(unit.id, unit.spec);
    if (!withRecords) continue;

    const { record } = unit;
    const blank = ['spec', 'code', 'acceptance_tests_by'].filter((name) => !record?.[name]);
    for (const name of unit.coded ? ['model', 'tool', 'date'] : []) if (!record?.built?.[name]) blank.push(`built.${name}`);
    const changed = changesOf(unit).map((part) => ({ tests: 'acceptance tests', rest: 'contract, content or migrations' })[part] ?? part);
    if (!record) report(9, unit.id, 'has no unit.json. Run this script with "record".');
    else if (blank.length) report(9, unit.id, `has a blank record: ${blank.join(', ')}. Run this script with "record".`);
    else if (changed.length) report(9, unit.id, `has changed since its record was written (${changed.join(', ')}). Run this script with "record".`);

    const tester = record?.acceptance_tests_by;
    if (tester === SAME) report(8, unit.id, 'was tested by the session that wrote its code.');
    // Whoever built it and whoever changed it last both wrote its code.
    const writers = [record?.built?.model, record?.changed?.model].filter(Boolean);
    if (unit.risk === 'critical' && writers.length) {
      const related = (model) => writers.some((writer) => familyOf(writer) === familyOf(model));
      if (tester && tester !== SAME && related(tester)) report(8, unit.id, 'is critical, so a model of another family has to write its acceptance tests, or check all of them.');
      if (!record.reviewed_by || record.reviewed_by === SAME || familyOf(record.reviewed_by) === familyOf(writers.at(-1))) report(8, unit.id, 'is critical, so it needs a review by a model of another family. Name it with --reviewed-by.');
    }
  }
  // Only an ID with a prefix that some spec uses is surely meant as one: UTF-8 looks like an ID too.
  for (const [id, [file]] of cited) if (!known.has(id)) report(2, pathOf(file), `names ${id}, which no spec has.`);

  const age = manifest?.lastRebuild ? Math.floor((Date.parse(today) - Date.parse(manifest.lastRebuild)) / 86_400_000) : Infinity;
  // One that failed counts too: finding holes is what it's for.
  if (manifest && age > DRILL_DAYS && units.length > UNITS_WITHOUT_DRILL)
    report(4, 'manifest.yaml', `${manifest.lastRebuild ? `The last rebuild was ${age} days ago` : `There are ${units.length} units and none was ever rebuilt`}. Delete one unit's code and rebuild it.`);

  const running = (manifest?.exceptions ?? []).filter((entry) => entry.until >= today && String(entry.rule) !== '7');
  const open = problems.filter(({ rule, where }) => !running.some((entry) => String(entry.rule) === String(rule) && (!entry.units || entry.units.includes(where))));
  for (const { rule, where, text } of open) console.error(`Rule ${rule}  ${where}: ${text}`);
  const waived = problems.length - open.length;
  console.log(`Units: ${units.length}. Requirements: ${known.size}. Problems: ${open.length}${waived ? `, and ${waived} under an exception` : ''}.`);
  if (!withRecords) console.log('Rules 8 and 9 were left out: the job that writes the records after the merge has to check them.');
  if (manifest && !manifest.code.length) console.log('Files outside of units were not looked for: manifest.yaml names no folders under "code".');
  if (!units.length) console.error('No SPEC.md was found, so nothing was checked.');
  process.exit(open.length || !units.length ? 1 : 0);
}
