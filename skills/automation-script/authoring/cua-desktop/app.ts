/**
 * Velox desktop helper: the replay half of the chat's `desktop_locators` tool. The script that the chat's
 * `automation-script` skill writes for a native desktop app imports THIS file (`tests/desktop/support/app.ts`
 * in the project folder) and runs under Playwright Test with no browser. It wraps `@trycua/cua-driver`.
 *
 * Rules the file keeps, because `desktop_locators` keeps them too (the script must never match more
 * loosely than exploration did):
 *   - No coordinate anywhere. An element is found by what the app exposes: role, subrole, exact title or
 *     description, the label of its field, or an exact name within a uniquely named ancestor.
 *   - Names match EXACTLY and case-sensitively. A near name is refused and named as a candidate.
 *   - Exactly one element must match, or the call throws. Nothing is ever clicked "first".
 *   - An element's value is never its name, and a field whose label equals its value is not named by it.
 *   - An element's names are exactly the ones `desktop_locators` reads (flue …/desktop/locator.ts): its
 *     title and description (a field's dropped when they are what it holds), its label (dropped when it
 *     is what the element holds), and for a field the static text standing IMMEDIATELY before it under
 *     the same parent. Mirror any change there here: a looser name at replay makes a unique locator
 *     ambiguous.
 *   - Every call reads the window afresh: no token or snapshot is kept between calls.
 *   - A placeholder is never a value: a field holding only its placeholder reads as ''.
 *   - A secure field reads as '«protected»', and no error message holds a typed value.
 *
 * The locator lines the chat's tools hand over are exactly the calls of this file:
 *   app.field('Amount')                                          app.button('Save entry')
 *   app.button({ subrole: 'AXCloseButton' })                     app.element('AXRow', { name: 'Entries', within: 'Ledger' })
 * and the actions are `.fill(text)`, `.click()`, `.select(option)`, `.press(key)`, `.read()`, `.waitFor(...)`.
 *
 * @large-module: one self-contained file the agent copies verbatim into a repo, so it cannot be split.
 */

/** What the driver answers for one tool call (the SDK's `callTool` result, the fields this file reads). */
export interface ToolReply {
  isError: boolean
  errorCode?: string
  text: string
  structuredJson?: string
  rawJson?: string
}

/** The one driver surface the helper uses. The SDK's driver has it; a test injects a fake. */
export interface DesktopDriver {
  callTool(name: string, argsJson: string): Promise<ToolReply>
  shutdown(): Promise<void>
}

const SESSION = `velox-spec-${process.pid}`
const SECRET = '«protected»'
const TEXT_ROLES = new Set(['AXTextField', 'AXTextArea', 'AXSecureTextField', 'AXSearchField', 'AXComboBox'])
const ROW_ROLES = new Set(['AXRow', 'AXOutlineRow'])

let driverPromise: Promise<DesktopDriver> | undefined

/** Inject a driver (a test's fake). Call with nothing to go back to the SDK's. */
export function setDriverForTests(driver?: DesktopDriver): void {
  driverPromise = driver ? Promise.resolve(driver) : undefined
}

/** Shut the driver down: put it in the spec's `afterAll`, so the process can exit. */
export async function closeDriver(): Promise<void> {
  const pending = driverPromise
  driverPromise = undefined
  if (pending) await (await pending).shutdown()
}

/**
 * The default driver. Run from Velox, `CUA_DRIVER_BINARY` names the Cua Driver it ships: a private
 * worker of that binary acts like a user — the agent cursor moves to each element it clicks. Anywhere
 * else (CI) the SDK runs in this process: it acts in the background and draws no cursor.
 */
async function driver(): Promise<DesktopDriver> {
  driverPromise ??= import('@trycua/cua-driver').then((sdk) => {
    const binary = process.env.CUA_DRIVER_BINARY?.trim()
    if (!binary) {
      return sdk.CuaDriver.create({ embedded: true, claudeCodeCompatibility: false }) as unknown as DesktopDriver
    }
    const M = sdk.SessionPermissionMode
    return sdk.CuaDriver.createPrivateWorker({
      binaryPath: binary,
      hostBundleId: process.env.CUA_DRIVER_HOST_BUNDLE_ID?.trim() || 'com.github.Electron',
      startupTimeoutMs: 20_000n,
      shutdownTimeoutMs: 5000n,
      configuredDriver: {
        claudeCodeCompatibility: false,
        authorization: {
          allowedModes: [M.Standard],
          compatibilityMode: M.Standard,
          unrestrictedAcknowledged: false,
          maxSessionTtlSeconds: 3600n,
          maxIdleTtlSeconds: 900n,
        },
      },
      environment: [],
      inheritStderr: false,
    }) as unknown as Promise<DesktopDriver>
  })
  return driverPromise
}

