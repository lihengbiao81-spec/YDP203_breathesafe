// Run from the project root. Preserve classic script scope and initialization order.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'
const read = (name) => readFileSync(name, 'utf8')
const group = (dir, names, ext = 'js') =>
  names
    .split(' ')
    .map((name) => {
      const path = dir + '/' + name + '.' + ext
      return '/* ' + path + ' */\n' + read(path)
    })
    .join(ext === 'js' ? '\n;\n' : '\n')
function asset(dir, name, ext, content) {
  if (ext === 'js') new Script(content, { filename: name + '.js' })
  if (ext === 'css') content += '\n' + read('css/share.css')
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12)
  const file = name + '.' + hash + '.' + ext
  mkdirSync('public/' + dir, { recursive: true })
  writeFileSync('public/' + dir + file, content)
  return ext === 'js'
    ? '<script src="' + file + '"></script>'
    : '<link rel="stylesheet" href="' + file + '">'
}
function page(dir, values) {
  const html = read(dir + 'index.html').replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in values)) throw Error('Unknown template key ' + k)
    return values[k]
  })
  writeFileSync('public/' + dir + 'index.html', html)
}
const site = group(
  'js',
  'sounds checklist analytics forecast daily-checks questions quiz poll map navigation lungs room-launcher guide',
)
const admin = group(
  'js',
  'admin/state admin/report admin/session admin/posters community/shared community/share vendor/qrcode community/wall community/feedback community/exposure admin/moderation blog/reader blog/instagram blog/slides blog/editor admin/start',
)
page('', {
  siteCSS: asset(
    '',
    'site',
    'css',
    group('css', 'base layout lungs checklist guide emergency map room community comments blog', 'css'),
  ),
  printCSS: read('css/admin.css'),
  siteJS: asset('', 'site', 'js', site + '\n;(()=>{\n' + admin + '\n})();\n' + read('js/dialogs.js')),
})
page('room/', {
  roomCSS: asset('room/', 'room', 'css', group('room', 'room pack', 'css')),
  roomJS: asset(
    'room/',
    'room',
    'js',
    read('js/vendor/qrcode.js') + '\n;\n' + group('room', 'state sound scene pack-art packing triggers touch furniture radio'),
  ),
})
page('game/', {
  gameCSS: asset('game/', 'game', 'css', read('game/game.css')),
  gameJS: asset(
    'game/',
    'game',
    'js',
    group(
      'game',
      'renderer campus character obstacles interface route feedback runner audio environment closet-art wardrobe menu controls scores gameplay render-loop',
    ),
  ),
})
writeFileSync('public/game/runners.webp', Buffer.from(read('game/campus.b64'), 'base64'))
for (const file of ['courtyard-39d26525.mp3', 'nightline-7f262174.mp3'])
  writeFileSync('public/game/' + file, readFileSync('game/' + file))
mkdirSync('public/assets', { recursive: true })
for (const file of ['communication.webp', 'sejahtera.webp', 'instagram.jpg']) {
  writeFileSync('public/assets/' + file, Buffer.from(read('assets/' + file + '.b64'), 'base64'))
}
