const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')
let failed = false
for (const file of ['index.js', 'client.js']) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })
  console.log(file, result.status === 0 ? 'syntax OK' : 'SYNTAX FAILED')
  if (result.stderr) console.log(result.stderr)
  if (result.status !== 0) failed = true
}
for (const file of ['package.json', 'locale/zh.json', 'locale/en.json']) {
  JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
  console.log(file, 'JSON OK')
}
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
const extract = name => {
  const re = new RegExp('const ' + name + ' = (\\{[\\s\\S]*?\\n    \\})')
  return Function('return ' + source.match(re)[1])()
}
const zh = extract('zh')
const en = extract('en')
console.log('dictionary keys zh/en:', Object.keys(zh).length, Object.keys(en).length)
const missingEn = Object.keys(zh).filter(key => !(key in en))
const missingZh = Object.keys(en).filter(key => !(key in zh))
if (missingEn.length || missingZh.length) {
  console.log('missing from en:', missingEn)
  console.log('missing from zh:', missingZh)
  failed = true
}
const used = [...source.matchAll(/\bt\('([^']+)'/g)].map(match => match[1])
const missingUsed = [...new Set(used.filter(key => !(key in zh) || !(key in en)))]
if (missingUsed.length) {
  console.log('keys used but missing:', missingUsed)
  failed = true
}
console.log(failed ? 'VALIDATION FAILED' : 'validation OK')
process.exitCode = failed ? 1 : 0