/** A lookup that did not end in exactly one element. `kind` says how. */
export class DesktopLocatorError extends Error {
  constructor(
    message: string,
    readonly kind: 'none' | 'inexact' | 'ambiguous',
  ) {
    super(message)
    this.name = 'DesktopLocatorError'
  }
}

type Body = Record<string, unknown>

async function call(name: string, args: Body): Promise<Body> {
  const reply = await (await driver()).callTool(name, JSON.stringify({ session: SESSION, ...args }))
  if (reply.isError) {
    throw new Error(`${name} was refused${reply.errorCode ? ` (${reply.errorCode})` : ''}: ${reply.text.slice(0, 300)}`)
  }
  try {
    return JSON.parse(reply.structuredJson ?? reply.rawJson ?? reply.text) as Body
  } catch {
    return { text: reply.text }
  }
}

/** One element of the window's accessibility tree, as the driver reports it. */
interface El {
  index: number
  token: string
  role: string
  subrole?: string
  title?: string
  description?: string
  label?: string
  placeholder?: string
  value?: string
  parentIndex?: number
  actions: string[]
}

/** The window's elements in the driver's order, display-only text (no token) last — as exploration reads it. */
interface Tree {
  els: El[]
}

const str = (v: unknown): string | undefined =>
  typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : undefined
const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined)

function parseTree(body: Body): Tree {
  const rows = (Array.isArray(body.elements) ? body.elements : []) as Body[]
  const els = rows.map((r, i): El => ({
    index: num(r.element_index) ?? i,
    token: str(r.element_token) ?? '',
    role: str(r.role) ?? '',
    subrole: str(r.subrole),
    title: str(r.title),
    description: str(r.description),
    label: str(r.label),
    placeholder: str(r.placeholder),
    value: str(r.value),
    parentIndex: num(r.parent_index),
    actions: Array.isArray(r.actions) ? (r.actions as unknown[]).filter((a): a is string => typeof a === 'string') : [],
  }))
  const observed = (Array.isArray(body.observations) ? body.observations : []) as Body[]
  // Display-only text can be READ like any element (its label names it), but it has no handle to act on.
  const readOnly = observed.map((o, i): El => ({
    index: 100_000 + i,
    token: '',
    role: str(o.role) ?? 'AXStaticText',
    label: str(o.label),
    value: str(o.value),
    parentIndex: num(o.parent_index),
    actions: [],
  }))
  return { els: [...els, ...readOnly] }
}

/** A placeholder is never a value: what a field holds, with its placeholder read as empty. */
export function effectiveValue(el: { value?: string; placeholder?: string }): string {
  return el.value === undefined || el.value === el.placeholder ? '' : el.value
}

const isSecret = (el: El): boolean => el.role === 'AXSecureTextField' || el.subrole === 'AXSecureTextField'

const nonBlank = (s?: string): string | undefined => (s?.trim() ? s : undefined)
const isField = (el: El): boolean => TEXT_ROLES.has(el.role)

/** The driver's computed name, unless it is only what the element holds. */
function ownLabel(el: El): string | undefined {
  const label = nonBlank(el.label)
  if (label === undefined) return undefined
  if (el.role === 'AXStaticText') return label
  const held = effectiveValue(el)
  return held !== '' && label.trim() === held.trim() ? undefined : label
}

/** Title or description, dropped on a field when it is just what the field holds. */
function ownTitle(el: El, which: 'title' | 'description'): string | undefined {
  const t = nonBlank(el[which])
  if (t === undefined) return undefined
  if (isField(el)) {
    const held = effectiveValue(el)
    if (held !== '' && t.trim() === held.trim()) return undefined
  }
  return t
}

const staticText = (el: El): string | undefined =>
  nonBlank(el.value) ?? nonBlank(el.title) ?? nonBlank(el.label) ?? nonBlank(el.description)

