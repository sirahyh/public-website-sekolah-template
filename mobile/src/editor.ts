import { getPath, type Field, type ListDef, type SchoolContent, type SingleDef } from './content'

export type Values = Record<string, string>
export const defaultPhoto = 'assets/images/hero-campus.jpg'

const clone = (content: SchoolContent): SchoolContent => JSON.parse(JSON.stringify(content))

function setPath(content: SchoolContent, path: string, value: unknown) {
  const parts = path.split('.')
  const last = parts.pop()!
  const parent = parts.reduce<any>((item, part) => item[part], content)
  parent[last] = value
}

export function today(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export const isDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
export const isMonth = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value)

export function slugify(text: string): string {
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'konten'
}

/** Mengubah isian teks menjadi nilai sesuai jenis kolom, sambil memeriksa isian wajib. */
function convert(field: Field, raw: string): string | number {
  const value = field.type === 'image' ? raw : raw.trim()
  if (!value && !field.optional) throw new Error(`${field.label} wajib diisi.`)
  if (field.type === 'number') {
    const number = Number(value)
    if (!/^\d+$/.test(value) || number > 100000) throw new Error(`${field.label} harus berupa angka bulat 0–100.000.`)
    return number
  }
  if (field.type === 'date' && !isDate(value)) throw new Error(`${field.label} harus berformat TTTT-BB-HH, misalnya ${today()}.`)
  if (field.type === 'month' && !isMonth(value)) throw new Error(`${field.label} harus berformat TTTT-BB, misalnya 2027-07.`)
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('Format email tidak valid.')
  if (field.type === 'choice' && field.choices && !field.choices.some(([key]) => key === value)) throw new Error(`Pilih ${field.label.toLowerCase()}.`)
  if (value.length > 5000) throw new Error(`${field.label} maksimal 5.000 karakter.`)
  return value
}

export function valuesForSingle(content: SchoolContent, single: SingleDef): Values {
  const source = getPath(content, single.path)
  return Object.fromEntries(single.fields.map(field => [field.key, String(source[field.key] ?? '')]))
}

export function saveSingle(content: SchoolContent, single: SingleDef, values: Values): SchoolContent {
  const next = clone(content)
  const target = getPath(next, single.path)
  for (const field of single.fields) target[field.key] = convert(field, values[field.key] ?? '')
  return validateContent(next)
}

export function saveGrades(content: SchoolContent, values: string[]): SchoolContent {
  if (values.length !== 12) throw new Error('Data kelas harus berisi kelas 1 sampai 12.')
  const grades = values.map((raw, index) => convert({ key: String(index), label: `Kelas ${index + 1}`, type: 'number' }, raw) as number)
  const next = clone(content)
  next.students.grades = grades
  return validateContent(next)
}

export function rowsOf(content: SchoolContent, list: ListDef): any[] {
  return getPath(content, list.path)
}

export function valuesForRow(content: SchoolContent, list: ListDef, index: number | null): Values {
  if (index === null) {
    if (list.tuple) {
      const start = content.calendar.startMonth + '-01'
      return { '0': start, '1': start, '2': '', '3': 'event', '4': 'published' }
    }
    const values: Values = { status: 'published' }
    for (const field of list.fields) values[field.key] = field.type === 'date' ? today() : field.type === 'image' ? defaultPhoto : field.type === 'choice' ? field.choices![0][0] : ''
    return values
  }
  const row = rowsOf(content, list)[index]
  if (list.tuple) return Object.fromEntries((row as string[]).map((value, position) => [String(position), String(value)]))
  return Object.fromEntries([...list.fields.map(field => [field.key, String(row[field.key] ?? '')]), ['status', row.status === 'archived' ? 'archived' : 'published']])
}

