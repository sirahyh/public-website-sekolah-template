const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const crypto = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { renderPublic } = require('./cms-render')

function storage() {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) }
}

function database() {
  const values = new Map()
  return { open() {
    const request = {}
    const db = {
      createObjectStore() {}, close() {},
      transaction() {
        const transaction = {}
        transaction.objectStore = () => Object.fromEntries(['get', 'put', 'delete'].map(method => [method, value => {
          const operation = {}
          queueMicrotask(() => {
            if (method === 'get') operation.result = values.get(value)
            if (method === 'put') values.set(value.id, value)
            if (method === 'delete') values.delete(value)
            operation.onsuccess?.()
            queueMicrotask(() => transaction.oncomplete?.())
          })
          return operation
        }]))
        return transaction
      },
    }
    queueMicrotask(() => { request.result = db; request.onupgradeneeded?.(); request.onsuccess?.() })
    return request
  } }
}

test('ruang demo terpisah dan halaman publik memakai konten ruang aktif', async () => {
  const browser = { localStorage: storage(), indexedDB: database(), crypto, location: { search: '?demo=1', hostname: 'localhost' } }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'demo-store.js'), 'utf8'), { window: browser, structuredClone, URLSearchParams })
  const demo = browser.SchoolDemo
  assert.equal(demo.enabled(), true)
  browser.location.search = ''
  browser.localStorage.removeItem('sekolah-demo-mode-v1')
  browser.document = { documentElement: { dataset: { schoolDemo: 'true' } } }
  assert.equal(demo.enabled(), true)
  const initial = require('./demo-content.json')
  const first = demo.createProfile('Pengunjung Satu', 'satu')
  const changed = structuredClone(initial)
  changed.home.heroTitle = 'Judul demo pertama'
  await demo.saveContent(changed)
  const second = demo.createProfile('Pengunjung Dua', 'dua')
  assert.equal((await demo.loadContent(initial)).home.heroTitle, initial.home.heroTitle)
  demo.selectProfile(first.id)
  assert.equal((await demo.loadContent(initial)).home.heroTitle, 'Judul demo pertama')
  const html = renderPublic(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), 'home', await demo.loadContent(initial))
  assert.match(html, /Judul demo pertama/)
  demo.selectProfile(second.id)
  assert.doesNotMatch(renderPublic(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), 'home', await demo.loadContent(initial)), /Judul demo pertama/)
  await demo.resetContent()
  assert.equal((await demo.loadContent(initial)).home.heroTitle, initial.home.heroTitle)
  demo.logout()
  assert.equal(demo.currentProfile(), null)
})

test('renderer publik menampilkan perubahan berita, profil, siswa, dan foto demo', () => {
  const data = structuredClone(require('./demo-content.json'))
  data.settings.schoolName = 'Sekolah Bintang Timur'
  data.settings.address = 'Jalan Contoh Nomor 7'
  data.home.heroImage = 'data:image/png;base64,YWJjZA=='
  data.people[0].name = 'Guru Contoh Baru'
  data.students.grades[0] = 999
  data.news[0].title = 'Berita Demo Baru'
  data.calendar.startMonth = '2027-01'
  data.calendar.endMonth = '2027-12'
  data.calendar.events = [['2027-02-06','2027-02-06','Agenda Demo Baru','event','published']]
  const page = (name, key) => renderPublic(fs.readFileSync(path.join(__dirname, name + '.html'), 'utf8'), key, data)
  assert.match(page('index', 'home'), /Sekolah Bintang Timur/)
  assert.match(page('index', 'home'), /data:image\/png;base64,YWJjZA==/)
  assert.match(page('profil', 'profil'), /Guru Contoh Baru/)
  assert.match(page('siswa', 'siswa'), /999/)
  assert.match(page('berita', 'berita'), /Berita Demo Baru/)
  assert.match(page('kontak', 'kontak'), /Jalan Contoh Nomor 7/)
  const info = page('informasi', 'informasi')
  assert.match(info, /data-month-card="2027-02"/)
  assert.match(info, /Agenda Demo Baru/)
  assert.doesNotMatch(info, /data-month-card="2026-07"/)
})

test('build Git menghasilkan situs demo tanpa file CMS lokal', () => {
  execFileSync(process.execPath, ['build-demo.js'], { cwd: __dirname })
  const output = path.join(__dirname, 'dist')
  const files = fs.readdirSync(output)
  for (const name of ['index.html','admin.html','login.html','register.html','demo-content.json','demo-store.js','demo-public.js','assets']) assert.ok(files.includes(name), name)
  for (const name of ['server.js','auth.js','cms-content.json','cms-users.json','cms-users.legacy.json','mobile','site.js','build.js']) assert.ok(!files.includes(name), name)
  for (const name of ['index.html','admin.html','login.html','register.html']) assert.match(fs.readFileSync(path.join(output,name),'utf8'), /data-school-demo="true"/)
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output,'demo-content.json'),'utf8')), require('./demo-content.json'))
})
