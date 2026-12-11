#!/usr/bin/env node
// Keeps skills/ equal to what baseline.json says: exports of the skills built into the
// Velox app, written from a checkout of it. Node built-ins only.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const USAGE = `Usage:
  node scripts/baseline.mjs sync --app <dir>     re-export the built-in skills into skills/ from a checkout of the Velox app
  node scripts/baseline.mjs check                exit 1 if skills/ is not what baseline.json says
  node scripts/baseline.mjs check --app <dir>    also list built-in skills whose export differs from that checkout`

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MANIFEST = 'baseline.json'
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
// The app refuses a longer SKILL.md.
const MAX_SKILL_MD_BYTES = 256_000
// Junk a test run or the OS leaves behind: never copied, never compared.
const JUNK_NAMES = new Set(['__pycache__', '.pytest_cache', '.DS_Store'])
const SYNC_APP_HINT = 'node scripts/baseline.mjs sync --app <a checkout of the Velox app>'

const isJunk = (rel) => rel.split('/').some((s) => JUNK_NAMES.has(s)) || rel.endsWith('.pyc')
const sha256 = (data) => createHash('sha256').update(data).digest('hex')
const builtInDir = (root) => path.join(root, 'skills')
const fromPosix = (root, rel) => path.join(root, ...rel.split('/'))

function isDir(p) {
  try {
    return statSync(p).isDirectory()
  } catch {
    return false
  }
}

function isFile(p) {
  try {
    return statSync(p).isFile()
  } catch {
    return false
  }
}

// A file with no NUL byte is text, and CRLF reads as LF so a Windows checkout compares equal.
// The latin1 round trip keeps every other byte as it was.
function normalized(bytes) {
  if (bytes.includes(0)) return bytes
  return Buffer.from(bytes.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')
}

// Hash of a folder read into a Map of POSIX relative path -> bytes.
export function treeHash(files) {
  const hash = createHash('sha256')
  for (const rel of [...files.keys()].sort()) {
    hash.update(`${rel}\0${sha256(normalized(files.get(rel)))}\n`)
  }
  return hash.digest('hex')
}

// Regular files (junk skipped) and symlinks under dir, by POSIX relative path.
export function readDir(dir, prefix = '', out = { files: new Map(), links: [] }) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix + e.name
    if (isJunk(rel)) continue
    if (e.isSymbolicLink()) out.links.push(rel)
    else if (e.isDirectory()) readDir(path.join(dir, e.name), `${rel}/`, out)
    else if (e.isFile()) out.files.set(rel, readFileSync(path.join(dir, e.name)))
  }
  return out
}

// The first file in which two folders (as Maps) differ, or null.
export function firstDifference(source, copy) {
  for (const rel of [...new Set([...source.keys(), ...copy.keys()])].sort()) {
    if (!copy.has(rel)) return `${rel} is missing from the copy`
    if (!source.has(rel)) return `${rel} exists only in the copy`
    if (!normalized(source.get(rel)).equals(normalized(copy.get(rel)))) return `${rel} differs`
  }
  return null
}

function frontMatter(text) {
  const lines = text.split(/\r?\n/)
  if (lines[0].trimEnd() !== '---') return null
  const end = lines.findIndex((l, i) => i > 0 && l.trimEnd() === '---')
  if (end < 0) return null
  const fields = {}
  for (let i = 1; i < end; i++) {
    const m = /^([A-Za-z_][\w-]*):[ \t]*(.*)$/.exec(lines[i])
    if (!m) continue
    let value = m[2].trim()
    if (/^[>|][+-]?$/.test(value)) {
      // A block scalar: its text is the indented lines under the key.
      const body = []
      while (i + 1 < end && /^\s/.test(lines[i + 1])) body.push(lines[++i].trim())
      value = body.join(' ').trim()
    } else if (/^(["']).*\1$/.test(value) && value.length > 1) {
      value = value.slice(1, -1)
    }
    fields[m[1]] = value
  }
  return fields
}

function skillMdProblems(id, bytes) {
  const where = `skills/${id}/SKILL.md`
  if (!bytes) return [`${where} is missing`]
  const problems = []
  if (bytes.length > MAX_SKILL_MD_BYTES) {
    problems.push(`${where} is ${bytes.length} bytes, over the ${MAX_SKILL_MD_BYTES} the app accepts`)
  }
  const fields = frontMatter(bytes.toString('utf8'))
  if (!fields) return [...problems, `${where} does not start with a --- front matter block`]
  if (fields.name !== id) {
    problems.push(`${where}: front matter name ${JSON.stringify(fields.name ?? '')} must equal the folder name "${id}"`)
  }
  if (!fields.description) problems.push(`${where}: front matter description is empty`)
  return problems
}

const isRelPosix = (p) =>
  typeof p === 'string' &&
  !p.includes('\\') &&
  !p.startsWith('/') &&
  !p.split('/').some((s) => s === '' || s === '.' || s === '..')

export function validateManifest(manifest) {
  if (!manifest || !Array.isArray(manifest.skills) || manifest.skills.length === 0) {
    return [`${MANIFEST}: "skills" must be a non-empty array`]
  }
  const problems = []
  const seen = new Set()
  manifest.skills.forEach((entry, i) => {
    const name = entry && typeof entry.id === 'string' && entry.id ? `"${entry.id}"` : `#${i}`
    const bad = (why) => problems.push(`${MANIFEST}: skill ${name}: ${why}`)
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return bad('must be an object')
    if (typeof entry.id !== 'string' || !ID_PATTERN.test(entry.id)) {
      bad('"id" must be a folder name: letters, digits, . _ -, starting with a letter or digit')
    } else if (seen.has(entry.id)) {
      bad('"id" is listed twice')
    } else {
      seen.add(entry.id)
    }
    if (!isRelPosix(entry.app)) bad('"app" must be a relative POSIX path with no ".." segment')
    if (entry.tree !== undefined && !/^[0-9a-f]{64}$/.test(entry.tree)) bad('"tree" must be a sha256 hex string')
  })
  if (manifest.appCommit !== undefined && typeof manifest.appCommit !== 'string') {
    problems.push(`${MANIFEST}: "appCommit" must be a string`)
  }
  return problems
}

