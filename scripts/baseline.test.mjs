// Tests for scripts/baseline.mjs. Every fixture is a fresh temp folder, removed when its test ends.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { check, main, readDir, readManifest, sync, treeHash } from './baseline.mjs'

const REAL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = path.join(REAL_ROOT, 'scripts', 'baseline.mjs')

const skillMd = (name, body = 'Body.\n') => `---\nname: ${name}\ndescription: "Does ${name}."\n---\n\n${body}`

function temp(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'baseline-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function put(root, rel, content) {
  const file = path.join(root, ...rel.split('/'))
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const writeManifest = (root, skills) => put(root, 'baseline.json', JSON.stringify({ skills }))

// A Claude plugin folder at the repo root: its plugin.json and one SKILL.md per id.
function plugin(root, name, ids) {
  put(root, `${name}/.claude-plugin/plugin.json`, JSON.stringify({ name, version: '1.0.0' }))
  for (const id of ids) put(root, `${name}/skills/${id}/SKILL.md`, skillMd(id))
}

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' })

// A git repo standing in for the Velox app, with `files` (path -> content) committed.
function makeApp(t, files) {
  const dir = temp(t)
  git(dir, 'init', '-q')
  git(dir, 'config', 'user.email', 'test@example.com')
  git(dir, 'config', 'user.name', 'Test')
  git(dir, 'config', 'commit.gpgsign', 'false')
  for (const [rel, content] of Object.entries(files)) put(dir, rel, content)
  git(dir, 'add', '.')
  git(dir, 'commit', '-q', '-m', 'add skills')
  return dir
}

// One committed skill, "demo", plus an untracked file beside it.
function appRepo(t) {
  const dir = makeApp(t, {
    'resources/system-skills/demo/SKILL.md': skillMd('demo'),
    'resources/system-skills/demo/references/a.md': 'A.\n',
  })
  put(dir, 'resources/system-skills/demo/scratch.md', 'Not committed.\n')
  return dir
}

// A repo holding one built-in skill, "demo", exported from `app`.
function repoWithDemo(t, app) {
  const root = temp(t)
  writeManifest(root, [{ id: 'demo', app: 'system-skills/demo' }])
  sync(root, { app })
  return root
}

// A repo whose manifest lists each id of `skills`, exported from a folder holding that SKILL.md text.
function repoExporting(t, skills) {
  const app = makeApp(
    t,
    Object.fromEntries(Object.entries(skills).map(([id, text]) => [`resources/system-skills/${id}/SKILL.md`, text])),
  )
  const root = temp(t)
  writeManifest(root, Object.keys(skills).map((id) => ({ id, app: `system-skills/${id}` })))
  sync(root, { app })
  return root
}

test('sync --app writes skills only, copying tracked files and recording the tree and the commit', (t) => {
  const app = appRepo(t)
  const root = repoWithDemo(t, app)
  assert.equal(existsSync(path.join(root, 'skills/demo/scratch.md')), false)
  assert.equal(readFileSync(path.join(root, 'skills/demo/references/a.md'), 'utf8'), 'A.\n')
  assert.equal(readFileSync(path.join(root, 'skills/demo/SKILL.md'), 'utf8'), skillMd('demo'))
  const manifest = readManifest(root)
  assert.equal(manifest.appCommit, git(app, 'rev-parse', '--short', 'HEAD').trim())
  assert.equal(manifest.skills[0].tree, treeHash(readDir(path.join(root, 'skills/demo')).files))
  assert.deepEqual(check(root), [])
  assert.deepEqual(check(root, { app }), [])
})

test('sync --app reports the count and the app commit', (t) => {
  const app = appRepo(t)
  const root = temp(t)
  writeManifest(root, [{ id: 'demo', app: 'system-skills/demo' }])
  assert.match(sync(root, { app }), /^skills\/: 1 skills from the app at [0-9a-f]+$/)
})

test('sync needs --app, in the function and on the command line', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  assert.throws(() => sync(root), /sync needs --app/)
  const run = spawnSync(process.execPath, [SCRIPT, 'sync'], { encoding: 'utf8' })
  assert.equal(run.status, 2)
  assert.match(run.stderr, /sync needs --app/)
  assert.match(run.stderr, /Usage:/)
})

