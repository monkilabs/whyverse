#!/usr/bin/env node
// Copied from github.com/monkilabs/sengu, templates/check.mjs, version 0.6 (MIT).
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
//   node check.mjs list                 writes docs/units.md: every unit, what it's for, what it uses and who uses it
//   node check.mjs list --json          prints the same for tools, with the record of each unit
//   node check.mjs code unit.id         prints the files of a unit that a rebuild deletes, without the units inside its folder.
//                                       To delete them: node check.mjs code unit.id | git --literal-pathspecs rm -q --pathspec-from-file=-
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
//
// Which units a unit uses stands in its spec, because the code can go. In JavaScript and TypeScript this script reads the imports,
// and says when the spec leaves one out: relative ones, short names from tsconfig.json or jsconfig.json, and packages of the
// same repository that are one unit. For another language, let the gate for module boundaries do it. It can't tell when a spec
// names a unit that the code no longer needs.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';

/** Outside a Git repository nobody can say which folders are generated, so these are taken to be. */
const GENERATED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage']);
const DRILL_DAYS = 31;
/** So few units need no drill and no list. */
const FEW_UNITS = 5;
const LIST = 'docs/units.md';
/** The sentence that stands in the template. */
const NO_PURPOSE = 'One sentence: who needs this, and what they can do with it.';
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

