// node check.mjs            -> so docs/ với file gốc, sai một byte là exit 1
// node check.mjs --extract  -> tách lại docs/data.js và docs/img từ file gốc
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const src = fs.readFileSync(new URL('OnThi_Logistics.html', import.meta.url), 'utf8')
const docs = new URL('docs/', import.meta.url)
const from = src.indexOf('const rows='), mid = src.indexOf(', imgs=[null', from), end = src.indexOf(', $=id=>', mid)
assert(from > 0 && mid > from && end > mid, 'Không tìm thấy dữ liệu trong file gốc')
const rowsText = src.slice(from, mid).trimEnd()
const imgs = vm.runInNewContext('(' + src.slice(mid + ', imgs='.length, end) + ')')
const bytes = n => Buffer.from(imgs[n].split(',')[1], 'base64')
const file = n => new URL(`img/${n}.webp`, docs)

if (process.argv.includes('--extract')) {
  fs.mkdirSync(new URL('img/', docs), { recursive: true })
  fs.writeFileSync(new URL('data.js', docs), rowsText + '\n')
  for (let n = 1; n < imgs.length; n++) fs.writeFileSync(file(n), bytes(n))
}

const read = code => JSON.parse(vm.runInNewContext(code + ';JSON.stringify(rows)'))
const want = read(rowsText), got = read(fs.readFileSync(new URL('data.js', docs), 'utf8'))
assert.equal(want.length, 152)
assert.deepEqual(got, want)
assert.equal(imgs.length, 38)
for (let n = 1; n < imgs.length; n++) assert(bytes(n).equals(fs.readFileSync(file(n))), `Ảnh ${n} khác file gốc`)
console.log(`OK: ${got.length} câu và ${imgs.length - 1} ảnh khớp 100% với file gốc`)
