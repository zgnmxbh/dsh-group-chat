/**
 * Dependency-free in-process Host test. It exercises the real plugin module
 * against small service doubles and a real temporary state file; it does not
 * emulate the browser UI.
 */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { Readable } = require('node:stream')
const { pathToFileURL } = require('node:url')

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-group-chat-host-test-'))
process.env.DSH_HOME = home
const workspace = path.join(home, 'workspace')
fs.mkdirSync(workspace, { recursive: true })

async function main() {
  const plugin = await import(pathToFileURL(path.resolve(__dirname, '..', 'index.js')).href)
  const tools = new Map()
  const routes = []
  const sections = []
  const liveAgents = new Map()
  const summaries = new Map()
  const createdAgents = []
  const followups = []
  let nextSession = 0
  let nextMessage = 0
  const clock = () => Date.UTC(2026, 11, 23, 12, 0, 0)
  const catalogValue = {
    default: { provider: 'one', model: 'm1', reasoningEffort: 'high' },
    groups: [
      {
        id: 'one', name: 'Provider One', models: [
          { id: 'm1', name: 'Model One', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }], defaultEffort: 'low' } },
          { id: 'm2', name: 'Model Two' },
        ],
      },
      { id: 'two', name: 'Provider Two', models: [{ id: 'm9', name: 'Model Nine', reasoning: { efforts: [{ id: 'max', name: 'Max' }], defaultEffort: 'max' } }] },
    ],
  }

  function makeAgent(id, cwd) {
    const agent = {
      id,
      status: 'idle',
      session: { header: { cwd } },
      model: {
        selected: null,
        current() { return this.selected ?? undefined },
        select(selection) { this.selected = selection },
      },
      followup(message) {
        followups.push({ id, message })
        this.status = 'running'
      },
    }
    liveAgents.set(id, agent)
    return agent
  }

  function addSummary(id, title = '', cwd = workspace) {
    summaries.set(id, {
      sessionId: id, title, updatedAt: clock(), running: false, blank: false,
      agentAvailable: true, cwd, projections: { values: {} }, origin: undefined,
    })
  }

  const ctx = {
    logger: { warn() {}, info() {}, error(error) { console.error('[host]', error) } },
    get(name) {
      if (name === 'workspaceRegistry') return undefined
      if (name === 'workingDirectory') return { defaultDirectory: workspace }
      return undefined
    },
    effect(fn) { return fn() },
    on() {},
    agents: { get(id) { return liveAgents.get(id) } },
    sessions: { async flush() { return true } },
    modelController: { async catalog() { return structuredClone(catalogValue) } },
    sessionController: {
      async create(request) {
        const id = `session-new-${++nextSession}`
        assert.equal(request.cwd, workspace)
        makeAgent(id, request.cwd)
        addSummary(id, '', request.cwd)
        createdAgents.push(id)
        return { sessionId: id }
      },
      async resolveAgent(id) {
        const agent = liveAgents.get(id)
        return agent === undefined ? { error: { message: 'session not found' } } : { agent }
      },
      async rename(request) {
        assert.ok(summaries.has(request.sessionId))
        summaries.get(request.sessionId).title = request.title
        return { title: request.title, seq: 1 }
      },
      async list() {
        return {
          items: [...summaries.values()].map(summary => {
            const agent = liveAgents.get(summary.sessionId)
            const model = agent?.model.current() ?? null
            return {
              ...summary,
              running: agent?.status === 'running',
              projections: { values: { ...(summary.title ? { title: summary.title } : {}), ...(model ? { modelSelection: { next: model, lastUsed: null } } : {}) } },
            }
          }),
        }
      },
    },
    tools: { register(tool) { tools.set(tool.name, tool); return () => tools.delete(tool.name) } },
    systemPrompt: { getSectionOrder() { return 600 }, section(section) { sections.push(section); return () => {} } },
    webServer: { register(route) { routes.push(route); return () => {} } },
  }

  plugin.apply(ctx, { defaultAutoReplies: 5, messagesPerDelivery: 4, maxStoredMessages: 1000 })
  assert.deepEqual([...tools.keys()].sort(), ['group_add_conversation', 'group_create', 'group_list', 'group_read', 'group_send'])
  assert.equal(routes.length, 1)
  assert.equal(routes[0].path, '/api/group-chat')
  assert.equal(routes[0].auth, 'required')
  const route = routes[0]

  async function api(method, suffix, body, headers = {}) {
    const request = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
    request.method = method
    request.url = `/api/group-chat${suffix}`
    request.headers = { host: '127.0.0.1:60078', origin: 'http://127.0.0.1:60078', 'x-dsh-group-chat': '1', ...headers }
    let status = 0
    let raw = ''
    const response = {
      headersSent: false, writableEnded: false,
      setHeader() {},
      end(chunk) { this.headersSent = true; this.writableEnded = true; raw = Buffer.from(chunk || '').toString('utf8') },
    }
    await route.handler(request, response)
    status = response.statusCode
    return { status, body: raw ? JSON.parse(raw) : null }
  }
  const action = (type, payload = {}, headers) => api('POST', '/action', { type, ...payload }, headers)
  const state = async () => (await api('GET', '/state')).body
  const read = async (groupId, limit = 50) => JSON.parse(await tools.get('group_read').execute({ group_id: groupId, limit }, { agent: liveAgents.get('session-existing') }))

  // Cross-site and unmarked writes are refused by the Host route itself.
  assert.equal((await action('create_group', { name: 'bad' }, { 'x-dsh-group-chat': '0' })).status, 403)
  assert.equal((await action('create_group', { name: 'bad' }, { origin: 'https://evil.invalid' })).status, 403)
  assert.equal((await action('create_group', { name: '   ' })).status, 400)

  // User-side HTTP contract: create, invite existing, create new, configure model.
  let response = await action('create_group', { name: 'Alpha 群' })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  const groupId = response.body.group.id
  assert.equal((await state()).groups.length, 1)
  makeAgent('session-existing', workspace)
  addSummary('session-existing', 'Home')
  response = await action('add_existing', { group_id: groupId, session_id: 'session-existing', alias: 'alice' })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  response = await action('add_new', { group_id: groupId, alias: 'neo' })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  const neoId = response.body.member.sessionId
  assert.equal(summaries.get(neoId).title, 'neo')
  assert.equal((await action('add_new', { group_id: groupId, alias: 'NEO' })).status, 409)
  assert.equal((await action('add_new', { group_id: groupId, alias: 'bad name' })).status, 400)
  assert.equal((await action('add_new', { group_id: groupId, alias: 'user' })).status, 400)
  response = await action('set_model', {
    group_id: groupId, member_id: response.body.member.id,
    selection: { provider: 'two', model: 'm9', reasoningEffort: 'max' },
  })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.deepEqual(liveAgents.get(neoId).model.current(), { provider: 'two', model: 'm9', reasoningEffort: 'max' })
  assert.equal((await action('set_model', { group_id: groupId, member_id: response.body.memberId, selection: { provider: 'one', model: 'm1', reasoningEffort: 'max' } })).status, 400)
  response = await action('set_model', { group_id: groupId, member_id: response.body.memberId, selection: { provider: 'one', model: 'm1', reasoningEffort: 'high' } })
  assert.equal(response.status, 200)
  // Configuring one member must not rewrite another member's selection.
  assert.equal(liveAgents.get('session-existing').model.current(), undefined)

  let snap = await state()
  const neoView = snap.groups[0].members.find(member => member.alias === 'neo')
  assert.equal(neoView.model.model, 'm1')
  assert.equal(neoView.model.reasoningEffort, 'high')
  assert.equal(snap.groups[0].autoLimit, 5, 'default allowance should honor the minimum of five')
  assert.equal(snap.groups[0].autoRemaining, 5)
  assert.ok(snap.sessions.some(item => item.sessionId === neoId && item.title === 'neo'))

  // User messages: explicit @ only; each user post resets the budget.
  followups.length = 0
  assert.equal((await action('send_message', { group_id: groupId, text: 'hello everyone' })).status, 400)
  assert.equal((await action('send_message', { group_id: groupId, text: '@nobody hello' })).status, 400)
  response = await action('send_message', { group_id: groupId, text: '@neo，请回复 @user。' })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.deepEqual(response.body.woken, ['neo'])
  assert.equal(followups.length, 1)
  assert.equal(followups[0].id, neoId)
  assert.match(followups[0].message.content[0].text, /@neo，请回复 @user。/)
  assert.match(followups[0].message.content[0].text, /普通最终回答不会出现在群聊/)
  assert.equal((await state()).groups[0].autoRemaining, 5)
  // A prefix mention must not capture a longer unknown alias.
  assert.equal((await action('send_message', { group_id: groupId, text: '@neo2 hello' })).status, 400)
  // An email address is not a mention.
  assert.equal((await action('send_message', { group_id: groupId, text: 'mail a@neo.example' })).status, 400)
  assert.equal((await action('send_message', { group_id: groupId, text: '@user only' })).status, 400)

  // Agent tool: only the mentioned member is woken; self-mentions never wake.
  const send = tools.get('group_send')
  const neoAgent = liveAgents.get(neoId)
  followups.length = 0
  let result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice please check. @neo noted.' }, { agent: neoAgent }))
  assert.deepEqual(result.woken, ['alice'])
  assert.equal(followups.length, 1)
  assert.equal(followups[0].id, 'session-existing')
  assert.equal(result.autoRepliesRemaining, 4)
  assert.equal(result.autoRepliesLimit, 5)
  // @user-only is a valid final reply and wakes no model.
  followups.length = 0
  result = JSON.parse(await send.execute({ text: '@user done' }, { agent: neoAgent }))
  assert.deepEqual(result.woken, [])
  assert.equal(followups.length, 0)
  assert.equal(result.autoRepliesRemaining, 4)
  await assert.rejects(() => send.execute({ text: 'no recipients' }, { agent: neoAgent }), /必须 @/)

  // Four more allowed wakes spend the remaining four; the next one is suppressed.
  for (let index = 0; index < 4; index += 1) {
    result = JSON.parse(await send.execute({ group_id: groupId, text: `@alice follow up ${index}` }, { agent: neoAgent }))
    assert.deepEqual(result.woken, ['alice'])
    assert.equal(result.autoRepliesRemaining, 3 - index)
  }
  result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice one too many' }, { agent: neoAgent }))
  assert.deepEqual(result.woken, [])
  assert.deepEqual(result.suppressed, ['alice'])
  assert.equal(result.autoRepliesRemaining, 0)
  const afterLimit = JSON.parse(await tools.get('group_read').execute({ group_id: groupId, limit: 1 }, { agent: neoAgent }))
  assert.match(afterLimit.messages[0].text, /自动对话余量已达本轮上限/)
  // Another human post refills the budget and wakes both mentioned members.
  followups.length = 0
  response = await action('send_message', { group_id: groupId, text: '@alice @neo 新一轮开始。' })
  assert.equal(response.status, 200)
  assert.deepEqual(response.body.woken, ['alice', 'neo'])
  assert.equal(response.body.autoRepliesRemaining, 5)
  assert.equal(response.body.autoRepliesLimit, 5)

  // The per-group allowance is configurable from the panel: finite values
  // below five and non-integers are refused, larger finite values work, and
  // null means truly unlimited (not an alias for the old 200 ceiling).
  for (const bad of [4, 0, -1, 5.5, 'abc', '4', '0x5', [5], ['5'], { value: 5 }, true, false]) {
    const invalid = await action('set_auto_limit', { group_id: groupId, limit: bad })
    assert.equal(invalid.status, 400, `allowance ${String(bad)} must be rejected`)
  }
  assert.equal((await action('set_auto_limit', { group_id: groupId })).status, 400)
  followups.length = 0
  result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice spend one' }, { agent: neoAgent }))
  assert.equal(result.autoRepliesRemaining, 4)
  response = await action('set_auto_limit', { group_id: groupId, limit: 8 })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.equal(response.body.autoLimit, 8)
  assert.equal(response.body.autoRemaining, 8, 'saving a new allowance starts a fresh round')
  response = await action('set_auto_limit', { group_id: groupId, limit: null })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.equal(response.body.autoLimit, null)
  assert.equal(response.body.autoRemaining, null)
  followups.length = 0
  for (let index = 0; index < 24; index += 1) {
    result = JSON.parse(await send.execute({ group_id: groupId, text: `@alice unlimited ${index}` }, { agent: neoAgent }))
    assert.deepEqual(result.woken, ['alice'], 'unlimited must keep waking beyond the former 200 cap')
    assert.equal(result.autoRepliesRemaining, null)
    assert.equal(result.autoRepliesLimit, null)
  }
  assert.equal(followups.length, 24)
  const listedUnlimited = JSON.parse(await tools.get('group_list').execute({}, { agent: neoAgent }))
  assert.equal(listedUnlimited.groups.find(group => group.group_id === groupId).auto_replies_limit, null)
  assert.equal(listedUnlimited.groups.find(group => group.group_id === groupId).auto_replies_remaining, null)
  followups.length = 0
  response = await action('send_message', { group_id: groupId, text: '@alice 无限模式下用户消息仍可正常发送。' })
  assert.equal(response.status, 200)
  assert.equal(response.body.autoRepliesRemaining, null)
  assert.equal(response.body.autoRepliesLimit, null)
  assert.deepEqual(response.body.woken, ['alice'])
  response = await action('set_auto_limit', { group_id: groupId, limit: 5 })
  assert.equal(response.status, 200)
  assert.equal(response.body.autoRemaining, 5)
  result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice finite again' }, { agent: neoAgent }))
  assert.equal(result.autoRepliesRemaining, 4)

  // A failed delivery must not consume a finite allowance.
  followups.length = 0
  liveAgents.delete('session-existing')
  result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice unavailable wake' }, { agent: neoAgent }))
  assert.deepEqual(result.woken, [])
  assert.deepEqual(result.failed, ['alice'])
  assert.equal(result.autoRepliesRemaining, 4, 'failed wake is refunded in the same round')
  assert.equal(followups.length, 0)
  liveAgents.set('session-existing', makeAgent('session-existing', workspace))
  // Set allowance freshly, then let a target disappear before its wake settles.
  await action('set_auto_limit', { group_id: groupId, limit: 6 })
  result = JSON.parse(await send.execute({ group_id: groupId, text: '@alice successful wake' }, { agent: neoAgent }))
  assert.equal(result.autoRepliesRemaining, 5)

  // Tools let an agent create a new conversation and add it. Explicit model
  // selection is written as a Session-local model choice.
  followups.length = 0
  const addConversation = tools.get('group_add_conversation')
  result = JSON.parse(await addConversation.execute({
    group_id: groupId, alias: 'newbie', provider: 'two', model: 'm9', reasoning_effort: 'max',
  }, { agent: neoAgent }))
  assert.equal(result.added, true)
  const newbieId = result.member.sessionId
  assert.equal(summaries.get(newbieId).title, 'newbie')
  assert.deepEqual(liveAgents.get(newbieId).model.current(), { provider: 'two', model: 'm9', reasoningEffort: 'max' })
  assert.equal(result.member.createdBy, 'agent')

  // group_create adds the creator, and group_list/read report live membership.
  const created = JSON.parse(await tools.get('group_create').execute({ name: 'Agent-made', alias: 'maker' }, { agent: neoAgent }))
  assert.equal(created.yourAlias, 'maker')
  assert.equal(created.group.autoLimit, 5)
  assert.equal(created.group.autoRemaining, 5)
  const listed = JSON.parse(await tools.get('group_list').execute({}, { agent: neoAgent }))
  assert.equal(listed.groups.length, 2)
  const readBack = JSON.parse(await tools.get('group_read').execute({ group_id: groupId, limit: 5 }, { agent: neoAgent }))
  assert.ok(readBack.messages.length > 0)
  assert.ok(sections.some(section => section.text({ agent: neoAgent }).includes('group_send')))

  // The HTTP UI gets a sliding latest window plus a cursor-free older-history
  // endpoint. Fill past 300 messages with @user-only agent notes (no extra wakes).
  for (let index = 0; index < 300; index += 1) {
    await send.execute({ group_id: groupId, text: `@user bulk history note ${index}` }, { agent: neoAgent })
  }
  snap = await state()
  const longGroup = snap.groups.find(group => group.id === groupId)
  assert.equal(longGroup.messages.length, 300, 'live snapshot should be a bounded latest window')
  assert.ok(longGroup.messagesTotal > 300, 'snapshot should disclose the total stored count')
  const oldestShown = longGroup.messages[0].id
  let history = await api('GET', `/history?group_id=${encodeURIComponent(groupId)}&before=${encodeURIComponent(oldestShown)}&limit=200`)
  assert.equal(history.status, 200, JSON.stringify(history.body))
  assert.ok(history.body.messages.length > 0)
  const shownIds = new Set(longGroup.messages.map(message => message.id))
  assert.equal(history.body.messages.every(message => !shownIds.has(message.id)), true, 'older page must precede the latest window')
  assert.equal(history.body.messages.every((message, index) => index === 0 || message.at >= history.body.messages[index - 1].at), true, 'older page stays chronological')
  assert.equal((await api('GET', `/history?group_id=${encodeURIComponent(groupId)}&before=missing-id&limit=20`)).status, 400)
  assert.equal((await api('GET', '/history?group_id=missing&limit=20')).status, 404)
  assert.equal((await api('GET', `/history?group_id=${encodeURIComponent(groupId)}&limit=999`)).status, 400)

  // Storage survived in the temporary DSH home and contains only room data.
  const disk = JSON.parse(fs.readFileSync(path.join(home, 'data', 'group-chat', 'state.json'), 'utf8'))
  assert.equal(disk.version, 1)
  assert.equal(disk.groups.length, 2)
  assert.ok(disk.groups.find(group => group.id === groupId).messages.length >= 3)

  // Removal and room deletion preserve the member conversations themselves.
  snap = await state()
  const realNeo = snap.groups.find(group => group.id === groupId).members.find(member => member.alias === 'neo')
  response = await action('remove_member', { group_id: groupId, member_id: realNeo.id })
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.ok(liveAgents.has(neoId))
  assert.equal((await action('delete_group', { group_id: groupId })).status, 200)
  snap = await state()
  assert.equal(snap.groups.length, 1)
  assert.ok(snap.sessions.some(item => item.sessionId === neoId), 'deleting a room must not delete the conversation')

  console.log('host integration: all assertions passed')
}

main().finally(() => {
  fs.rmSync(home, { recursive: true, force: true })
}).catch(error => {
  console.error(error)
  process.exitCode = 1
})
