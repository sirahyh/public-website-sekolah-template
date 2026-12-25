export type Status = 'published' | 'archived'
export type EventType = 'academic' | 'exam' | 'event' | 'holiday'
export type CalendarEvent = [string, string, string, EventType | string, Status | string]

export type SchoolContent = {
  settings: { schoolName: string; tagline: string; address: string; email: string; phone: string; hours: string }
  home: { heroTitle: string; heroDescription: string; heroImage: string; welcomeTitle: string; welcomeQuote: string; welcomeBody: string; welcomeName: string; welcomeRole: string; welcomeImage: string }
  profile: { storyTitle: string; story: string; vision: string; mission: string; values: string }
  people: { name: string; role: string; subject: string; image: string; status: Status }[]
  subjects: { code: string; name: string; teacher: string; status: Status }[]
  achievements: { title: string; description: string; category: string; year: string; image: string; status: Status }[]
  activities: { osisTitle: string; osisDescription: string; extrasTitle: string; extrasDescription: string }
  students: { girls: number; boys: number; classGroups: number; clubs: number; extracurricular: number; osis: number; grades: number[] }
  calendar: { startMonth: string; endMonth: string; events: CalendarEvent[] }
  announcements: { date: string; title: string; description: string; link: string; status: Status }[]
  facilities: { title: string; description: string; image: string; status: Status }[]
  news: { id: string; title: string; description: string; category: string; date: string; image: string; status: Status }[]
  journal: { id: string; author: string; date: string; title: string; summary: string; body: string; status: Status }[]
  gallery: { title: string; category: string; image: string; shape: string; status: Status }[]
  admission: { year: string; steps: { title: string; description: string; status: Status }[] }
}

export type FieldType = 'text' | 'multiline' | 'image' | 'date' | 'month' | 'number' | 'email' | 'choice'
export type Field = { key: string; label: string; type?: FieldType; choices?: [string, string][]; optional?: boolean; help?: string }

export const statusChoices: [string, string][] = [['published', 'Tayang di website'], ['archived', 'Arsip — tidak tampil']]
export const eventTypes: [string, string][] = [['event', 'Kegiatan'], ['academic', 'Akademik'], ['exam', 'Asesmen'], ['holiday', 'Libur']]
export const shapeChoices: [string, string][] = [['normal', 'Normal'], ['featured', 'Unggulan / besar'], ['tall', 'Tinggi'], ['wide', 'Lebar']]
export const linkChoices: [string, string][] = [['informasi.html', 'Info Sekolah'], ['pendaftaran.html', 'Pendaftaran'], ['akademik.html', 'Akademik'], ['siswa.html', 'Siswa'], ['kontak.html', 'Kontak'], ['berita.html', 'Berita']]

/** Bagian berisi satu objek tetap (misalnya identitas atau periode kalender). */
export type SingleDef = { path: string; title: string; fields: Field[] }
/** Bagian berisi daftar yang bisa ditambah, diubah, diarsipkan, dan dihapus. */
export type ListDef = { path: string; noun: string; tuple?: boolean; fields: Field[]; photoKey?: string; title: (row: any) => string; detail: (row: any) => string }
export type ModuleDef = { key: string; label: string; group: Group; description: string; singles?: SingleDef[]; list?: ListDef; grades?: boolean }
export type Group = 'Konten' | 'Akademik'

const formatDate = (value: string) => {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : null
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : value
}
const label = (choices: [string, string][], value: string) => choices.find(([key]) => key === value)?.[1] ?? value

