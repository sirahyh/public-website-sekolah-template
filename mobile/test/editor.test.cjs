const { test } = require('node:test')
const assert = require('node:assert/strict')
const demo = require('../src/demo.json')
const { moduleOf } = require('../.model-test-build/content.js')
const { valuesForSingle, saveSingle, saveGrades, valuesForRow, saveRow, deleteRow, toggleStatus, moveRow, validateContent } = require('../.model-test-build/editor.js')

const list = key => moduleOf(key).list
const single = (key, index = 0) => moduleOf(key).singles[index]

test('data demo lolos validasi yang sama dengan server', () => {
  assert.doesNotThrow(() => validateContent(JSON.parse(JSON.stringify(demo))))
})

test('identitas disimpan sebagai salinan', () => {
  const values = valuesForSingle(demo, single('settings'))
  values.schoolName = 'Sekolah Uji'
  const next = saveSingle(demo, single('settings'), values)
  assert.equal(next.settings.schoolName, 'Sekolah Uji')
  assert.equal(demo.settings.schoolName, 'Sekolah Cakrawala Nusantara')
  values.email = 'bukan-email'
  assert.throws(() => saveSingle(demo, single('settings'), values), /email/)
})

test('angka siswa disimpan sebagai bilangan bulat', () => {
  const values = valuesForSingle(demo, single('students'))
  values.girls = '700'
  assert.equal(saveSingle(demo, single('students'), values).students.girls, 700)
  values.girls = '7.5'
  assert.throws(() => saveSingle(demo, single('students'), values))
  const grades = saveGrades(demo, Array(12).fill('50'))
  assert.deepEqual(grades.students.grades, Array(12).fill(50))
  assert.throws(() => saveGrades(demo, Array(11).fill('50')))
})

test('berita baru tampil paling atas dengan ID otomatis yang unik', () => {
  const values = valuesForRow(demo, list('news'), null)
  values.title = demo.news[0].title
  values.category = 'Kegiatan'
  values.description = 'Ringkasan'
  const next = saveRow(demo, list('news'), null, values)
  assert.equal(next.news.length, demo.news.length + 1)
  assert.equal(next.news[0].title, demo.news[0].title)
  assert.equal(next.news[0].status, 'published')
  assert.match(next.news[0].id, /^[a-z0-9-]+$/)
  assert.notEqual(next.news[0].id, next.news[1].id)
  values.id = demo.news[1].id
  assert.throws(() => saveRow(demo, list('news'), null, values), /sudah dipakai/)
})

test('edit berita mempertahankan ID dan menolak tanggal rusak', () => {
  const values = valuesForRow(demo, list('news'), 0)
  values.title = 'Judul baru'
  const next = saveRow(demo, list('news'), 0, values)
  assert.equal(next.news[0].id, demo.news[0].id)
  values.date = '2026-02-30'
  assert.throws(() => saveRow(demo, list('news'), 0, values), /TTTT-BB-HH/)
})

test('agenda kalender harus berada dalam periode jika tayang', () => {
  const values = valuesForRow(demo, list('calendar'), null)
  values['2'] = 'Agenda uji'
  const next = saveRow(demo, list('calendar'), null, values)
  assert.deepEqual(next.calendar.events.at(-1), [values['0'], values['1'], 'Agenda uji', 'event', 'published'])
  values['0'] = values['1'] = '2030-01-01'
  assert.throws(() => saveRow(demo, list('calendar'), null, values), /luar periode/)
  values['4'] = 'archived'
  assert.doesNotThrow(() => saveRow(demo, list('calendar'), null, values))
  const period = valuesForSingle(demo, single('calendar'))
  period.endMonth = '2030-12'
  assert.throws(() => saveSingle(demo, single('calendar'), period), /24 bulan/)
})

test('arsip, urutan, dan hapus tidak mengubah data asli', () => {
  const archived = toggleStatus(demo, list('facilities'), 0)
  assert.equal(archived.facilities[0].status, 'archived')
  assert.equal(toggleStatus(archived, list('facilities'), 0).facilities[0].status, 'published')
  const moved = moveRow(demo, list('facilities'), 0, 1)
  assert.equal(moved.facilities[1].title, demo.facilities[0].title)
  assert.equal(moveRow(demo, list('facilities'), 0, -1), demo)
  const removed = deleteRow(demo, list('admission'), 0)
  assert.equal(removed.admission.steps.length, demo.admission.steps.length - 1)
  assert.equal(demo.facilities[0].status, 'published')
})

test('isian wajib dan pilihan diperiksa', () => {
  const values = valuesForRow(demo, list('gallery'), null)
  assert.throws(() => saveRow(demo, list('gallery'), null, values), /wajib/)
  values.title = 'Foto'
  values.category = 'Kegiatan'
  values.shape = 'bulat'
  assert.throws(() => saveRow(demo, list('gallery'), null, values), /bentuk kartu/i)
})