/** What a line at the top of a spec says: one value, or a list in brackets or line by line. */
function valuesOf(front, name) {
  const [, first, more] = new RegExp(`^${name}:[ \\t]*(.*)((?:\\n[ \\t]*(?:-[ \\t].*|#.*))*)`, 'm').exec(front) ?? [];
  if (first === undefined) return [];
  const clean = (text) => text.replace(/(^|\s)#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2');
  const value = clean(first);
  const list = value ? value.replace(/^\[(.*)\]$/, '$1').split(',') : more.split('\n').map((line) => line.replace(/^\s*-\s/, ''));
  return list.map(clean).filter(Boolean);
}

/** The first sentence under "Purpose", as plain text. */
function purposeOf(spec) {
  const text = /^## Purpose[ \t]*\n([\s\S]*?)(?=^#|$(?![\s\S]))/m.exec(spec)?.[1].trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' ') ?? '';
  const plain = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  // "e.g. a cart" goes on in small letters, so nothing ends there.
  return plain === NO_PURPOSE ? '' : plain.split(/(?<=[.!?])\s+(?=[^\p{Ll}\s])/u)[0];
}
const files = (filesOfGit() ?? [...walk(root)]).filter((file) => !pathOf(file).split('/').some((name) => name.startsWith('.'))).sort(inOrder);
const units = files
  .filter((file) => basename(file) === 'SPEC.md' && !pathOf(file).split('/').includes('templates'))
  .map((file) => {
    const dir = file.slice(0, -'SPEC.md'.length);
    const spec = read(file);
    const front = /^---\n([\s\S]*?)\n---/.exec(spec)?.[1] ?? '';
    const [id] = valuesOf(front, 'id');
    return {
      dir,
      folder: pathOf(dir) || '.',
      spec,
      id: id ?? (pathOf(dir) || '.'),
      hasId: /^[\w@-]+(\.[\w@-]+)*$/.test(id ?? ''),
      risk: valuesOf(front, 'risk')[0],
      owner: valuesOf(front, 'owner')[0],
      uses: [...new Set(valuesOf(front, 'depends_on'))].sort(),
      purpose: purposeOf(spec),
      /** Its requirements stand in a spec that several apps share, and are checked there. */
      shared: valuesOf(front, 'shared')[0],
      ids: [...spec.matchAll(ID)].map((match) => match[1]),
    };
  });
const appSpecs = files
  .filter((file) => APP_SPECS.test(pathOf(file)))
  .map((file) => ({ id: pathOf(file), spec: read(file), ids: [...read(file).matchAll(ID)].map((match) => match[1]) }));
/** A folder of a unit may lie inside another one's. A file belongs to the innermost. */
const byDepth = [...units].sort((a, b) => b.dir.length - a.dir.length);
const unitOf = (path) => byDepth.find((unit) => `${path}${sep}`.startsWith(unit.dir));
for (const unit of units) {
  // Everything in the folder, without the units inside it. A rebuild may replace only the code.
  const parts = { code: [], tests: [], rest: [] };
  for (const file of files) {
    if (unitOf(file) !== unit) continue;
    const name = file.slice(unit.dir.length);
    if (name === 'SPEC.md' || name === 'unit.json') continue;
    parts[/^acceptance[\\/]/.test(name) ? 'tests' : /^(contract\.|(migrations|content)[\\/])/.test(name) ? 'rest' : 'code'].push(file);
  }
  const hashOf = (some) => hash(some.map((file) => `${file.slice(unit.dir.length).replaceAll(sep, '/')}\n${hash(readFileSync(file))}`).join('\n'));
  unit.hashes = { spec: hash(unit.spec), code: hashOf(parts.code), tests: hashOf(parts.tests), rest: hashOf(parts.rest) };
  unit.code = parts.code;
  unit.tested = parts.tests.length > 0;
  unit.coded = parts.code.length > 0;
  unit.file = join(unit.dir, 'unit.json');
  unit.record = existsSync(unit.file) ? JSON.parse(read(unit.file)) : null;
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'record') record(rest);
else if (command === 'list' && (!rest.length || (rest.length === 1 && rest[0] === '--json'))) list(rest.length > 0);
else if (command === 'code' && rest.length === 1) code(rest[0]);
else if (command === undefined || (command === '--records-after-merge' && !rest.length)) check(command === undefined);
else {
  console.error(`Unknown: ${process.argv.slice(2).join(' ')}. The first lines of this script say what it takes.`);
  process.exit(1);
}

/** Short names for folders, from tsconfig.json and its like, for the files beside and below it. */
function shortNames() {
  const pathsIn = (file, seen = []) => {
    if (seen.includes(file) || !existsSync(file)) return [];
    let config;
    try {
      // Comments and commas at the end are allowed there, and "@app/*" is no comment.
      config = JSON.parse(read(file).replace(/("(?:[^"\\]|\\.)*")|\/\/.*|\/\*[\s\S]*?\*\//g, '$1').replace(/,(?=\s*[}\]])/g, ''));
    } catch {
      return [];
    }
    const { paths, baseUrl = '.' } = config.compilerOptions ?? {};
    if (paths) return Object.entries(paths).flatMap(([name, targets]) => targets.map((target) => ({ name, target: resolve(dirname(file), baseUrl, target) })));
    return [config.extends ?? []].flat().filter((other) => other.startsWith('.')).flatMap((other) => {
      const path = resolve(dirname(file), other);
      return pathsIn(existsSync(path) && statSync(path).isFile() ? path : `${path}.json`, [...seen, file]);
    });
  };
  return files
    .filter((file) => /^(ts|js)config(\.[\w-]+)*\.json$/.test(basename(file)))
    .flatMap((file) => pathsIn(file).map((entry) => ({ ...entry, dir: dirname(file) + sep })))
    // The nearest file counts first, and in it the longest name.
    .sort((a, b) => b.dir.length - a.dir.length || b.name.length - a.name.length);
}

/** Packages of this repository, by name. One that holds several units doesn't say which of them is meant. */
function packages() {
  const found = new Map();
  for (const file of files.filter((path) => basename(path) === 'package.json')) {
    const dir = dirname(file) + sep;
    const inside = units.filter((unit) => unit.dir.startsWith(dir));
    const unit = inside.length ? inside[0] : unitOf(dirname(file));
    const name = /"name"\s*:\s*"([^"]+)"/.exec(read(file))?.[1];
    if (name && unit && inside.length < 2) found.set(name, unit);
  }
  return found;
}

