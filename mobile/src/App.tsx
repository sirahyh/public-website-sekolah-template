import { useEffect, useState, type ReactNode } from 'react'
import { ActivityIndicator, Alert, BackHandler, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import * as ImagePicker from 'expo-image-picker'
import { fetchContent, normalizeApiUrl, putContent, roleName, signIn, signOut, uploadPhoto, type Session } from './api'
import { countRows, eventTypes, formatDate, getPath, moduleOf, modules, rowStatus, rowYear, statusChoices, type Field, type Group, type ModuleDef, type SchoolContent } from './content'
import { deleteRow, moveRow, rowsOf, saveGrades, saveRow, saveSingle, today, toggleStatus, valuesForRow, valuesForSingle, type Values } from './editor'
import { photoSource } from './photos'
import { keepPhoto, loadDraft, loadServerUrl, loadUsername, resetDraft, saveDraft, saveServerUrl, saveUsername } from './store'
import StudentsPreview from './StudentsPreview'
import { color } from './theme'
import UserManagement from './UserManagement'

type Tab = 'dashboard' | 'konten' | 'akademik' | 'lainnya'
type Sub = null | { kind: 'single'; index: number } | { kind: 'grades' } | { kind: 'row'; index: number | null }
type Filter = { status: 'published' | 'archived'; query: string; year: string }

const message = (cause: unknown, fallback: string) => cause instanceof Error ? cause.message : fallback
/** Modul yang hanya berisi satu formulir langsung membuka formulirnya. */
const isDirect = (def?: ModuleDef) => !!def && !def.list && !def.grades && def.singles?.length === 1

function Button({ title, onPress, variant = 'primary', disabled = false }: { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[styles.button, variant === 'secondary' && styles.buttonSecondary, variant === 'danger' && styles.buttonDanger, disabled && styles.disabled]}>
    <Text style={[styles.buttonLabel, variant === 'secondary' && styles.buttonSecondaryLabel, variant === 'danger' && styles.buttonDangerLabel]}>{title}</Text>
  </Pressable>
}

function Chips({ choices, value, onChange, disabled = false }: { choices: [string, string][]; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return <View style={styles.chips}>{choices.map(([key, text]) => <Pressable key={key} disabled={disabled} accessibilityRole="radio" accessibilityState={{ selected: value === key }} onPress={() => onChange(key)} style={[styles.chip, value === key && styles.chipActive]}>
    <Text style={[styles.chipLabel, value === key && styles.chipLabelActive]}>{text}</Text>
  </Pressable>)}</View>
}

function Row({ title, detail, image, badge, onPress, portrait = false }: { title: string; detail?: string; image?: ReturnType<typeof photoSource>; badge?: string; onPress: () => void; portrait?: boolean }) {
  return <Pressable onPress={onPress} style={styles.listRow}>
    {image && <Image source={image} resizeMode={portrait ? 'contain' : 'cover'} style={styles.thumbnail} />}
    <View style={styles.listBody}>
      <Text style={styles.listTitle} numberOfLines={2}>{title}</Text>
      {!!detail && <Text style={styles.listDetail} numberOfLines={2}>{detail}</Text>}
    </View>
    {!!badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>}
    <Text style={styles.chevron}>›</Text>
  </Pressable>
}

export default function App() {
  const [content, setContent] = useState<SchoolContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('dashboard')
  const [section, setSection] = useState<string | null>(null)
  const [sub, setSub] = useState<Sub>(null)
  const [values, setValues] = useState<Values>({})
  const [grades, setGrades] = useState<string[]>([])
  const [filters, setFilters] = useState<Record<string, Filter>>({})
  const [session, setSession] = useState<Session | null>(null)
  const [etag, setEtag] = useState('')
  const [serverUrl, setServerUrl] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const online = !!session
  const canEdit = !session || session.user.role !== 'viewer'
  const baseUrl = session?.baseUrl ?? ''
  const def = section && section !== 'users' ? moduleOf(section) : undefined

  useEffect(() => {
    Promise.all([loadDraft(), loadServerUrl(), loadUsername()])
      .then(([draft, url, name]) => { setContent(draft); setServerUrl(url || ''); setUsername(name || '') })
      .catch(cause => setError(message(cause, 'Data lokal tidak dapat dibaca.')))
      .finally(() => setLoading(false))
  }, [])

  function update(key: string, value: string) {
    setValues(current => ({ ...current, [key]: value }))
  }

  function openSingle(next: SchoolContent, key: string, index: number) {
    const module = moduleOf(key)!
    setValues(valuesForSingle(next, module.singles![index]))
    setSub({ kind: 'single', index })
  }

  function openSection(key: string) {
    if (!content) return
    if (key === 'users' && session?.user.role !== 'admin') return
    setSection(key)
    setSub(null)
    if (isDirect(moduleOf(key))) openSingle(content, key, 0)
  }

  function openRow(key: string, index: number | null) {
    if (!content) return
    const module = moduleOf(key)
    if (!module?.list) return
    setSection(key)
    setValues(valuesForRow(content, module.list, index))
    setSub({ kind: 'row', index })
  }

  function openGrades() {
    if (!content) return
    setGrades(content.students.grades.map(String))
    setSub({ kind: 'grades' })
  }

  function back() {
    if (sub && !isDirect(def)) setSub(null)
    else { setSub(null); setSection(null) }
  }

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!section) return false
      back()
      return true
    })
    return () => listener.remove()
  }, [section, sub])

  async function commit(next: SchoolContent, note: string, after: 'back' | 'stay' = 'back', onSaved?: () => void) {
    setWorking(true)
    try {
      if (session) {
        const saved = await putContent(session, etag, next)
        setContent(saved.content)
        setEtag(saved.etag)
      } else setContent(await saveDraft(next))
      if (after === 'back') back()
      onSaved?.()
      Alert.alert(session ? 'Tersimpan di server' : 'Tersimpan di perangkat', note)
    } catch (cause) {
      Alert.alert('Gagal menyimpan', message(cause, 'Terjadi kesalahan.'))
    } finally {
      setWorking(false)
    }
  }

  const savedNote = () => session ? 'Halaman publik sekolah sudah dibangun ulang dengan perubahan ini.' : 'Perubahan tersimpan sebagai data demo di ponsel ini. Website publik belum berubah.'

  /** Menjalankan perubahan data; kesalahan validasi ditampilkan tanpa menyimpan apa pun. */
  function attempt(build: () => SchoolContent, note: string, after: 'back' | 'stay' = 'back', onSaved?: () => void) {
    if (!content || working || !canEdit) return
    let next: SchoolContent
    try { next = build() }
    catch (cause) { Alert.alert('Periksa isian', message(cause, 'Isian tidak valid.')); return }
    void commit(next, note, after, onSaved)
  }

  function submit() {
    if (!content || !def || !sub) return
    if (sub.kind === 'single') attempt(() => saveSingle(content, def.singles![sub.index], values), savedNote())
    else if (sub.kind === 'grades') attempt(() => saveGrades(content, grades), savedNote())
    else attempt(() => saveRow(content, def.list!, sub.index, values), savedNote())
  }

  function rowAction(action: 'toggle' | 'up' | 'down' | 'delete') {
    if (!content || !def?.list || sub?.kind !== 'row' || sub.index === null) return
    const list = def.list
    const index = sub.index
    if (action === 'delete') {
      Alert.alert('Hapus konten?', session ? 'Konten akan dihapus dari CMS dan website publik. Gunakan Arsipkan jika hanya ingin menyembunyikannya.' : 'Konten akan dihapus dari data demo di ponsel ini.', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => attempt(() => deleteRow(content, list, index), 'Konten sudah dihapus.') },
      ])
      return
    }
    if (action === 'toggle') {
      const archived = rowStatus(list, rowsOf(content, list)[index]) === 'archived'
      attempt(() => toggleStatus(content, list, index), archived ? 'Konten tampil lagi di website.' : 'Konten dipindahkan ke Arsip dan tidak tampil di website.')
      return
    }
    const target = index + (action === 'up' ? -1 : 1)
    if (target < 0 || target >= rowsOf(content, list).length) return
    attempt(() => moveRow(content, list, index, action === 'up' ? -1 : 1), 'Urutan konten sudah diperbarui.', 'stay', () => setSub({ kind: 'row', index: target }))
  }

  async function pickPhoto(key: string) {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8, base64: online })
      const asset = result.assets?.[0]
      if (result.canceled || !asset) return
      if (asset.fileSize && asset.fileSize > 4_000_000) throw Error('Foto maksimal 4 MB. Pilih foto yang lebih kecil.')
      if (session) {
        if (!asset.base64) throw Error('Foto tidak dapat dibaca.')
        setWorking(true)
        update(key, await uploadPhoto(session, asset.base64, asset.mimeType, asset.fileName ?? 'foto'))
      } else update(key, await keepPhoto(asset.uri, asset.mimeType))
    } catch (cause) {
      Alert.alert('Gagal memilih foto', message(cause, 'Foto tidak dapat dibaca.'))
    } finally { setWorking(false) }
  }

  function reset() {
    Alert.alert('Kembalikan data contoh?', 'Semua perubahan demo di ponsel ini akan diganti dengan data awal Sekolah Cakrawala Nusantara.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Kembalikan', style: 'destructive', onPress: () => {
        resetDraft().then(next => { setContent(next); setSection(null); setSub(null); Alert.alert('Selesai', 'Data contoh sudah dikembalikan.') })
          .catch(cause => Alert.alert('Gagal', message(cause, 'Tidak dapat mengembalikan data.')))
      } },
    ])
  }

  async function connect() {
    if (working) return
    setWorking(true)
    try {
      const url = normalizeApiUrl(serverUrl)
      if (!username.trim() || !password) throw Error('Masukkan nama pengguna dan kata sandi akun CMS.')
      const next = await signIn(url, username.trim().toLowerCase(), password)
      const snapshot = await fetchContent(next)
      await saveServerUrl(url)
      await saveUsername(username.trim().toLowerCase())
      setServerUrl(url)
      setPassword('')
      setSession(next)
      setEtag(snapshot.etag)
      setContent(snapshot.content)
      setSection(null)
      setSub(null)
      setTab('dashboard')
      Alert.alert('Terhubung', `Masuk sebagai ${next.user.name} (${roleName(next.user.role)}). App dan CMS web sekarang memakai data yang sama.`)
    } catch (cause) {
      Alert.alert('Gagal terhubung', message(cause, 'Periksa alamat server dan koneksi Wi-Fi.'))
    } finally { setWorking(false) }
  }

  async function disconnect() {
    if (working) return
    setWorking(true)
    try {
      if (session) await signOut(session).catch(() => {})
      setContent(await loadDraft())
      setSession(null)
      setEtag('')
      setSection(null)
      setSub(null)
      Alert.alert('Mode demo', 'Data contoh di ponsel ini ditampilkan kembali.')
    } catch (cause) {
      Alert.alert('Gagal membuka demo', message(cause, 'Data demo tidak dapat dibaca.'))
    } finally { setWorking(false) }
  }

  async function reloadServer() {
    if (working || !session) return
    setWorking(true)
    try {
      const snapshot = await fetchContent(session)
      setContent(snapshot.content)
      setEtag(snapshot.etag)
      setSection(null)
      setSub(null)
      Alert.alert('Data terbaru', 'Konten server sudah dimuat ulang.')
    } catch (cause) {
      Alert.alert('Gagal memuat', message(cause, 'Server tidak dapat dihubungi.'))
    } finally { setWorking(false) }
  }

  function title(): string {
    if (section === 'users') return 'Manajemen Akun'
    if (def) {
      if (!sub || isDirect(def)) return def.label
      if (sub.kind === 'single') return def.singles![sub.index].title
      if (sub.kind === 'grades') return 'Jumlah per kelas'
      return (sub.index === null ? 'Tambah ' : 'Edit ') + def.list!.noun
    }
    return { dashboard: 'Ringkasan', konten: 'Konten', akademik: 'Akademik & Info', lainnya: 'Lainnya' }[tab]
  }

  // ——— Komponen formulir ———

  function renderField(field: Field) {
    const value = values[field.key] ?? ''
    const readOnly = !canEdit
    if (field.type === 'image') {
      const source = photoSource(value, baseUrl)
      return <View key={field.key} style={styles.field}>
        <Text style={styles.label}>{field.label}</Text>
        <View style={styles.photoBox}>{source ? <Image source={source} resizeMode="contain" style={styles.photoPreview} /> : <Text style={styles.help}>Belum ada foto</Text>}</View>
        {canEdit && <Button title={working ? 'Memproses…' : 'Pilih foto dari galeri'} onPress={() => void pickPhoto(field.key)} variant="secondary" disabled={working} />}
        <Text style={styles.help}>Pratinjau menampilkan foto secara utuh. Format JPG, PNG, atau WebP, maksimal 4 MB.</Text>
      </View>
    }
    if (field.type === 'choice') return <View key={field.key} style={styles.field}>
      <Text style={styles.label}>{field.label}</Text>
      <Chips choices={field.choices!} value={value} onChange={next => update(field.key, next)} disabled={readOnly} />
    </View>
    const keyboard: KeyboardTypeOptions = field.type === 'number' ? 'number-pad' : field.type === 'email' ? 'email-address' : field.type === 'date' || field.type === 'month' ? 'numbers-and-punctuation' : 'default'
    const placeholder = field.type === 'date' ? 'TTTT-BB-HH, misalnya ' + today() : field.type === 'month' ? 'TTTT-BB, misalnya 2027-07' : undefined
    const plain = field.type !== undefined && field.type !== 'text' && field.type !== 'multiline'
    return <View key={field.key} style={styles.field}>
      <Text style={styles.label}>{field.label}{field.optional ? '' : ' *'}</Text>
      <TextInput accessibilityLabel={field.label} editable={!readOnly} value={value} onChangeText={next => update(field.key, next)} multiline={field.type === 'multiline'} keyboardType={keyboard} placeholder={placeholder} autoCapitalize={plain || field.key === 'id' ? 'none' : 'sentences'} autoCorrect={!plain && field.key !== 'id'} textAlignVertical={field.type === 'multiline' ? 'top' : 'center'} style={[styles.input, field.type === 'multiline' && styles.textarea, readOnly && styles.inputReadOnly]} placeholderTextColor="#9aa8bc" />
      {field.type === 'date' && canEdit && value !== today() && <Pressable onPress={() => update(field.key, today())}><Text style={styles.link}>Pakai tanggal hari ini</Text></Pressable>}
      {!!field.help && <Text style={styles.help}>{field.help}</Text>}
    </View>
  }

  function saveButtons(extra?: ReactNode) {
    if (!canEdit) return <View style={styles.infoCard}><Text style={styles.infoText}>Akun Pembaca hanya dapat melihat konten. Minta Administrator mengubah peran akun jika perlu mengedit.</Text></View>
    return <>
      <Button title={working ? 'Menyimpan…' : 'Simpan perubahan'} onPress={submit} disabled={working} />
      {extra}
    </>
  }

  // ——— Layar ———

  function renderDashboard() {
    if (!content) return null
    const totalStudents = content.students.grades.reduce((sum, value) => sum + value, 0)
    const upcoming = content.calendar.events.map((event, index) => ({ event, index })).filter(({ event }) => event[4] !== 'archived' && event[1] >= today()).sort((a, b) => a.event[0].localeCompare(b.event[0])).slice(0, 3)
    const metric = (value: string | number, text: string, key: string) => <Pressable key={key} onPress={() => openSection(key)} style={styles.metric}><Text style={styles.metricNumber}>{typeof value === 'number' ? new Intl.NumberFormat('id-ID').format(value) : value}</Text><Text style={styles.metricLabel}>{text}</Text></Pressable>
    return <>
      <View style={styles.hero}>
        <Text style={styles.heroKicker}>CMS SEKOLAH</Text>
        <Text style={styles.heroTitle}>{content.settings.schoolName}</Text>
        <Text style={styles.heroDescription}>{content.settings.tagline}</Text>
      </View>
      <View style={styles.modeNote}><View style={[styles.modeDot, online && styles.modeDotOnline]} /><Text style={styles.modeNoteText}>{session ? `Terhubung ke server · ${session.user.name} (${roleName(session.user.role)})` : 'Mode demo lokal · perubahan tersimpan di ponsel ini'}</Text></View>
      <Text style={styles.heading}>Ringkasan</Text>
      <View style={styles.metrics}>
        {metric(totalStudents, 'Siswa kelas 1–12', 'students')}
        {metric(countRows(content, moduleOf('news')!).published, 'Berita tayang', 'news')}
        {metric(countRows(content, moduleOf('announcements')!).published, 'Pengumuman tayang', 'announcements')}
        {metric(countRows(content, moduleOf('calendar')!).published, 'Agenda kalender', 'calendar')}
      </View>
      {canEdit && <>
        <Text style={styles.heading}>Akses cepat</Text>
        <View style={styles.actionCard}>
          <Button title="+ Tambah berita" onPress={() => openRow('news', null)} />
          <Button title="+ Tambah pengumuman" onPress={() => openRow('announcements', null)} variant="secondary" />
          <Button title="+ Tambah agenda kalender" onPress={() => openRow('calendar', null)} variant="secondary" />
        </View>
      </>}
      <Text style={styles.heading}>Agenda terdekat</Text>
      {upcoming.length ? upcoming.map(({ event, index }) => <Row key={index} title={event[2]} detail={`${eventTypes.find(([key]) => key === event[3])?.[1] ?? event[3]} · ${event[0] === event[1] ? formatDate(event[0]) : formatDate(event[0]) + ' – ' + formatDate(event[1])}`} onPress={() => openRow('calendar', index)} />) : <Text style={styles.empty}>Tidak ada agenda mendatang.</Text>}
      <Text style={styles.heading}>Berita terbaru</Text>
      {content.news.slice(0, 3).map((row, index) => <Row key={row.id} title={row.title} detail={`${row.category} · ${formatDate(row.date)}`} image={photoSource(row.image, baseUrl)} badge={row.status === 'archived' ? 'Arsip' : undefined} onPress={() => openRow('news', index)} />)}
    </>
  }

  function renderOverview(group: Group) {
    if (!content) return null
    return <>
      <Text style={styles.intro}>Pilih bagian yang ingin dikelola. Setiap bagian tampil di halaman website sekolah.</Text>
      {modules.filter(item => item.group === group).map(item => {
        const counts = countRows(content, item)
        const detail = item.list ? `${counts.published} tayang${counts.archived ? ` · ${counts.archived} arsip` : ''}` : item.description
        return <Row key={item.key} title={item.label} detail={detail} onPress={() => openSection(item.key)} />
      })}
    </>
  }

  function renderModule(module: ModuleDef) {
    if (!content) return null
    const list = module.list
    const filter = filters[module.key] ?? { status: 'published', query: '', year: '' }
    const setFilter = (patch: Partial<Filter>) => setFilters(current => ({ ...current, [module.key]: { ...filter, ...patch } }))
    const rows = list ? rowsOf(content, list).map((row, index) => ({ row, index })) : []
    const archivedCount = list ? rows.filter(({ row }) => rowStatus(list, row) === 'archived').length : 0
    const years = list ? [...new Set(rows.map(({ row }) => rowYear(list, row)).filter(Boolean))].sort().reverse() : []
    const query = filter.query.trim().toLocaleLowerCase('id-ID')
    const visible = list ? rows.filter(({ row }) => rowStatus(list, row) === filter.status && (!query || list.title(row).toLocaleLowerCase('id-ID').includes(query)) && (!filter.year || rowYear(list, row) === filter.year)) : []
    return <>
      <Text style={styles.intro}>{module.description}</Text>
      {module.key === 'students' && <View style={styles.preview}><Text style={styles.subheading}>Pratinjau infografis</Text><StudentsPreview girls={content.students.girls} boys={content.students.boys} grades={content.students.grades} /></View>}
      {module.singles?.map((single, index) => {
        const source = getPath(content, single.path)
        const summary = single.fields.map(field => source[field.key]).filter(value => typeof value === 'number' || (typeof value === 'string' && value && !value.startsWith('assets/'))).slice(0, 2).join(' · ')
        return <Row key={single.title} title={single.title} detail={String(summary)} onPress={() => openSingle(content, module.key, index)} />
      })}
      {module.grades && <Row title="Jumlah per kelas" detail={`${content.students.grades.reduce((sum, value) => sum + value, 0)} siswa dari kelas 1–12`} onPress={openGrades} />}
      {list && <>
        <Text style={styles.heading}>{list.noun === 'agenda' ? 'Agenda' : list.noun === 'langkah' ? 'Langkah pendaftaran' : 'Daftar ' + list.noun}</Text>
        {canEdit && <Button title={'+ Tambah ' + list.noun} onPress={() => openRow(module.key, null)} />}
        <Chips choices={[['published', `Tayang (${rows.length - archivedCount})`], ['archived', `Arsip (${archivedCount})`]]} value={filter.status} onChange={status => setFilter({ status: status as Filter['status'] })} />
        {rows.length > 5 && <TextInput value={filter.query} onChangeText={text => setFilter({ query: text })} placeholder={'Cari ' + list.noun} style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel={'Cari ' + list.noun} />}
        {years.length > 1 && <Chips choices={[['', 'Semua tahun'], ...years.map(year => [year, year] as [string, string])]} value={filter.year} onChange={year => setFilter({ year })} />}
        {visible.length === 0 && <Text style={styles.empty}>{filter.status === 'archived' ? 'Belum ada konten di Arsip.' : rows.length ? 'Tidak ada konten yang cocok.' : 'Belum ada konten. Tekan tombol tambah untuk mulai mengisi.'}</Text>}
        {visible.map(({ row, index }) => <Row key={index} title={list.title(row)} detail={list.detail(row)} image={list.photoKey ? photoSource(row[list.photoKey], baseUrl) : undefined} portrait={module.key === 'people'} onPress={() => openRow(module.key, index)} />)}
      </>}
    </>
  }

  function renderSingle(module: ModuleDef, index: number) {
    return <>
      <Text style={styles.intro}>{module.description}</Text>
      {module.singles![index].fields.map(renderField)}
      {saveButtons()}
    </>
  }

  function renderGrades() {
    return <>
      <Text style={styles.intro}>Isi jumlah siswa untuk setiap kelas. Angka ini dipakai pada grafik di halaman Siswa.</Text>
      <View style={styles.gradeGrid}>{grades.map((value, index) => <View key={index} style={styles.gradeItem}>
        <Text style={styles.label}>Kelas {index + 1}</Text>
        <TextInput accessibilityLabel={`Kelas ${index + 1}`} editable={canEdit} value={value} keyboardType="number-pad" onChangeText={next => setGrades(current => current.map((item, position) => position === index ? next : item))} style={styles.input} />
      </View>)}</View>
      {saveButtons()}
    </>
  }

  function renderRow(module: ModuleDef, index: number | null) {
    if (!content) return null
    const list = module.list!
    const statusKey = list.tuple ? '4' : 'status'
    const total = rowsOf(content, list).length
    return <>
      {list.fields.map(renderField)}
      <View style={styles.field}>
        <Text style={styles.label}>Status publikasi</Text>
        <Chips choices={statusChoices} value={values[statusKey] ?? 'published'} onChange={value => update(statusKey, value)} disabled={!canEdit} />
      </View>
      {saveButtons(index !== null && <>
        <View style={styles.inlineActions}>
          <View style={styles.flex}><Button title="↑ Naikkan" onPress={() => rowAction('up')} variant="secondary" disabled={working || index === 0} /></View>
          <View style={styles.flex}><Button title="↓ Turunkan" onPress={() => rowAction('down')} variant="secondary" disabled={working || index === total - 1} /></View>
        </View>
        <Button title={rowStatus(list, rowsOf(content, list)[index]) === 'archived' ? 'Tayangkan lagi' : 'Arsipkan'} onPress={() => rowAction('toggle')} variant="secondary" disabled={working} />
        <Button title="Hapus konten" onPress={() => rowAction('delete')} variant="danger" disabled={working} />
        <Text style={styles.help}>Naikkan dan Turunkan langsung menyimpan urutan. Arsipkan menyembunyikan konten dari website tanpa menghapusnya.</Text>
      </>)}
    </>
  }

  function renderSettings() {
    return <>
      <Text style={styles.heading}>Sumber data</Text>
      {session ? <>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Terhubung ke server</Text>
          <Text style={styles.infoText}>{session.baseUrl}</Text>
          <Text style={styles.infoText}>Masuk sebagai {session.user.name} · {roleName(session.user.role)}</Text>
          <Text style={styles.infoText}>Perubahan dari app dan CMS web memakai data yang sama. Sesi berakhir setelah delapan jam atau saat server dimulai ulang.</Text>
        </View>
        {session.user.role === 'admin' && <Button title="Manajemen Akun" onPress={() => openSection('users')} variant="secondary" />}
        <Button title={working ? 'Memuat…' : 'Muat ulang data server'} onPress={() => void reloadServer()} variant="secondary" disabled={working} />
        <Text style={styles.subheading}>Masuk kembali</Text>
        <TextInput value={username} onChangeText={setUsername} placeholder="Nama pengguna" autoCapitalize="none" autoCorrect={false} style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel="Nama pengguna" />
        <TextInput value={password} onChangeText={setPassword} placeholder="Kata sandi" secureTextEntry style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel="Kata sandi" />
        <Button title="Masuk kembali" onPress={() => void connect()} variant="secondary" disabled={working} />
        <Button title="Keluar & kembali ke mode demo" onPress={() => void disconnect()} variant="danger" disabled={working} />
      </> : <>
        <View style={styles.infoCard}><Text style={styles.infoTitle}>Data tersimpan di ponsel</Text><Text style={styles.infoText}>Mode demo dapat dipakai tanpa server. Data ini terpisah dari website publik.</Text></View>
        <Text style={styles.subheading}>Hubungkan ke CMS sekolah</Text>
        <TextInput value={serverUrl} onChangeText={setServerUrl} placeholder="http://192.168.1.5:3000" autoCapitalize="none" autoCorrect={false} keyboardType="url" style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel="Alamat server" />
        <TextInput value={username} onChangeText={setUsername} placeholder="Nama pengguna" autoCapitalize="none" autoCorrect={false} style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel="Nama pengguna" />
        <TextInput value={password} onChangeText={setPassword} placeholder="Kata sandi" secureTextEntry style={styles.input} placeholderTextColor="#9aa8bc" accessibilityLabel="Kata sandi" />
        <Text style={styles.help}>Pakai akun yang sama dengan CMS web. Jalankan server dengan SEKOLAH_HOST=0.0.0.0, lalu masukkan alamat IP Mac pada Wi-Fi yang sama.</Text>
        <Button title={working ? 'Menghubungkan…' : 'Hubungkan ke server'} onPress={() => void connect()} disabled={working} />
        <Text style={styles.subheading}>Data contoh</Text>
        <Button title="Kembalikan data awal" onPress={reset} variant="danger" disabled={working} />
        <Text style={styles.help}>Gunakan tombol ini untuk mengulang peninjauan dari konten contoh Sekolah Cakrawala Nusantara.</Text>
      </>}
      <View style={styles.infoCard}><Text style={styles.infoTitle}>Admin Sekolah · versi 0.1</Text><Text style={styles.infoText}>Modul dan tema mengikuti CMS web website sekolah.</Text></View>
    </>
  }

  function renderPage() {
    if (section === 'users') return session?.user.role === 'admin' ? <UserManagement session={session} onSelfChanged={() => void disconnect()} /> : null
    if (def) {
      if (sub?.kind === 'single') return renderSingle(def, sub.index)
      if (sub?.kind === 'grades') return renderGrades()
      if (sub?.kind === 'row') return renderRow(def, sub.index)
      return renderModule(def)
    }
    if (tab === 'dashboard') return renderDashboard()
    if (tab === 'konten') return renderOverview('Konten')
    if (tab === 'akademik') return renderOverview('Akademik')
    return renderSettings()
  }

  const pageKey = section ? `${section}:${sub ? sub.kind + ('index' in sub ? String(sub.index) : '') : 'list'}` : tab
  return <SafeAreaProvider><SafeAreaView style={styles.safeTop} edges={['top']}><StatusBar barStyle="light-content" />
    <SafeAreaView style={[styles.safe, section === null && styles.safeTabs]} edges={['bottom']}>
    <View style={styles.topbar}>
      {section && <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={back} style={styles.back}><Text style={styles.backLabel}>‹</Text></Pressable>}
      <View style={styles.topbarText}><Text style={styles.overline}>ADMIN SEKOLAH</Text><Text style={styles.pageTitle} numberOfLines={1}>{title()}</Text></View>
      <View style={[styles.modePill, online && styles.modePillOnline]}><Text style={[styles.modePillText, online && styles.modePillTextOnline]}>{online ? 'SERVER' : 'DEMO'}</Text></View>
    </View>
    {loading ? <View style={styles.center}><ActivityIndicator color={color.blue} /><Text style={styles.help}>Menyiapkan data contoh…</Text></View>
      : error ? <View style={styles.center}><Text style={styles.error}>Data lokal tidak dapat dibuka.</Text><Text style={styles.help}>{error}</Text><Button title="Kembalikan data awal" onPress={() => { resetDraft().then(next => { setContent(next); setError('') }).catch(() => Alert.alert('Gagal', 'Data tidak dapat dikembalikan.')) }} variant="secondary" /></View>
      : <ScrollView key={pageKey} keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={styles.page}>{renderPage()}</ScrollView>}
    {section === null && <View style={styles.tabs}>{([['dashboard', 'Ringkasan'], ['konten', 'Konten'], ['akademik', 'Akademik'], ['lainnya', 'Lainnya']] as [Tab, string][]).map(([key, text]) => <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: tab === key }} onPress={() => setTab(key)} style={[styles.tab, tab === key && styles.tabActive]}><Text style={[styles.tabLabel, tab === key && styles.tabLabelActive]}>{text}</Text></Pressable>)}</View>}
  </SafeAreaView></SafeAreaView></SafeAreaProvider>
}