// Throws with one problem per line when the manifest is missing, unreadable or invalid.
export function readManifest(root) {
  let manifest
  try {
    manifest = JSON.parse(readFileSync(path.join(root, MANIFEST), 'utf8'))
  } catch (e) {
    throw new Error(`${MANIFEST} cannot be read: ${e.message}`)
  }
  const problems = validateManifest(manifest)
  if (problems.length) throw new Error(problems.join('\n'))
  return manifest
}

// A fixed key order, so a rewrite of an unchanged manifest is byte for byte the same file.
function serialize(manifest) {
  const skills = manifest.skills.map((e) => ({ id: e.id, app: e.app, tree: e.tree }))
  return `${JSON.stringify({ appCommit: manifest.appCommit, skills }, null, 2)}\n`
}

function git(dir, args) {
  try {
    return execFileSync('git', ['-C', dir, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 256 * 1024 * 1024,
    })
  } catch (e) {
    throw new Error(`git ${args[0]} failed in ${dir}: ${String(e.stderr || e.message).trim()}`)
  }
}

// Only git-tracked files, so what an editor or a build left in the checkout never ships.
function readFromApp(appDir, entry) {
  const base = `resources/${entry.app}`
  if (!isDir(fromPosix(appDir, base))) {
    throw new Error(`skill "${entry.id}": ${base} is not in the app checkout ${appDir}`)
  }
  const files = new Map()
  for (const line of git(appDir, ['ls-files', '-s', '-z', '--', base]).split('\0').filter(Boolean)) {
    const file = line.slice(line.indexOf('\t') + 1)
    if (line.startsWith('120000')) {
      throw new Error(`skill "${entry.id}": ${file} is a symlink in the app checkout, which a copy would not carry`)
    }
    const rel = file.slice(base.length + 1)
    if (!isJunk(rel)) files.set(rel, readFileSync(fromPosix(appDir, file)))
  }
  if (!files.has('SKILL.md')) throw new Error(`skill "${entry.id}": ${base} tracks no SKILL.md`)
  return files
}

function requireCommitted(appDir, entries) {
  // -uno: an untracked file is never exported, so it cannot make the export differ from a commit.
  const dirty = git(appDir, [
    'status', '--porcelain', '--untracked-files=no', '--',
    ...entries.map((e) => `resources/${e.app}`),
  ]).trim()
  if (dirty) {
    throw new Error(
      `The app checkout ${appDir} has uncommitted changes in the skills to export, so the export would not be of a commit:\n${dirty}\nCommit or discard them there, then run sync again.`,
    )
  }
}

