const { trace, repeated } = require('./core'),
  assert = require('node:assert/strict')
const paths = [
  'AGENTS.md',
  'app/AGENTS.md',
  'app/AGENTS.override.md',
  'app/ui/AGENTS.md',
  'other/AGENTS.md',
]
const match = trace(paths, 'app/ui/index.js')
assert.deepEqual(
  match.map((x) => x.path),
  [paths[0], paths[2], paths[3]],
)
assert.equal(match[1].shadow, paths[1])
assert.equal(trace(paths, 'apple/view.ts').length, 1)
assert.deepEqual(trace([], 'index.js'), [])
assert.equal(
  repeated([
    { path: 'root', text: '- Test everything twice.' },
    { path: 'web', text: 'Test everything twice.' },
  ]).length,
  1,
)