/** A field's label on screen: the sibling IMMEDIATELY before it under the same parent, when that is static text. */
function precedingText(tree: Tree, el: El): string | undefined {
  if (!isField(el)) return undefined
  const at = tree.els.indexOf(el)
  for (let i = at - 1; i >= 0; i--) {
    const sib = tree.els[i] as El
    if (sib.parentIndex !== el.parentIndex) continue
    return sib.role === 'AXStaticText' ? staticText(sib) : undefined
  }
  return undefined
}

/** The names an element answers to — the same ones `desktop_locators` reads. Its value is never one. */
function namesOf(el: El, tree: Tree): string[] {
  const names = [ownTitle(el, 'title'), ownTitle(el, 'description'), ownLabel(el), precedingText(tree, el)]
  return [...new Set(names.filter((n): n is string => n !== undefined))]
}

/** What a locator asks for. `field` is a text input found by its label; `element` is a role. */
interface Spec {
  kind: 'field' | 'element'
  role?: string
  subrole?: string
  name?: string
  within?: string
}

const q = (s: string): string => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

function codeOf(spec: Spec, args: unknown): string {
  const o = (p: Body): string =>
    `{ ${Object.entries(p)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}: ${q(String(v))}`)
      .join(', ')} }`
  if (spec.kind === 'field') return `app.field(${q(String(args))})`
  if (spec.role === 'AXButton' && !spec.within && !(spec.name && spec.subrole)) {
    return spec.name ? `app.button(${q(spec.name)})` : `app.button(${o({ subrole: spec.subrole })})`
  }
  if (spec.role === 'AXButton') return `app.button(${o({ name: spec.name, subrole: spec.subrole, within: spec.within })})`
  return `app.element(${q(spec.role ?? '')}, ${o({ name: spec.name, subrole: spec.subrole, within: spec.within })})`
}

function descendantsOf(tree: Tree, root: El): Set<number> {
  const inside = new Set<number>([root.index])
  for (const e of tree.els) if (e.parentIndex !== undefined && inside.has(e.parentIndex)) inside.add(e.index)
  inside.delete(root.index)
  return inside
}

/** The element's handle, or an error when it is display-only text, which can be read and not acted on. */
function handle(el: El, code: string): string {
  if (!el.token) throw new Error(`${code} is display-only text: it can be read and waited on, not acted on.`)
  return el.token
}

/** The one element a spec names in this tree, or an error that says why not. */
function resolve(tree: Tree, spec: Spec, code: string): El {
  let pool = tree.els
  if (spec.within !== undefined) {
    const scopes = tree.els.filter((e) => namesOf(e, tree).includes(spec.within as string))
    if (scopes.length !== 1) {
      throw new DesktopLocatorError(
        scopes.length === 0
          ? `${code}: nothing in the window is named ${q(spec.within)}, so it cannot scope the lookup.`
          : `${code}: ${scopes.length} elements are named ${q(spec.within)}, so none can scope the lookup.`,
        scopes.length === 0 ? 'none' : 'ambiguous',
      )
    }
    const inside = descendantsOf(tree, scopes[0] as El)
    pool = pool.filter((e) => inside.has(e.index))
  }
  const ofKind = pool.filter((e) => (spec.kind === 'field' ? TEXT_ROLES.has(e.role) : e.role === spec.role))
  const bySubrole = spec.subrole ? ofKind.filter((e) => e.subrole === spec.subrole) : ofKind
  if (spec.name === undefined) return only(bySubrole, spec, code, tree)
  const wanted = spec.name
  const nameFor = (e: El): string[] => namesOf(e, tree)
  const exact = bySubrole.filter((e) => nameFor(e).includes(wanted))
  if (exact.length > 0) return only(exact, spec, code, tree)
  const lower = wanted.toLowerCase()
  const near = [...new Set(bySubrole.flatMap(nameFor).filter((n) => n && n.toLowerCase().includes(lower)))]
  if (near.length > 0) {
    throw new DesktopLocatorError(
      `${code}: ${q(wanted)} is not an exact name in this window. Candidates: ${near.slice(0, 5).map(q).join(', ')}. Names are matched exactly, with their case.`,
      'inexact',
    )
  }
  const seenNames = [...new Set(bySubrole.flatMap(nameFor).filter(Boolean))].slice(0, 8)
  throw new DesktopLocatorError(
    `${code}: no ${spec.role ?? 'field'} named ${q(wanted)} in the window.${seenNames.length ? ` Named ones: ${seenNames.map(q).join(', ')}.` : ''} Snapshot the window again.`,
    'none',
  )
}

function only(found: El[], spec: Spec, code: string, tree: Tree): El {
  if (found.length === 1) return found[0] as El
  if (found.length === 0) {
    throw new DesktopLocatorError(`${code}: nothing in the window matches. Snapshot the window again.`, 'none')
  }
  const apart = found.map((e) => e.subrole ?? namesOf(e, tree)[0] ?? `row ${e.index}`).join(', ')
  throw new DesktopLocatorError(
    `${found.length} elements match ${code}${spec.subrole || spec.name ? '' : ' (no name or subrole given)'}: ${apart}. Name one exactly.`,
    'ambiguous',
  )
}

const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms))

/** What `waitFor` waits for. Default: the element is there. */
export interface WaitOptions {
  /** Wait until the element reads exactly this (a placeholder never counts). */
  value?: string
  /** Wait until the element is gone. */
  gone?: boolean
  /** Default 10000, never more than 60000. */
  timeoutMs?: number
}

/** One element of a bound window, found afresh on every call. */
export class AppLocator {
  constructor(
    private readonly win: AppWindow,
    private readonly spec: Spec,
    readonly code: string,
  ) {}

  private async find(): Promise<El> {
    return resolve(await this.win.tree(), this.spec, this.code)
  }

  /** Put `text` in the field, replacing what it held, and confirm it landed. */
  async fill(text: string): Promise<void> {
    const el = await this.find()
    let written = false
    try {
      await call('set_value', { element_token: handle(el, this.code), value: text })
      written = true
    } catch {
      // a field that takes no value write: type it below
    }
    const after = await this.find()
    // A secure field cannot be read back, so only a write the driver accepted counts as landed;
    // one it refused is typed below like any other field — never skipped.
    if (isSecret(after) ? written : effectiveValue(after) === text) return
    const key = process.platform === 'darwin' ? 'cmd' : 'ctrl'
    await call('press_key', { element_token: handle(after, this.code), key: 'a', modifiers: [key] })
    await call('type_text', { element_token: handle(after, this.code), text })
    const typed = await this.find()
    if (isSecret(typed) || effectiveValue(typed) === text) return
    throw new Error(`${this.code}.fill was not confirmed: the field holds ${q(effectiveValue(typed))}, not what was typed.`)
  }

  /** Press the element. A text field has no press action: `fill` it instead. */
  async click(): Promise<void> {
    const el = await this.find()
    try {
      await call('click', { element_token: handle(el, this.code) })
    } catch (error) {
      if (TEXT_ROLES.has(el.role)) throw new Error(`${this.code} is a text field with no press action; use .fill(text). ${String(error)}`)
      throw error
    }
  }

  /** Choose `option` in a pop-up, and confirm the pop-up now reads it. */
  async select(option: string): Promise<void> {
    const el = await this.find()
    await call('set_value', { element_token: handle(el, this.code), value: option })
    const after = await this.find()
    if (effectiveValue(after) !== option) {
      throw new Error(`${this.code}.select was not confirmed: it reads ${q(effectiveValue(after))}, not ${q(option)}.`)
    }
  }

  /** Send one key to the element (`Return`, `Tab`, or `a` with `['cmd']`). */
  async press(key: string, modifiers?: string[]): Promise<void> {
    const el = await this.find()
    await call('press_key', { element_token: handle(el, this.code), key, ...(modifiers ? { modifiers } : {}) })
  }

  /** What the element holds now: '' for a placeholder, '«protected»' for a secure field. */
  async read(): Promise<string> {
    const el = await this.find()
    return isSecret(el) ? SECRET : effectiveValue(el)
  }

  /** How many elements this lookup finds right now (0, 1 or more). Never throws for the count. */
  async count(): Promise<number> {
    try {
      await this.find()
      return 1
    } catch (error) {
      if (error instanceof DesktopLocatorError && error.kind === 'ambiguous') return 2
      if (error instanceof DesktopLocatorError) return 0
      throw error
    }
  }

  /** Wait on the element itself, never on a fixed pause. Returns the milliseconds it took. */
  async waitFor(options: WaitOptions = {}): Promise<number> {
    const limit = Math.min(options.timeoutMs ?? 10_000, 60_000)
    const started = Date.now()
    let last = 'nothing read'
    for (;;) {
      try {
        const el = await this.find()
        if (!options.gone && (options.value === undefined || effectiveValue(el) === options.value)) return Date.now() - started
        last = options.gone ? 'it is still there' : `it reads ${q(isSecret(el) ? SECRET : effectiveValue(el))}`
      } catch (error) {
        if (!(error instanceof DesktopLocatorError) || error.kind === 'ambiguous') throw error
        if (options.gone) return Date.now() - started
        last = error.message
      }
      if (Date.now() - started >= limit) {
        throw new Error(`${this.code}.waitFor timed out after ${limit} ms: ${last}`)
      }
      await sleep(this.win.pollMs)
    }
  }
}

/** The arguments of `button` and `element`: a subrole, an exact name, a uniquely named ancestor. */
export interface ElementQuery {
  name?: string
  subrole?: string
  within?: string
}

/** One bound window of one app. Everything the spec does goes through it. */
/**
 * Whether a process still runs, and asking it to quit. A test swaps these for a fake; a spec never
 * needs to. The helper only ever ends a process its own openWindow started.
 */
export const processControl = {
  alive(pid: number): boolean {
    try {
      process.kill(pid, 0)
      return true
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === 'EPERM'
    }
  },
  terminate(pid: number): void {
    try {
      process.kill(pid, 'SIGTERM')
    } catch {
      // already gone
    }
  },
}

export class AppWindow {
  constructor(
    readonly pid: number,
    readonly windowId: number,
    readonly title: string,
    readonly pollMs = 150,
    /** True when openWindow started this process: close() then ends it, so the next run starts clean. */
    readonly ownsProcess = false,
  ) {}

  /** The window's tree, read now. */
  async tree(): Promise<Tree> {
    const body = await call('get_window_state', {
      pid: this.pid,
      window_id: this.windowId,
      include_screenshot: false,
      tree_format: 'elements',
      max_elements: 2000,
    })
    return parseTree(body)
  }

  /** A text field, found by the label of its field (or its exact title). */
  field(label: string): AppLocator {
    const spec: Spec = { kind: 'field', name: label }
    return new AppLocator(this, spec, codeOf(spec, label))
  }

  /** A button, by its exact name or its subrole (`{ subrole: 'AXCloseButton' }`). */
  button(query: string | ElementQuery): AppLocator {
    return this.element('AXButton', typeof query === 'string' ? { name: query } : query)
  }

  /** Any element by role, with an exact name and optionally a subrole or a uniquely named ancestor. */
  element(role: string, query: ElementQuery = {}): AppLocator {
    const spec: Spec = { kind: 'element', role, ...query }
    return new AppLocator(this, spec, codeOf(spec, undefined))
  }

  /** Read an element: see `AppLocator.read`. */
  read(locator: AppLocator): Promise<string> {
    return locator.read()
  }

  /** Wait on an element: see `AppLocator.waitFor`. */
  waitFor(locator: AppLocator, options?: WaitOptions): Promise<number> {
    return locator.waitFor(options)
  }

  /** A menu item by its path, e.g. `['File', 'Export…']`. */
  async menu(path: string[]): Promise<void> {
    await call('invoke_menu', { pid: this.pid, window_id: this.windowId, path })
  }

  /** The window's rows as their cell texts. `cell` keeps only rows holding a cell that reads exactly that. */
  async rows(cell?: string): Promise<string[][]> {
    const tree = await this.tree()
    const rows = tree.els.filter((e) => ROW_ROLES.has(e.role)).map((row) => {
      const inside = descendantsOf(tree, row)
      const own = tree.els.filter((e) => inside.has(e.index)).map((e) => e.value ?? e.title ?? e.label)
      return own.filter((t): t is string => !!t)
    })
    return cell === undefined ? rows : rows.filter((r) => r.includes(cell))
  }

  /** Close this window (the spec's own cleanup). A window already gone is not an error. */
  /**
   * Close the window. A process openWindow started is then ended too — an app that keeps running
   * with no window (most macOS apps, a single-instance app holding its profile) would otherwise
   * take the next run's launch and leave it no new window. It is asked to quit first, then forced.
   */
  async close(): Promise<void> {
    try {
      await this.button({ subrole: 'AXCloseButton' }).click()
    } catch {
      // already closed
    }
    if (!this.ownsProcess) return
    const gone = async (ms: number): Promise<boolean> => {
      for (let t = 0; t < ms; t += this.pollMs) {
        if (!processControl.alive(this.pid)) return true
        await sleep(this.pollMs)
      }
      return !processControl.alive(this.pid)
    }
    if (await gone(2000)) return
    processControl.terminate(this.pid)
    if (await gone(5000)) return
    await call('kill_app', { pid: this.pid }).catch(() => undefined)
  }
}

export interface OpenOptions {
  /** Open a new instance and bind ITS window (default). `false` binds a window already open. */
  fresh?: boolean
  /** The window's name as the accessibility tree reads it. Needed when an open app holds several windows. */
  window?: string
  /** How long to wait for the window to appear. Default 15000. */
  timeoutMs?: number
  /** How often to look while waiting. Default 150. */
  pollMs?: number
  /** Arguments for the new instance, as `launch_app` opened it (for example a throwaway profile). */
  args?: string[]
}

const looksLikeBundleId = (id: string): boolean => /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(id) && !/\.(exe|app)$/i.test(id)

/** The window's name: the label of its AXWindow row, which is there even without Screen Recording. */
async function windowName(pid: number, windowId: number): Promise<string> {
  const body = await call('get_window_state', {
    pid,
    window_id: windowId,
    include_screenshot: false,
    tree_format: 'elements',
    max_elements: 1,
  })
  const root = (Array.isArray(body.elements) ? body.elements : [])[0] as Body | undefined
  return str(root?.label) ?? str(root?.title) ?? ''
}

/**
 * Open `appId` (a bundle id, an executable or an app name) and bind ONE window of it. A spec starts
 * from a fresh window: it never touches a window the member has open, a document included.
 */
export async function openWindow(appId: string, options: OpenOptions = {}): Promise<AppWindow> {
  const fresh = options.fresh ?? true
  const pollMs = options.pollMs ?? 150
  const launched = await call('launch_app', {
    ...(looksLikeBundleId(appId) ? { bundle_id: appId } : { name: appId }),
    ...(fresh ? { creates_new_application_instance: true } : {}),
    ...(options.args?.length ? { additional_arguments: options.args } : {}),
  })
  const pid = num(launched.pid)
  if (pid === undefined) throw new Error(`${appId} was launched but the driver reported no process.`)
  const limit = options.timeoutMs ?? 15_000
  const started = Date.now()
  for (;;) {
    const listed = (await call('list_windows', { pid })).windows
    const windows = ((Array.isArray(listed) ? listed : []) as Body[]).filter((w) => num(w.window_id) !== undefined)
    const named = await Promise.all(
      windows.map(async (w) => ({ w, name: await windowName(pid, w.window_id as number) })),
    )
    const onScreen = named.filter(({ w }) => w.is_on_screen !== false)
    const pick = options.window !== undefined
      ? named.filter(({ name }) => name === options.window)
      : fresh
        ? onScreen.slice(0, 1)
        : onScreen
    if (pick.length > 1) {
      throw new Error(
        `${appId} has ${pick.length} windows open (${pick.map(({ name }) => q(name)).join(', ')}): name one with { window }.`,
      )
    }
    if (pick.length === 1) {
      const { w, name } = pick[0] as { w: Body; name: string }
      return new AppWindow(pid, w.window_id as number, name, pollMs, fresh)
    }
    if (fresh && !processControl.alive(pid)) {
      throw new Error(
        `${appId} closed the new instance at once: an instance already running took the launch (one instance per profile). Quit it, then run again.`,
      )
    }
    if (Date.now() - started >= limit) {
      throw new Error(
        options.window !== undefined && named.length > 0
          ? `${appId} has no window named ${q(options.window)}. Its windows: ${named.map(({ name }) => q(name)).join(', ')}.`
          : `${appId} showed no window within ${limit} ms.`,
      )
    }
    await sleep(pollMs)
  }
}