test('junk files are neither copied nor compared', (t) => {
  const app = makeApp(t, {
    'resources/system-skills/demo/SKILL.md': skillMd('demo'),
    'resources/system-skills/demo/references/a.md': 'A.\n',
    'resources/system-skills/demo/__pycache__/x.pyc': 'junk',
    'resources/system-skills/demo/.DS_Store': 'junk',
    'resources/system-skills/demo/y.pyc': 'junk',
  })
  const root = repoWithDemo(t, app)
  assert.deepEqual([...readDir(path.join(root, 'skills/demo')).files.keys()].sort(), ['SKILL.md', 'references/a.md'])
  put(root, 'skills/demo/.pytest_cache/z', 'junk')
  assert.deepEqual(check(root), [])
  assert.deepEqual(check(root, { app }), [])
})

test('a hand edit of an app export is reported as not editable here', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  writeFileSync(path.join(root, 'skills/demo/references/a.md'), 'Edited.\n')
  const problems = check(root)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /skills\/demo is not the export recorded in baseline\.json/)
  assert.match(problems[0], /must not be edited here: change it in the app, then node scripts\/baseline\.mjs sync --app/)
})

test('a file added to an export is reported', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  put(root, 'skills/demo/stray.md', 'Stray.\n')
  assert.match(check(root)[0], /skills\/demo is not the export recorded/)
})

test('sync --app refuses an uncommitted change in the app and leaves skills as it was', (t) => {
  const app = appRepo(t)
  const root = repoWithDemo(t, app)
  const before = readFileSync(path.join(root, 'skills/demo/SKILL.md'), 'utf8')
  put(app, 'resources/system-skills/demo/SKILL.md', skillMd('demo', 'Uncommitted.\n'))
  assert.throws(() => sync(root, { app }), /uncommitted changes/)
  assert.equal(readFileSync(path.join(root, 'skills/demo/SKILL.md'), 'utf8'), before)
})

test('check --app reports a built-in skill as stale after the app commits a change', (t) => {
  const app = appRepo(t)
  const root = repoWithDemo(t, app)
  put(app, 'resources/system-skills/demo/references/a.md', 'A, changed.\n')
  git(app, 'commit', '-q', '-am', 'change demo')
  assert.deepEqual(check(root), [])
  const problems = check(root, { app })
  assert.equal(problems.length, 1)
  assert.match(problems[0], /skills\/demo is stale against the app checkout: references\/a\.md differs/)
  sync(root, { app })
  assert.deepEqual(check(root, { app }), [])
})

test('sync --app refuses a tracked symlink in the app', { skip: process.platform === 'win32' }, (t) => {
  const app = appRepo(t)
  symlinkSync('SKILL.md', path.join(app, 'resources/system-skills/demo/link.md'))
  git(app, 'add', 'resources')
  git(app, 'commit', '-q', '-m', 'add a link')
  const root = temp(t)
  writeManifest(root, [{ id: 'demo', app: 'system-skills/demo' }])
  assert.throws(() => sync(root, { app }), /link\.md is a symlink/)
  assert.equal(existsSync(path.join(root, 'skills')), false)
})

test('an extra folder under skills is reported and sync removes it', (t) => {
  const app = appRepo(t)
  const root = repoWithDemo(t, app)
  put(root, 'skills/stray/SKILL.md', skillMd('stray'))
  const problems = check(root)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /skills\/stray is not in baseline\.json/)
  sync(root, { app })
  assert.deepEqual(readdirSync(path.join(root, 'skills')), ['demo'])
  assert.deepEqual(check(root), [])
})

test('a stray file under skills is reported', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  put(root, 'skills/notes.md', 'Stray.\n')
  const problems = check(root)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /skills\/notes\.md is not in baseline\.json/)
})

test('a skill folder missing from skills is reported, and so is skills itself', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  rmSync(path.join(root, 'skills/demo'), { recursive: true })
  assert.match(check(root)[0], /skills\/demo is missing/)
  rmSync(path.join(root, 'skills'), { recursive: true })
  assert.match(check(root)[0], /skills\/ is missing/)
})

test('CRLF in the copy compares equal to LF in the export', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  writeFileSync(path.join(root, 'skills/demo/references/a.md'), 'A.\r\n')
  assert.deepEqual(check(root), [])
  assert.equal(
    treeHash(new Map([['a.md', Buffer.from('x\r\ny\r\n')]])),
    treeHash(new Map([['a.md', Buffer.from('x\ny\n')]])),
  )
})

test('a differing binary file is reported, byte for byte', (t) => {
  const app = makeApp(t, {
    'resources/system-skills/demo/SKILL.md': skillMd('demo'),
    'resources/system-skills/demo/data.bin': Buffer.from([1, 0, 13, 10, 2]),
  })
  const root = repoWithDemo(t, app)
  assert.deepEqual(check(root), [])
  writeFileSync(path.join(root, 'skills/demo/data.bin'), Buffer.from([1, 0, 10, 2]))
  assert.match(check(root)[0], /skills\/demo is not the export recorded/)
  assert.ok(check(root, { app }).some((p) => /data\.bin differs/.test(p)))
})