const styles = StyleSheet.create({
  safeTop: { flex: 1, backgroundColor: color.navy },
  safe: { flex: 1, backgroundColor: color.bg },
  safeTabs: { backgroundColor: '#fff' },
  topbar: { minHeight: 74, paddingHorizontal: 20, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: color.navy },
  back: { width: 30, height: 42, justifyContent: 'center' },
  backLabel: { color: '#fff', fontSize: 34, lineHeight: 38 },
  topbarText: { flex: 1 },
  overline: { color: '#8da6ca', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  pageTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 2 },
  modePill: { backgroundColor: color.navy2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7 },
  modePillOnline: { backgroundColor: color.orange },
  modePillText: { color: '#c9d7ec', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  modePillTextOnline: { color: color.navy },
  scroll: { flex: 1, backgroundColor: color.bg },
  page: { padding: 18, paddingBottom: 45, gap: 12 },
  center: { flex: 1, backgroundColor: color.bg, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 14 },
  error: { color: color.red, fontWeight: '700', fontSize: 16, textAlign: 'center' },
  hero: { backgroundColor: color.blue, borderRadius: 18, padding: 22 },
  heroKicker: { color: '#cfe0ff', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { color: '#fff', fontSize: 24, lineHeight: 31, fontWeight: '800', marginTop: 10 },
  heroDescription: { color: '#e2ecff', fontSize: 14, lineHeight: 20, marginTop: 8 },
  modeNote: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 3 },
  modeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.muted },
  modeDotOnline: { backgroundColor: '#3aa76d' },
  modeNoteText: { flex: 1, color: color.muted, fontSize: 12 },
  heading: { color: color.ink, fontSize: 18, fontWeight: '800', marginTop: 8 },
  subheading: { color: color.ink, fontSize: 15, fontWeight: '800', marginTop: 10 },
  intro: { color: color.muted, fontSize: 14, lineHeight: 21, marginBottom: 2 },
  help: { color: color.muted, fontSize: 12, lineHeight: 18 },
  link: { color: color.blue, fontSize: 12, fontWeight: '700' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  metric: { width: '48%', flexGrow: 1, minHeight: 92, padding: 15, backgroundColor: '#fff', borderColor: color.line, borderWidth: 1, borderRadius: 14 },
  metricNumber: { color: color.blue, fontSize: 26, fontWeight: '800' },
  metricLabel: { color: color.muted, fontSize: 12, marginTop: 5 },
  actionCard: { gap: 6, backgroundColor: '#fff', borderColor: color.line, borderWidth: 1, borderRadius: 14, padding: 14 },
  listRow: { backgroundColor: '#fff', borderColor: color.line, borderWidth: 1, borderRadius: 13, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbnail: { width: 54, height: 54, borderRadius: 8, backgroundColor: color.sky },
  listBody: { flex: 1 },
  listTitle: { color: color.ink, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  listDetail: { color: color.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  badge: { backgroundColor: '#f3f4f7', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  badgeText: { color: color.muted, fontSize: 10, fontWeight: '800' },
  chevron: { color: color.blue, fontSize: 26 },
  empty: { color: color.muted, textAlign: 'center', padding: 22, lineHeight: 20 },
  button: { minHeight: 46, paddingHorizontal: 16, borderRadius: 10, backgroundColor: color.blue, alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { color: '#fff', fontSize: 14, fontWeight: '700' },
  buttonSecondary: { backgroundColor: '#fff', borderWidth: 1, borderColor: color.line },
  buttonSecondaryLabel: { color: color.blue },
  buttonDanger: { backgroundColor: '#fbecec', borderWidth: 1, borderColor: '#f0cece' },
  buttonDangerLabel: { color: color.red },
  disabled: { opacity: 0.45 },
  field: { gap: 7, marginTop: 4 },
  label: { color: color.ink, fontSize: 13, fontWeight: '700' },
  input: { minHeight: 46, paddingHorizontal: 14, borderWidth: 1, borderColor: color.line, borderRadius: 10, backgroundColor: '#fff', color: color.ink, fontSize: 15 },
  inputReadOnly: { backgroundColor: '#f3f5f9', color: color.muted },
  textarea: { minHeight: 128, paddingTop: 12, paddingBottom: 12 },
  photoBox: { width: '100%', height: 180, borderWidth: 1, borderColor: color.line, borderRadius: 12, backgroundColor: color.sky, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoPreview: { width: '100%', height: '100%' },
  inlineActions: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#fff', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18, borderWidth: 1, borderColor: color.line },
  chipActive: { backgroundColor: color.blue, borderColor: color.blue },
  chipLabel: { color: color.ink, fontSize: 12, fontWeight: '600' },
  chipLabelActive: { color: '#fff' },
  preview: { backgroundColor: '#fff', borderWidth: 1, borderColor: color.line, borderRadius: 14, padding: 15, gap: 12 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gradeItem: { width: '30%', flexGrow: 1, gap: 6 },
  infoCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: color.line, borderRadius: 14, padding: 16, gap: 8 },
  infoTitle: { color: color.ink, fontSize: 14, fontWeight: '700' },
  infoText: { color: color.muted, fontSize: 13, lineHeight: 20 },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: color.line, paddingHorizontal: 5 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 54, borderTopWidth: 3, borderTopColor: 'transparent' },
  tabActive: { borderTopColor: color.blue },
  tabLabel: { color: color.muted, fontSize: 11, fontWeight: '600' },
  tabLabelActive: { color: color.blue, fontWeight: '800' },
})