export const modules: ModuleDef[] = [
  { key: 'settings', label: 'Identitas & Kontak', group: 'Konten', description: 'Nama sekolah, slogan, alamat, dan kontak publik.', singles: [{ path: 'settings', title: 'Identitas dan kontak', fields: [
    { key: 'schoolName', label: 'Nama sekolah' }, { key: 'tagline', label: 'Slogan' }, { key: 'address', label: 'Alamat lengkap', type: 'multiline' }, { key: 'email', label: 'Email', type: 'email' }, { key: 'phone', label: 'Telepon' }, { key: 'hours', label: 'Jam layanan' },
  ] }] },
  { key: 'home', label: 'Beranda', group: 'Konten', description: 'Hero utama dan sambutan kepala sekolah.', singles: [
    { path: 'home', title: 'Hero beranda', fields: [{ key: 'heroTitle', label: 'Judul hero' }, { key: 'heroDescription', label: 'Deskripsi hero', type: 'multiline' }, { key: 'heroImage', label: 'Foto hero', type: 'image' }] },
    { path: 'home', title: 'Sambutan kepala sekolah', fields: [{ key: 'welcomeTitle', label: 'Judul sambutan' }, { key: 'welcomeQuote', label: 'Kutipan sambutan', type: 'multiline' }, { key: 'welcomeBody', label: 'Isi sambutan', type: 'multiline' }, { key: 'welcomeName', label: 'Nama kepala sekolah' }, { key: 'welcomeRole', label: 'Jabatan / keterangan' }, { key: 'welcomeImage', label: 'Foto sambutan', type: 'image' }] },
  ] },
  { key: 'profile', label: 'Profil Sekolah', group: 'Konten', description: 'Cerita sekolah, visi, misi, dan nilai.', singles: [
    { path: 'profile', title: 'Cerita sekolah', fields: [{ key: 'storyTitle', label: 'Judul cerita' }, { key: 'story', label: 'Cerita sekolah', type: 'multiline' }] },
    { path: 'profile', title: 'Visi, misi, dan nilai', fields: [{ key: 'vision', label: 'Visi', type: 'multiline' }, { key: 'mission', label: 'Misi', type: 'multiline' }, { key: 'values', label: 'Nilai sekolah', type: 'multiline' }] },
  ] },
  { key: 'people', label: 'Pimpinan & Guru', group: 'Konten', description: 'Foto dan peran tim sekolah di halaman profil.', list: { path: 'people', noun: 'guru', photoKey: 'image', fields: [{ key: 'name', label: 'Nama lengkap' }, { key: 'role', label: 'Jabatan' }, { key: 'subject', label: 'Bidang / keterangan' }, { key: 'image', label: 'Foto guru', type: 'image' }], title: r => r.name, detail: r => r.role } },
  { key: 'subjects', label: 'Mata Pelajaran', group: 'Konten', description: 'Daftar mata pelajaran dan pengajar.', list: { path: 'subjects', noun: 'mata pelajaran', fields: [{ key: 'code', label: 'Singkatan' }, { key: 'name', label: 'Mata pelajaran' }, { key: 'teacher', label: 'Nama guru' }], title: r => r.name, detail: r => `${r.code} · ${r.teacher}` } },
  { key: 'facilities', label: 'Fasilitas', group: 'Konten', description: 'Kartu fasilitas dan foto ruang sekolah.', list: { path: 'facilities', noun: 'fasilitas', photoKey: 'image', fields: [{ key: 'title', label: 'Nama fasilitas' }, { key: 'description', label: 'Deskripsi', type: 'multiline' }, { key: 'image', label: 'Foto fasilitas', type: 'image' }], title: r => r.title, detail: r => r.description } },
  { key: 'news', label: 'Berita & Kegiatan', group: 'Konten', description: 'Kabar sekolah yang juga tampil di beranda.', list: { path: 'news', noun: 'berita', photoKey: 'image', fields: [{ key: 'title', label: 'Judul berita' }, { key: 'category', label: 'Kategori' }, { key: 'date', label: 'Tanggal', type: 'date' }, { key: 'description', label: 'Ringkasan', type: 'multiline' }, { key: 'image', label: 'Foto berita', type: 'image' }, { key: 'id', label: 'ID URL', optional: true, help: 'Kosongkan agar dibuat otomatis dari judul. Huruf kecil, angka, dan tanda hubung.' }], title: r => r.title, detail: r => `${r.category} · ${formatDate(r.date)}` } },
  { key: 'journal', label: 'Artikel & Jurnal', group: 'Konten', description: 'Tulisan guru dan siswa.', list: { path: 'journal', noun: 'artikel', fields: [{ key: 'title', label: 'Judul artikel' }, { key: 'author', label: 'Penulis' }, { key: 'date', label: 'Tanggal', type: 'date' }, { key: 'summary', label: 'Ringkasan', type: 'multiline' }, { key: 'body', label: 'Isi artikel', type: 'multiline' }, { key: 'id', label: 'ID URL', optional: true, help: 'Kosongkan agar dibuat otomatis dari judul. Huruf kecil, angka, dan tanda hubung.' }], title: r => r.title, detail: r => `${r.author} · ${formatDate(r.date)}` } },
  { key: 'gallery', label: 'Galeri Foto', group: 'Konten', description: 'Foto dan bentuk kartu pada galeri.', list: { path: 'gallery', noun: 'foto', photoKey: 'image', fields: [{ key: 'title', label: 'Judul foto' }, { key: 'category', label: 'Kategori' }, { key: 'image', label: 'Foto', type: 'image' }, { key: 'shape', label: 'Bentuk kartu', type: 'choice', choices: shapeChoices }], title: r => r.title, detail: r => `${r.category} · ${label(shapeChoices, r.shape)}` } },
  { key: 'achievements', label: 'Capaian Siswa', group: 'Akademik', description: 'Prestasi dan partisipasi lomba.', list: { path: 'achievements', noun: 'capaian', photoKey: 'image', fields: [{ key: 'title', label: 'Judul capaian' }, { key: 'year', label: 'Tahun' }, { key: 'category', label: 'Kategori' }, { key: 'description', label: 'Deskripsi', type: 'multiline' }, { key: 'image', label: 'Foto capaian', type: 'image' }], title: r => r.title, detail: r => `${r.category} · ${r.year}` } },
  { key: 'activities', label: 'OSIS & Ekstrakurikuler', group: 'Akademik', description: 'Organisasi dan kegiatan siswa.', singles: [
    { path: 'activities', title: 'OSIS', fields: [{ key: 'osisTitle', label: 'Judul OSIS' }, { key: 'osisDescription', label: 'Deskripsi OSIS', type: 'multiline' }] },
    { path: 'activities', title: 'Ekstrakurikuler', fields: [{ key: 'extrasTitle', label: 'Judul ekstrakurikuler' }, { key: 'extrasDescription', label: 'Pilihan kegiatan', type: 'multiline' }] },
  ] },
  { key: 'students', label: 'Data Siswa', group: 'Akademik', description: 'Angka siswa menurut kelas dan jenis kelamin.', grades: true, singles: [{ path: 'students', title: 'Statistik siswa', fields: [
    { key: 'girls', label: 'Siswa perempuan', type: 'number' }, { key: 'boys', label: 'Siswa laki-laki', type: 'number' }, { key: 'classGroups', label: 'Rombongan belajar', type: 'number' }, { key: 'clubs', label: 'Jumlah klub', type: 'number' }, { key: 'extracurricular', label: 'Peserta ekstrakurikuler', type: 'number' }, { key: 'osis', label: 'Anggota OSIS', type: 'number' },
  ] }] },
  { key: 'calendar', label: 'Kalender Tahunan', group: 'Akademik', description: 'Periode dan agenda kalender pendidikan.',
    singles: [{ path: 'calendar', title: 'Periode kalender', fields: [{ key: 'startMonth', label: 'Bulan mulai', type: 'month' }, { key: 'endMonth', label: 'Bulan akhir', type: 'month' }] }],
    list: { path: 'calendar.events', noun: 'agenda', tuple: true, fields: [{ key: '2', label: 'Nama agenda' }, { key: '0', label: 'Tanggal mulai', type: 'date' }, { key: '1', label: 'Tanggal selesai', type: 'date' }, { key: '3', label: 'Kategori', type: 'choice', choices: eventTypes }], title: r => r[2], detail: r => `${label(eventTypes, r[3])} · ${r[0] === r[1] ? formatDate(r[0]) : formatDate(r[0]) + ' – ' + formatDate(r[1])}` } },
  { key: 'announcements', label: 'Pengumuman', group: 'Akademik', description: 'Pembaruan resmi di halaman Info Sekolah.', list: { path: 'announcements', noun: 'pengumuman', fields: [{ key: 'title', label: 'Judul' }, { key: 'date', label: 'Tanggal', type: 'date' }, { key: 'description', label: 'Isi pengumuman', type: 'multiline' }, { key: 'link', label: 'Tautan halaman', type: 'choice', choices: linkChoices }], title: r => r.title, detail: r => formatDate(r.date) } },
  { key: 'admission', label: 'Pendaftaran', group: 'Akademik', description: 'Tahun ajaran dan langkah pendaftaran.',
    singles: [{ path: 'admission', title: 'Tahun ajaran', fields: [{ key: 'year', label: 'Tahun ajaran' }] }],
    list: { path: 'admission.steps', noun: 'langkah', fields: [{ key: 'title', label: 'Judul langkah' }, { key: 'description', label: 'Deskripsi', type: 'multiline' }], title: r => r.title, detail: r => r.description } },
]

export const moduleOf = (key: string) => modules.find(item => item.key === key)

export function getPath(content: SchoolContent, path: string): any {
  return path.split('.').reduce<any>((value, part) => value?.[part], content)
}

export function rowStatus(def: ListDef, row: any): Status {
  return (def.tuple ? row[4] : row.status) === 'archived' ? 'archived' : 'published'
}

export function rowYear(def: ListDef, row: any): string {
  const value = def.tuple ? row[0] : row.year ?? row.date
  return /^\d{4}/.test(String(value ?? '')) ? String(value).slice(0, 4) : ''
}

/** Jumlah konten tayang dan arsip untuk ringkasan dasbor. */
export function countRows(content: SchoolContent, def: ModuleDef): { published: number; archived: number } {
  if (!def.list) return { published: 0, archived: 0 }
  const rows = getPath(content, def.list.path) as unknown[]
  const archived = rows.filter(row => rowStatus(def.list!, row) === 'archived').length
  return { published: rows.length - archived, archived }
}

export { formatDate }