test('check reports a symlink inside skills', { skip: process.platform === 'win32' }, (t) => {
  const root = repoWithDemo(t, appRepo(t))
  symlinkSync('SKILL.md', path.join(root, 'skills/demo/link.md'))
  assert.ok(check(root).some((p) => /skills\/demo\/link\.md is a symlink/.test(p)))
})

for (const [label, skills, expected] of [
  ['a duplicate id', [{ id: 'a', app: 'x' }, { id: 'a', app: 'y' }], /"a".*listed twice/],
  ['an id with a slash', [{ id: 'a/b', app: 'x' }], /"a\/b".*"id" must be a folder name/],
  ['a from entry, which is no longer known', [{ id: 'a', from: 'x' }], /"app" must be a relative POSIX path/],
  ['an entry with no app', [{ id: 'a' }], /"app" must be a relative POSIX path/],
  ['an app path with ..', [{ id: 'a', app: 'x/../y' }], /"app" must be a relative POSIX path/],
  ['an app path that starts with a slash', [{ id: 'a', app: '/etc' }], /"app" must be a relative POSIX path/],
  ['an empty skills list', [], /"skills" must be a non-empty array/],
]) {
  test(`a manifest with ${label} is refused by sync and check`, (t) => {
    const root = temp(t)
    writeManifest(root, skills)
    assert.throws(() => sync(root, { app: root }), expected)
    assert.match(check(root).join('\n'), expected)
  })
}

test('a manifest that is not there is refused by check', (t) => {
  assert.match(check(temp(t))[0], /baseline\.json cannot be read/)
})

test('a SKILL.md whose name differs from its folder is reported', (t) => {
  const root = repoExporting(t, { alpha: skillMd('beta') })
  assert.match(check(root).join('\n'), /skills\/alpha\/SKILL\.md: front matter name "beta" must equal the folder name "alpha"/)
})

test('a SKILL.md without a description, without front matter or over the size limit is reported', (t) => {
  const root = repoExporting(t, {
    a: '---\nname: a\ndescription:\n---\n',
    b: '# No front matter\n',
    c: `${skillMd('c')}${'x'.repeat(256_001)}`,
    d: '---\nname: d\ndescription: >\n  Folded text.\n---\n',
  })
  const out = check(root).join('\n')
  assert.match(out, /skills\/a\/SKILL\.md: front matter description is empty/)
  assert.match(out, /skills\/b\/SKILL\.md does not start with a --- front matter block/)
  assert.match(out, /skills\/c\/SKILL\.md is 256\d{3} bytes, over the 256000/)
  assert.doesNotMatch(out, /skills\/d\//)
})

test('check on this repo finds no problem', () => {
  assert.deepEqual(check(REAL_ROOT), [])
})

test('the command line exits 2 with the usage for anything it does not know', () => {
  for (const args of [[], ['bogus'], ['check', '--nope'], ['sync'], ['sync', '--app']]) {
    const run = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' })
    assert.equal(run.status, 2, args.join(' '))
    assert.match(run.stderr, /Usage:/)
  }
})

test('the command runs when started through a symlinked path', { skip: process.platform === 'win32' }, (t) => {
  const link = path.join(temp(t), 'scripts-link')
  symlinkSync(path.dirname(SCRIPT), link)
  const usage = spawnSync(process.execPath, [path.join(link, 'baseline.mjs'), 'bogus'], { encoding: 'utf8' })
  assert.equal(usage.status, 2)
  assert.match(usage.stderr, /Usage:/)
  const clean = spawnSync(process.execPath, [path.join(link, 'baseline.mjs'), 'check'], { encoding: 'utf8' })
  assert.equal(clean.status, 0, clean.stderr)
  assert.match(clean.stdout, /^ok/)
})

test('the command prints ok and returns 0 when clean, and one line per problem and 1 when not', (t) => {
  const root = repoWithDemo(t, appRepo(t))
  const out = []
  const err = []
  t.mock.method(console, 'log', (line) => out.push(line))
  t.mock.method(console, 'error', (line) => err.push(line))
  assert.equal(main(['check'], root), 0)
  assert.match(out[0], /^ok/)
  put(root, 'skills/stray/SKILL.md', skillMd('stray'))
  assert.equal(main(['check'], root), 1)
  assert.equal(err.length, 1)
  assert.match(err[0], /skills\/stray is not in baseline\.json/)
})
