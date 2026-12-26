#!/usr/bin/env node
// Copied from github.com/monkilabs/llm-driven-development, templates/check.mjs, version 0.4 (MIT).
// Its tests are there too: change it there, then copy it here.
//
// The rules of the manifesto that a machine can check. Copy it into your repository and run it in CI.
// It needs Node 22 or newer and nothing else. Port it if your project speaks another language.
//
//   node check.mjs                      checks everything, and exits with 1 on a problem
//   node check.mjs record --model vendor/model-5 --tool agent@3 [--tests-by vendor/model-7] [--rebuilt] [--date 2026-12-26] [unit.id …]
//                                       writes unit.json for every unit whose spec or code has changed,
//                                       or for the units you name
//
// --tests-by says who wrote the acceptance tests. Write "same session" if it was the session that wrote the code.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'templates']);
const DRILL_DAYS = 31;
const UNITS_WITHOUT_DRILL = 5;
const SAME = 'same session';

const root = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const hash = (text) => `sha256:${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (entry.name.startsWith('.') || SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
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
    const entry = /^\s*(-\s+)?(rule|owner|reason|until):\s*(.*)$/.exec(line);
    if (entry) {
      if (entry[1]) exceptions.push({});
      if (!exceptions.length) continue;
      field = entry[2];
      exceptions.at(-1)[field] = entry[3].replace(/^[>|]-?$/, '').replace(/\s+#.*$/, '').replace(/^(["'])(.*)\1$/, '$2');
    } else if (field) exceptions.at(-1)[field] = `${exceptions.at(-1)[field]} ${line.trim()}`.trim();
  }
  return { exceptions, lastRebuild: /\d{4}-\d{2}-\d{2}/.exec((blocks.last_rebuild ?? []).join(' ').replace(/#.*/, ''))?.[0] };
}

const files = [...walk(root)];
const units = files
  .filter((file) => basename(file) === 'SPEC.md')
  .map((file) => {
    const dir = file.slice(0, -'SPEC.md'.length);
    const spec = read(file);
    return {
      dir,
      spec,
      id: /^id:\s*([^\s#]+)/m.exec(spec)?.[1] ?? relative(root, dir),
      risk: /^risk:\s*(\w+)/m.exec(spec)?.[1],
      ids: [...spec.matchAll(/^- ([A-Z][A-Z0-9]*-A?\d+)\b/gm)].map((match) => match[1]),
    };
  });
for (const unit of units) {
  // Everything in the folder that a rebuild may replace, without the units inside it.
  const code = files.filter(
    (file) =>
      file.startsWith(unit.dir) &&
      !units.some((other) => other !== unit && other.dir.startsWith(unit.dir) && file.startsWith(other.dir)) &&
      !/^(SPEC\.md|unit\.json|contract\..*|acceptance[\\/].*)$/.test(file.slice(unit.dir.length)),
  );
  unit.specHash = hash(unit.spec);
  unit.codeHash = hash(code.map((file) => `${file.slice(unit.dir.length).replaceAll(sep, '/')}\n${hash(readFileSync(file))}`).join('\n'));
  unit.file = join(unit.dir, 'unit.json');
  unit.record = existsSync(unit.file) ? JSON.parse(read(unit.file)) : null;
}

if (process.argv[2] === 'record') record(process.argv.slice(3));
else check();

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
  if (!options.model || !options.tool) stop('Say who did the work: --model and --tool.');
  const unknown = named.filter((id) => !units.some((unit) => unit.id === id));
  if (unknown.length) stop(`No unit is called ${unknown.join(', ')}.`);
  const chosen = units.filter((unit) =>
    named.length ? named.includes(unit.id) : unit.record?.spec !== unit.specHash || unit.record?.code !== unit.codeHash,
  );
  const untested = chosen.filter((unit) => !options['tests-by'] && !unit.record?.acceptance_tests_by);
  if (untested.length) stop(`Say who wrote the acceptance tests of ${untested.map((unit) => unit.id).join(', ')}: --tests-by.`);
  for (const unit of chosen) {
    const who = { model: options.model, tool: options.tool, date: options.date ?? today };
    const old = unit.record ?? {};
    const fresh = options.rebuilt || !old.built?.model;
    const next = {
      ...old,
      id: unit.id,
      spec: unit.specHash,
      code: unit.codeHash,
      built: fresh ? { ...old.built, ...who } : old.built,
      changed: fresh ? null : who,
      acceptance_tests_by: options['tests-by'] ?? old.acceptance_tests_by,
    };
    writeFileSync(unit.file, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`${unit.id}: ${fresh ? 'built' : 'changed'} by ${who.model}`);
  }
}

function check() {
  const problems = [];
  const report = (rule, where, text) => problems.push({ rule, where, text });
  const manifest = readManifest();
  if (!manifest) report(7, 'manifest.yaml', 'is missing. Copy it from templates/manifest.yaml.');

  for (const [index, exception] of (manifest?.exceptions ?? []).entries()) {
    const missing = ['rule', 'owner', 'reason', 'until'].filter((name) => !exception[name]);
    const where = `manifest.yaml, exception ${index + 1}`;
    if (missing.length) report(7, where, `has no ${missing.join(', ')}.`);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(exception.until)) report(7, where, 'needs an end date such as 2027-03-31.');
    else if (exception.until < today) report(7, where, `ended on ${exception.until}. Follow rule ${exception.rule}, or agree on a new date.`);
  }

  const cited = new Map();
  const prefixes = new Set(units.flatMap((unit) => unit.ids.map((id) => id.split('-')[0])));
  for (const file of files) {
    const path = relative(root, file).split(sep);
    if (!path.includes('acceptance') && !/[._](test|spec)\.\w+$|^test_/.test(basename(file))) continue;
    for (const [id, prefix] of read(file).matchAll(/\b([A-Z][A-Z0-9]*)-A?\d+\b/g)) if (prefixes.has(prefix)) cited.set(id, path.join('/'));
  }
  const known = new Map();
  for (const unit of units) {
    for (const id of unit.ids) {
      if (known.has(id)) report(2, unit.id, `uses ${id}, which ${known.get(id)} has already.`);
      known.set(id, unit.id);
      if (!cited.has(id)) report(2, unit.id, `${id} has no test. Name it in the title of one.`);
    }
    if (/^\s*(-\s+)?OPEN:/m.test(unit.spec)) report(1, unit.id, 'has an open question. Ask a person, and write the answer into the spec.');

    const { record } = unit;
    const blank = ['spec', 'code', 'acceptance_tests_by'].filter((name) => !record?.[name]);
    for (const name of ['model', 'tool', 'date']) if (!record?.built?.[name]) blank.push(`built.${name}`);
    if (!record) report(9, unit.id, 'has no unit.json. Run this script with "record".');
    else if (blank.length) report(9, unit.id, `has a blank record: ${blank.join(', ')}. Run this script with "record".`);
    else if (record.spec !== unit.specHash || record.code !== unit.codeHash)
      report(9, unit.id, `has changed since its record was written (${record.spec === unit.specHash ? 'code' : 'spec'}). Run this script with "record".`);

    const tester = record?.acceptance_tests_by;
    if (tester === SAME && unit.risk !== 'low') report(8, unit.id, 'was tested by the session that wrote its code.');
    if (unit.risk === 'critical' && tester && tester === record.built?.model) report(8, unit.id, 'is critical, so another model has to write its acceptance tests.');
  }
  for (const [id, file] of cited) if (!known.has(id)) report(2, file, `names ${id}, which no spec has.`);

  const age = manifest?.lastRebuild ? Math.floor((Date.parse(today) - Date.parse(manifest.lastRebuild)) / 86_400_000) : Infinity;
  if (manifest && age > DRILL_DAYS && units.length > UNITS_WITHOUT_DRILL)
    report(4, 'manifest.yaml', `${manifest.lastRebuild ? `The last rebuild was ${age} days ago` : `There are ${units.length} units and none was ever rebuilt`}. Delete one unit's code and rebuild it.`);

  const excused = new Set((manifest?.exceptions ?? []).filter((entry) => entry.until >= today).map((entry) => String(entry.rule)));
  excused.delete('7');
  const open = problems.filter((problem) => !excused.has(String(problem.rule)));
  for (const { rule, where, text } of open) console.error(`Rule ${rule}  ${where}: ${text}`);
  const waived = problems.length - open.length;
  console.log(`Units: ${units.length}. Requirements: ${known.size}. Problems: ${open.length}${waived ? `, and ${waived} under an exception` : ''}.`);
  if (!units.length) console.error('No SPEC.md was found, so nothing was checked.');
  process.exit(open.length || !units.length ? 1 : 0);
}
