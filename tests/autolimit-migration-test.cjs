/** Verify legacy state migration and the "unlimited" default without touching live DSH data. */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { Readable } = require('node:stream')
const { pathToFileURL } = require('node:url')

async function run(initialGroups, config, check) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-group-chat-limit-test-'))
  const previousHome = process.env.DSH_HOME
  try {
    process.env.DSH_HOME = home
    const dir = path.join(home, 'data', 'group-chat')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'state.json'), JSON.stringify({ version: 1, groups: initialGroups }))
    const plugin = await import(pathToFileURL(path.resolve(__dirname, '..', 'index.js')).href + '?test=' + Date.now() + Math.random())
    let route
    const ctx = {
      logger: { warn() {}, error() {}, info() {} },
      get() { return undefined },
      effect(fn) { return fn() },
      on() {},
      agents: { get() { return undefined } },
      sessions: { async flush() {} },
      modelController: { async catalog() { return { default: null, groups: [] } } },
      sessionController: { async list() { return { items: [] } }, async resolveAgent() { return { error: { message: 'unused' } } } },
      tools: { register() { return () => {} } },
      systemPrompt: { getSectionOrder() { return 600 }, section() { return () => {} } },
      webServer: { register(value) { route = value; return () => {} } },
    }
    plugin.apply(ctx, config)
    const request = Readable.from([])
    request.method = 'GET'
    request.url = '/api/group-chat/state'
    request.headers = { host: '127.0.0.1:60078' }
    let raw = ''
    const response = {
      headersSent: false, writableEnded: false, setHeader() {},
      end(chunk) { this.headersSent = true; this.writableEnded = true; raw = Buffer.from(chunk).toString('utf8') },
    }
    await route.handler(request, response)
    assert.equal(response.statusCode, 200)
    check(JSON.parse(raw))
  } finally {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    fs.rmSync(home, { recursive: true, force: true })
  }
}

async function main() {
  const legacy = [
    { id: 'g-old', name: 'legacy', autoRemaining: 4, members: [], messages: [] },
    { id: 'g-zero', name: 'exhausted', autoRemaining: 0, members: [], messages: [] },
    { id: 'g-high', name: 'old-large', autoRemaining: 99, members: [], messages: [] },
  ]
  await run(legacy, { defaultAutoReplies: 8 }, state => {
    const byId = Object.fromEntries(state.groups.map(group => [group.id, group]))
    assert.equal(byId['g-old'].autoLimit, 8)
    assert.equal(byId['g-old'].autoRemaining, 4, 'existing progress is preserved')
    assert.equal(byId['g-zero'].autoRemaining, 0, 'an exhausted legacy allowance is not silently replenished')
    assert.equal(byId['g-high'].autoRemaining, 8, 'legacy values above the new default are capped on migration')
    assert.equal(state.limits.defaultAutoReplies, 8)
  })
  await run(legacy, { maxAutoReplies: 12 }, state => {
    assert.equal(state.groups[0].autoLimit, 12, 'legacy config key remains a compatible default fallback')
  })
  await run(legacy, { defaultAutoReplies: 'unlimited' }, state => {
    assert.equal(state.groups[0].autoLimit, null)
    assert.equal(state.groups[0].autoRemaining, null)
    assert.equal(state.limits.defaultAutoReplies, null)
  })
  await run(legacy, { defaultAutoReplies: null }, state => {
    assert.equal(state.groups[0].autoLimit, null)
    assert.equal(state.groups[0].autoRemaining, null)
  })
  await run(legacy, { defaultAutoReplies: 4 }, state => {
    assert.equal(state.groups[0].autoLimit, 12, 'an invalid default below five falls back to twelve')
  })
  console.log('autolimit migration: all assertions passed')
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