export function sync(root, { app } = {}) {
  if (!app) throw new Error(`sync needs --app: ${SYNC_APP_HINT}`)
  const manifest = readManifest(root)
  requireCommitted(app, manifest.skills)
  const appCommit = git(app, ['rev-parse', '--short', 'HEAD']).trim()
  // Everything is read and checked before the first write, so a refusal leaves skills/ as it was.
  const plan = new Map()
  for (const entry of manifest.skills) plan.set(entry.id, readFromApp(app, entry))
  const dir = builtInDir(root)
  mkdirSync(dir, { recursive: true })
  for (const [id, files] of plan) {
    rmSync(path.join(dir, id), { recursive: true, force: true })
    for (const [rel, bytes] of files) {
      const target = path.join(dir, id, ...rel.split('/'))
      mkdirSync(path.dirname(target), { recursive: true })
      writeFileSync(target, bytes)
    }
  }
  for (const name of readdirSync(dir)) {
    if (!plan.has(name)) rmSync(path.join(dir, name), { recursive: true, force: true })
  }
  for (const entry of manifest.skills) entry.tree = treeHash(plan.get(entry.id))
  manifest.appCommit = appCommit
  const text = serialize(manifest)
  const file = path.join(root, MANIFEST)
  if (text !== readFileSync(file, 'utf8')) writeFileSync(file, text)
  return `skills/: ${manifest.skills.length} skills from the app at ${appCommit}`
}

// Every problem, one string each; an empty list means skills/ is exactly what the manifest
// says.
export function check(root, { app } = {}) {
  let manifest
  try {
    manifest = readManifest(root)
  } catch (e) {
    return e.message.split('\n')
  }
  const problems = []
  const dir = builtInDir(root)
  if (!isDir(dir)) return [...problems, `skills/ is missing. Run: ${SYNC_APP_HINT}`]
  let appDir = app
  if (appDir) {
    try {
      git(appDir, ['rev-parse', '--short', 'HEAD'])
    } catch (e) {
      problems.push(e.message)
      appDir = null
    }
  }
  const listed = new Set(manifest.skills.map((e) => e.id))
  const seen = new Set()
  const folders = new Set()
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (isJunk(e.name)) continue
    seen.add(e.name)
    if (!listed.has(e.name)) problems.push(`skills/${e.name} is not in ${MANIFEST}. Remove it, or run: ${SYNC_APP_HINT}`)
    else if (e.isSymbolicLink()) problems.push(`skills/${e.name} is a symlink, which a copy would not carry`)
    else if (!e.isDirectory()) problems.push(`skills/${e.name} must be a folder`)
    else folders.add(e.name)
  }
  for (const entry of manifest.skills) {
    const { id } = entry
    const where = `skills/${id}`
    if (!folders.has(id)) {
      if (!seen.has(id)) problems.push(`${where} is missing. Run: ${SYNC_APP_HINT}`)
      continue
    }
    const { files, links } = readDir(path.join(dir, id))
    for (const link of links) problems.push(`${where}/${link} is a symlink, which a copy would not carry`)
    problems.push(...skillMdProblems(id, files.get('SKILL.md')))
    if (!entry.tree) {
      problems.push(`${where}: ${MANIFEST} records no tree for it. Run: ${SYNC_APP_HINT}`)
    } else if (treeHash(files) !== entry.tree) {
      problems.push(`${where} is not the export recorded in ${MANIFEST}. It is an export of a skill built into the Velox app and must not be edited here: change it in the app, then ${SYNC_APP_HINT}`)
    }
    if (!appDir) continue
    try {
      const diff = firstDifference(readFromApp(appDir, entry), files)
      if (diff) problems.push(`${where} is stale against the app checkout: ${diff}. Run: node scripts/baseline.mjs sync --app ${appDir}`)
    } catch (e) {
      problems.push(`${where}: cannot compare with the app checkout: ${e.message}`)
    }
  }
  return problems
}

function parseArgs(argv) {
  const [command, ...rest] = argv
  if (command !== 'sync' && command !== 'check') return null
  if (rest.length === 0 && command === 'check') return { command }
  if (rest.length === 2 && rest[0] === '--app' && rest[1]) return { command, app: path.resolve(rest[1]) }
  return null
}

export function main(argv, root = ROOT) {
  const args = parseArgs(argv)
  if (!args) {
    if (argv[0] === 'sync' && argv.length === 1) console.error('sync needs --app <a checkout of the Velox app>')
    console.error(USAGE)
    return 2
  }
  try {
    if (args.command === 'sync') {
      console.log(sync(root, args))
      return 0
    }
    const problems = check(root, args)
    for (const problem of problems) console.error(problem)
    if (!problems.length) console.log(`ok: skills/ matches ${MANIFEST}`)
    return problems.length ? 1 : 0
  } catch (e) {
    console.error(e.message)
    return 1
  }
}

// Real paths on both sides: node resolves the main module through a symlink, argv[1] stays as typed.
// A guard that wrongly says "not the entry point" makes the command do nothing and exit 0.
function isEntryPoint() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
}

if (isEntryPoint()) process.exitCode = main(process.argv.slice(2))
