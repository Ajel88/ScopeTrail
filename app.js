const el = (id) => document.getElementById(id)
let repo,
  revision = 0,
  report = ''
function start(files, root, target) {
  repo = files
  el('root').textContent = root
  el('target').value = target
  el('other').value = files.has('server/main.ts') ? 'server/main.ts' : ''

  el('find').value = ''
  populate('')
  render()
}
function populate(query) {
  const files = repo
  const tree = el('tree')
  tree.replaceChildren()
  const paths = Array.from(files.keys()).filter((p) =>
      p.toLowerCase().includes(query.toLowerCase()),
    ),
    isRule = (p) => /(^|\/)AGENTS(\.override)?\.md$/.test(p)
  for (const [label, list] of [
    ['Files', paths.filter((p) => !isRule(p)).slice(0, 30)],
    ['Instructions', paths.filter(isRule).slice(0, 30)],
  ]) {
    if (!list.length) continue
    const heading = document.createElement('b')
    heading.textContent = label
    tree.append(heading)
    for (const path of list) {
      const btn = document.createElement('button')
      btn.textContent = path
      btn.onclick = () => {
        el('target').value = path
        render()
      }
      tree.append(btn)
    }
  }

  if (!paths.length) tree.textContent = 'No matching paths'
  const cursor = document.createElement('div')
  cursor.id = 'cursor'
  tree.append(cursor)
  locate()
}
function locate() {
  const cursor = el('cursor')
  if (!cursor) return
  const selected = el('tree').querySelector('button.active')
  cursor.hidden = !selected
  if (selected) {
    cursor.style.height = selected.offsetHeight + 'px'
    cursor.style.transform = 'translateY(' + selected.offsetTop + 'px)'
  }
}
window.addEventListener('resize', locate)
el('toggle').onclick = () => {
  const open = el('findPanel').classList.toggle('open')
  el('toggle').setAttribute('aria-expanded', open)
  el('find').disabled = !open
  if (open) el('find').focus()
  else {
    el('find').value = ''
    populate('')
    render()
    el('toggle').focus()
  }
}
el('find').oninput = () => {
  populate(el('find').value)
  render()
}
el('find').onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    el('toggle').click()
  }
}
async function render() {
  el('swap').disabled = !el('target').value || !el('other').value
  const token = ++revision
  const paths = [el('target').value, el('other').value]
  for (const [index, id] of ['suggestions', 'alternatives'].entries()) {
    const list = el(id)
    list.replaceChildren()
    for (const p of repo.keys()) {
      if (p.includes(paths[index]) || repo.has(paths[index])) list.append(new Option(p, p))
      if (list.children.length >= 60) break
    }
  }
  for (const btn of el('tree').querySelectorAll('button'))
    btn.classList.toggle('active', btn.textContent === paths[0])
  locate()
  el('copy').disabled = true
  const result = el('result')
  result.replaceChildren()
  el('duplicates').hidden = true
  const data = []
  for (const target of paths) {
    const docs = []
    for (const item of target ? trace(repo.keys(), target) : []) {
      const file = repo.get(item.path)
      let text = ''
      try {
        text = file.size > 262144 ? '[Too large to preview]' : await file.text()
      } catch {
        text = '[Unable to read this file]'
      }
      if (token !== revision) return
      docs.push({ ...item, text })
    }
    data.push(docs)
  }
  const shared = new Set(
    data[0].filter((a) => data[1].some((b) => a.path === b.path)).map((x) => x.path),
  )
  const comparing = !!paths[1]
  const overrides = new Set(
    data
      .flat()
      .filter((x) => x.shadow)
      .map((x) => x.path),
  )
  el('status').textContent =
    (comparing
      ? shared.size + ' shared · ' + (data.flat().length - 2 * shared.size) + ' unique'
      : data[0].length + ' matching') +
    ' · ' +
    overrides.size +
    ' overrides' +
    (paths.some((p) => p && !repo.has(p)) ? ' · hypothetical path' : '')
  result.className = comparing ? 'compare' : ''
  const notes = []
  report = ''
  data.slice(0, comparing ? 2 : 1).forEach((docs, i) => {
    const col = document.createElement('div'),
      label = i ? 'B' : 'A'
    col.dataset.name = 'Path ' + label
    report += label + ' · ' + paths[i] + '\n'
    if (!docs.length) col.textContent = 'No matching instructions.'
    for (const doc of docs) {
      const item = document.createElement('article')
      const head = document.createElement('b')
      head.textContent = doc.path
      item.append(head)
      if (shared.has(doc.path)) {
        item.className = 'shared'
        head.textContent += ' · shared'
      }
      if (doc.shadow) {
        const note = document.createElement('small')
        note.textContent = 'Replaces ' + doc.shadow
        item.append(note)
      }
      item.append(doc.text || '[Empty file]')
      col.append(item)
      report += head.textContent + '\n' + doc.text + '\n\n'
    }
    result.append(col)
    for (const hit of repeated(docs).slice(0, 20))
      notes.push(
        label + ' · Repeated in ' + hit.first + ' and ' + hit.path + '\n“' + hit.line + '”',
      )
  })
  el('duplicates').textContent = notes.join('\n\n')
  el('duplicates').hidden = !notes.length
  report += notes.join('\n')
  el('copy').disabled = false
}
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(report)
    el('copy').textContent = 'Copied'
  } catch {
    el('copy').textContent = 'Clipboard unavailable'
  }
  setTimeout(() => (el('copy').textContent = 'Copy comparison'), 1800)
}

el('swap').onclick = () => {
  const a = el('target'),
    b = el('other')
  const old = a.value
  a.value = b.value
  b.value = old
  return render()
}
el('other').oninput = render
el('target').oninput = render
el('choose').onclick = () => el('files').click()
el('files').onchange = (e) => {
  const files = Array.from(e.target.files)
  if (!files.length) return
  const dir = files[0].webkitRelativePath.split('/')[0]
  const map = new Map(files.map((f) => [f.webkitRelativePath.slice(dir.length + 1), f]))
  start(map, dir, map.keys().next().value)
  e.target.value = ''
}
el('demo').onclick = () =>
  start(
    new Map(
      Object.entries({
        'AGENTS.md': 'Run npm test before committing.\nKeep the public API stable.',
        'web/AGENTS.md': 'Use the old UI kit.',
        'web/AGENTS.override.md': 'Use native HTML controls.\nRun npm test before committing.',
        'web/cart/AGENTS.md': 'Test checkout with an empty cart.',
        'web/cart/view.ts': '',
        'server/main.ts': '',
        'server/AGENTS.md': 'Validate request bodies.\nRun the API integration tests.',
      }).map(([p, t]) => [p, new Blob([t])]),
    ),
    'Sample repository',
    'web/cart/view.ts',
  )
el('demo').click()