export function saveRow(content: SchoolContent, list: ListDef, index: number | null, values: Values): SchoolContent {
  const next = clone(content)
  const rows = rowsOf(next, list)
  const status = values[list.tuple ? '4' : 'status'] === 'archived' ? 'archived' : 'published'
  let row: any
  if (list.tuple) {
    row = [0, 1, 2, 3].map(position => convert(list.fields.find(field => field.key === String(position))!, values[String(position)] ?? ''))
    row.push(status)
    if (row[0] > row[1]) throw new Error('Tanggal selesai tidak boleh sebelum tanggal mulai.')
  } else {
    row = index === null ? {} : { ...rows[index] }
    for (const field of list.fields) row[field.key] = convert(field, values[field.key] ?? '')
    row.status = status
    if ('id' in row || list.fields.some(field => field.key === 'id')) row.id = uniqueId(rows, index, String(row.id || '') || slugify(String(row.title || '')), !!values.id?.trim())
  }
  if (index === null) {
    // Berita dan artikel baru tampil paling atas, sama seperti urutan terbaru di website.
    if (list.path === 'news' || list.path === 'journal' || list.path === 'announcements') rows.unshift(row)
    else rows.push(row)
  } else rows[index] = row
  if (rows.length > 100) throw new Error('Satu modul maksimal berisi 100 konten.')
  return validateContent(next)
}

function uniqueId(rows: any[], index: number | null, wanted: string, typed: boolean): string {
  if (!/^[a-z0-9-]+$/.test(wanted)) throw new Error('ID URL hanya boleh berisi huruf kecil, angka, dan tanda hubung.')
  const taken = new Set(rows.filter((_, position) => position !== index).map(row => row.id))
  if (!taken.has(wanted)) return wanted
  if (typed) throw new Error('ID URL sudah dipakai konten lain.')
  let counter = 2
  while (taken.has(`${wanted}-${counter}`)) counter++
  return `${wanted}-${counter}`
}

export function deleteRow(content: SchoolContent, list: ListDef, index: number): SchoolContent {
  const next = clone(content)
  rowsOf(next, list).splice(index, 1)
  return validateContent(next)
}

export function toggleStatus(content: SchoolContent, list: ListDef, index: number): SchoolContent {
  const next = clone(content)
  const row = rowsOf(next, list)[index]
  if (list.tuple) row[4] = row[4] === 'archived' ? 'published' : 'archived'
  else row.status = row.status === 'archived' ? 'published' : 'archived'
  return validateContent(next)
}

export function moveRow(content: SchoolContent, list: ListDef, index: number, direction: -1 | 1): SchoolContent {
  const next = clone(content)
  const rows = rowsOf(next, list)
  const target = index + direction
  if (target < 0 || target >= rows.length) return content
  ;[rows[index], rows[target]] = [rows[target], rows[index]]
  setPath(next, list.path, rows)
  return next
}

/** Pemeriksaan yang sama dengan server CMS, agar mode demo juga menolak data yang tidak valid. */
export function validateContent(content: SchoolContent): SchoolContent {
  const { startMonth: start, endMonth: end, events } = content.calendar
  if (!isMonth(start) || !isMonth(end) || start > end) throw new Error('Periode kalender tidak valid: bulan akhir harus setelah bulan mulai.')
  const [sy, sm] = start.split('-').map(Number)
  const [ey, em] = end.split('-').map(Number)
  if ((ey - sy) * 12 + em - sm >= 24) throw new Error('Kalender maksimal 24 bulan.')
  for (const [from, to, title, type, status] of events) {
    if (!isDate(from) || !isDate(to) || from > to || !title.trim() || !['academic', 'exam', 'event', 'holiday'].includes(type)) throw new Error(`Agenda "${title || 'tanpa nama'}" tidak valid.`)
    if (status === 'published' && (to.slice(0, 7) < start || from.slice(0, 7) > end)) throw new Error(`Agenda "${title}" berada di luar periode kalender (${start} sampai ${end}). Arsipkan agenda atau ubah periode.`)
  }
  for (const item of [...content.announcements, ...content.news, ...content.journal]) if (!isDate(item.date)) throw new Error(`Tanggal "${item.title}" tidak valid.`)
  for (const key of ['news', 'journal'] as const) {
    const ids = content[key].map(item => item.id)
    if (ids.some(id => !/^[a-z0-9-]+$/.test(id)) || new Set(ids).size !== ids.length) throw new Error('ID URL berita dan artikel harus unik.')
  }
  const st = content.students
  if (st.grades.length !== 12 || st.grades.some(n => !Number.isInteger(n) || n < 0 || n > 10000)) throw new Error('Jumlah siswa per kelas harus angka bulat 0–10.000.')
  return content
}