/** Which units the code of each unit imports, with a file that does it. Its tests may use others. */
function importsOf() {
  const names = shortNames();
  const known = packages();
  const target = (file, from) => {
    if (/^\.\.?(\/|$)/.test(from)) return unitOf(resolve(dirname(file), from));
    for (const { name, target, dir } of names) {
      if (!file.startsWith(dir)) continue;
      const [start, end] = name.split('*');
      if (end === undefined ? from === name : from.length >= name.length - 1 && from.startsWith(start) && from.endsWith(end))
        return unitOf(target.replace('*', () => from.slice(start.length, from.length - (end?.length ?? 0))));
    }
    return known.get(from.split('/').slice(0, from.startsWith('@') ? 2 : 1).join('/'));
  };
  return new Map(units.map((unit) => {
    const used = new Map();
    for (const file of unit.code) {
      if (!/\.([cm]?[jt]sx?|vue|svelte|astro)$/.test(file) || /[._](test|spec)\.\w+$/.test(file)) continue;
      const text = read(file).replace(/^\s*(\/\/|\/?\*).*$/gm, '');
      for (const [, , from] of text.matchAll(/\b(?:from|import|require)\s*\(?\s*(['"])([^'"\n]+)\1/g)) {
        const other = target(file, from);
        if (other && other !== unit && !used.has(other)) used.set(other, pathOf(file));
      }
    }
    return [unit, used];
  }));
}

/** What would make the list of units wrong. */
function structure() {
  const problems = [];
  const report = (where, text, breaks = false) => problems.push({ rule: 4, where, text, breaks });
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  for (const unit of units) {
    const { id, folder, uses } = unit;
    const twins = units.filter((other) => other.id === id);
    if (!unit.hasId) report(id, 'needs an ID in its SPEC.md, such as "id: shop.basket".', true);
    else if (twins.length > 1 && twins[0] === unit) report(id, `is the ID of several units: ${twins.map((twin) => twin.folder).join(', ')}. Give each its own.`, true);
    if (!unit.purpose) report(id, `doesn't say what it is for. Write one sentence under "Purpose" in ${folder}/SPEC.md.`);
    for (const other of uses) {
      if (other === id) report(id, 'names itself under depends_on.', true);
      else if (!byId.has(other)) report(id, `depends on ${other}, which is no unit.`, true);
    }
  }
  const reach = new Map(units.map(({ id }) => {
    const seen = new Set();
    const next = [id];
    while (next.length) for (const other of byId.get(next.pop())?.uses ?? []) if (!seen.has(other)) seen.add(other) && next.push(other);
    return [id, seen];
  }));
  for (const { id, uses } of units) {
    const circle = uses.filter((other) => other !== id && reach.get(other)?.has(id));
    if (circle.length) report(id, `and ${circle.join(', ')} use each other in a circle, so neither can be built without the other. Join them, or move what they share into a unit of its own.`);
  }
  for (const [{ id, uses }, used] of importsOf())
    for (const [other, file] of used) if (!uses.includes(other.id)) report(id, `uses ${other.id} in ${file}, and its spec doesn't name it under depends_on.`);
  return problems;
}

/** Every unit in one table for each area, the part of the ID before the first dot. */
function listText() {
  const sorted = [...units].sort((a, b) => (a.id < b.id ? -1 : 1));
  const areaOf = (id) => id.split('.')[0];
  const areas = [...new Set(sorted.map(({ id }) => areaOf(id)))];
  const usersOf = (id) => sorted.filter(({ uses }) => uses.includes(id)).map((unit) => unit.id);
  const cell = (text) => text.replaceAll('|', '\\|');
  const link = (path) => path.split('/').map((name) => encodeURIComponent(name).replaceAll('(', '%28').replaceAll(')', '%29')).join('/');
  const lines = [
    '<!-- Written by "check.mjs list" from the SPEC.md files. Change those and run it again. -->',
    '',
    '# Units',
    '',
    `${units.length} ${units.length === 1 ? 'unit' : 'units'}. Each one can be deleted and built again from its folder, which its name links to. A unit never contains another one: they use each other.`,
  ];
  // One area is drawn unit by unit, several area by area.
  const nodeOf = areas.length > 1 ? areaOf : (id) => id;
  const nodes = [...new Set(sorted.map(({ id }) => nodeOf(id)))];
  const arrows = [...new Set(sorted.flatMap(({ id, uses }) => uses.filter((other) => nodeOf(other) !== nodeOf(id)).map((other) => `  n${nodes.indexOf(nodeOf(id))} --> n${nodes.indexOf(nodeOf(other))}`)))];
  if (arrows.length && nodes.length <= 30) {
    const size = (node) => sorted.filter(({ id }) => nodeOf(id) === node).length;
    const label = (node) => (areas.length > 1 ? `${node}<br>${size(node)} ${size(node) === 1 ? 'unit' : 'units'}` : node);
    lines.push('', 'An arrow means "uses".', '', '```mermaid', 'flowchart LR', ...nodes.map((node, index) => `  n${index}["${label(node)}"]`), ...arrows, '```');
  }
  for (const area of areas) {
    lines.push('', `## ${area}`, '', "| Unit | What it's for | Risk | Uses | Used by |", '| --- | --- | --- | --- | --- |');
    for (const { id, folder, purpose, risk, uses } of sorted.filter((unit) => areaOf(unit.id) === area)) {
      const users = usersOf(id);
      lines.push(`| [${id}](${link(folder === '.' ? '../SPEC.md' : `../${folder}/SPEC.md`)}) | ${cell(purpose)} | ${risk ?? ''} | ${uses.join(', ')} | ${users.length > 5 ? `${users.length} units` : users.join(', ')} |`.replace(/\|  (?=\|)/g, '| '));
    }
  }
  if (appSpecs.length) {
    lines.push('', '## Across units', '');
    for (const { id, spec } of appSpecs) lines.push(`- [${/^# (.+)$/m.exec(spec)?.[1].trim() ?? id}](${link(id.replace(/^docs\//, ''))})`);
  }
  return `${lines.join('\n')}\n`;
}

/** A formatter may move the columns of a table. That doesn't make the list old. */
function loosely(text) {
  return text.replace(/-{3,}/g, '---').replace(/[ \t]+/g, ' ').replace(/ $/gm, '').trim();
}

function list(forTools) {
  const wrong = structure().filter(({ breaks }) => breaks);
  for (const { rule, where, text } of wrong) console.error(`Rule ${rule}  ${where}: ${text}`);
  if (wrong.length || !units.length) {
    console.error(units.length ? 'The list would be wrong, so it was not written.' : 'No SPEC.md was found.');
    process.exit(1);
  }
  if (forTools) {
    const all = [...units].sort((a, b) => (a.id < b.id ? -1 : 1));
    console.log(JSON.stringify({
      units: all.map(({ id, folder, purpose, risk, owner, shared, uses, ids, record }) => ({
        id, folder, purpose, risk, owner, shared, uses, used_by: all.filter((other) => other.uses.includes(id)).map((other) => other.id), requirements: ids, record,
      })),
    }, null, 2));
    return;
  }
  mkdirSync(dirname(join(root, LIST)), { recursive: true });
  const text = listText();
  // What a formatter did to the table stays.
  if (!existsSync(join(root, LIST)) || loosely(read(join(root, LIST))) !== loosely(text)) writeFileSync(join(root, LIST), text);
  console.log(`${LIST}: ${units.length} units.`);
}

function code(id) {
  const [unit, ...twins] = units.filter((one) => one.id === id);
  if (!unit || twins.length) {
    console.error(unit ? `Several units are called ${id}.` : `No unit is called ${id}.`);
    process.exit(1);
  }
  for (const file of unit.code) console.log(pathOf(file));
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
    else if (exception.units?.some((name) => !units.some((unit) => unit.id === name) && !existsSync(join(root, name))))
      report(7, where, `names ${exception.units.filter((name) => !units.some((unit) => unit.id === name) && !existsSync(join(root, name))).join(', ')}, which doesn't exist. Take it off the list.`);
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
  problems.push(...structure());
  if (units.length > FEW_UNITS || existsSync(join(root, LIST))) {
    const old = existsSync(join(root, LIST)) ? loosely(read(join(root, LIST))) : null;
    if (old !== loosely(listText())) report(6, LIST, `${old === null ? 'is missing' : 'is out of date'}. Run this script with "list".`);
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
  if (manifest && age > DRILL_DAYS && units.length > FEW_UNITS)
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
