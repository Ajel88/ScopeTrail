function trace(paths, target) {
  const dirs = target.split('/').slice(0, -1)
  const names = new Set(paths)
  const chain = []
  let prefix = ''
  for (let depth = 0; depth <= dirs.length; depth++) {
    const basic = prefix + 'AGENTS.md',
      override = prefix + 'AGENTS.override.md'
    if (names.has(override)) chain.push({ path: override, shadow: names.has(basic) ? basic : null })
    else if (names.has(basic)) chain.push({ path: basic, shadow: null })
    prefix += dirs[depth] + '/'
  }
  return chain
}
function repeated(docs) {
  const seen = new Map(),
    matches = []
  for (const { path, text } of docs) {
    for (const raw of text.split(/\r?\n/)) {
      const line = raw
        .trim()
        .replace(/^[-*]\s+/, '')
        .replace(/\s+/g, ' ')
      if (line.length < 14 || line.startsWith('#')) continue
      if (seen.has(line) && seen.get(line) !== path)
        matches.push({ line, first: seen.get(line), path })
      else seen.set(line, path)
    }
  }
  return matches
}
if (typeof module !== 'undefined') module.exports = { trace, repeated }
