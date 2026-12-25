import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { listUsers, roleName, saveUser, type AdminUser, type Role, type Session, type UserInput } from './api'
import { color } from './theme'

const empty: UserInput = { name: '', username: '', role: 'editor', active: true, password: '' }

export default function UserManagement({ session, onSelfChanged }: { session: Session; onSelfChanged: () => void }) {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [editing, setEditing] = useState<AdminUser | null | undefined>(undefined)
  const [values, setValues] = useState<UserInput>(empty)
  const [working, setWorking] = useState(false)
  const [loading, setLoading] = useState(true)
  const me = session.user

  async function refresh() {
    try { setUsers(await listUsers(session)) }
    catch (cause) { Alert.alert('Gagal memuat akun', cause instanceof Error ? cause.message : 'Periksa koneksi server.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void refresh() }, [session.token])

  function edit(user: AdminUser | null) {
    setEditing(user)
    setValues(user ? { name: user.name, username: user.username, role: user.role, active: user.active, password: '' } : { ...empty })
  }

  async function save() {
    if (working) return
    setWorking(true)
    try {
      await saveUser(session, values, editing?.id)
      if (editing?.id === me.id && values.password) {
        Alert.alert('Akun diperbarui', 'Kata sandi berubah. Masuk kembali dengan kata sandi baru.')
        onSelfChanged()
        return
      }
      setEditing(undefined)
      await refresh()
      Alert.alert('Tersimpan', 'Data akun sudah diperbarui.')
    } catch (cause) { Alert.alert('Gagal menyimpan', cause instanceof Error ? cause.message : 'Periksa isian dan koneksi.') }
    finally { setWorking(false) }
  }

  const field = (label: string, key: 'name' | 'username' | 'password', secret = false) => <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput accessibilityLabel={label} value={values[key]} onChangeText={value => setValues(current => ({ ...current, [key]: value }))} secureTextEntry={secret} autoCapitalize={key === 'name' ? 'words' : 'none'} autoCorrect={false} style={styles.input} placeholderTextColor="#9aa8bc" />
  </View>
  const chip = (active: boolean, text: string, onPress: () => void, disabled = false) => <Pressable key={text} disabled={disabled} onPress={onPress} style={[styles.chip, active && styles.chipActive, disabled && styles.disabled]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{text}</Text></Pressable>

  if (editing !== undefined) {
    const self = editing?.id === me.id
    return <View style={styles.page}>
      <Text style={styles.heading}>{editing ? 'Edit akun' : 'Tambah akun'}</Text>
      {field('Nama lengkap', 'name')}
      {field('Nama pengguna', 'username')}
      <Text style={styles.label}>Peran</Text>
      <View style={styles.chips}>{(['admin', 'editor', 'viewer'] as Role[]).map(role => chip(values.role === role, roleName(role), () => setValues(current => ({ ...current, role })), self))}</View>
      <Text style={styles.help}>Administrator mengelola konten dan akun. Editor mengelola konten. Pembaca hanya melihat.</Text>
      <Text style={styles.label}>Status akun</Text>
      <View style={styles.chips}>{chip(values.active, 'Aktif', () => setValues(current => ({ ...current, active: true })), self)}{chip(!values.active, 'Nonaktif', () => setValues(current => ({ ...current, active: false })), self)}</View>
      {self && <Text style={styles.help}>Kamu tidak dapat menurunkan peran atau menonaktifkan akunmu sendiri.</Text>}
      {field(editing ? 'Kata sandi baru (opsional)' : 'Kata sandi (minimal 12 karakter)', 'password', true)}
      <Pressable accessibilityRole="button" disabled={working} onPress={() => void save()} style={[styles.primary, working && styles.disabled]}><Text style={styles.primaryText}>{working ? 'Menyimpan…' : 'Simpan akun'}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setEditing(undefined)} style={styles.secondary}><Text style={styles.secondaryText}>Batal</Text></Pressable>
    </View>
  }

  return <View style={styles.page}>
    <Text style={styles.intro}>Kelola siapa saja yang dapat masuk ke CMS sekolah. Akun tidak dihapus; nonaktifkan akun yang tidak dipakai lagi.</Text>
    <Pressable accessibilityRole="button" onPress={() => edit(null)} style={styles.primary}><Text style={styles.primaryText}>+ Tambah akun</Text></Pressable>
    {loading ? <ActivityIndicator color={color.blue} /> : users.map(user => <Pressable key={user.id} onPress={() => edit(user)} style={styles.card}>
      <View style={styles.details}>
        <Text style={styles.name}>{user.name}{user.id === me.id ? ' (kamu)' : ''}</Text>
        <Text style={styles.meta}>@{user.username} · {roleName(user.role)}</Text>
      </View>
      <View style={[styles.pill, !user.active && styles.pillOff]}><Text style={[styles.pillText, !user.active && styles.pillTextOff]}>{user.active ? 'Aktif' : 'Nonaktif'}</Text></View>
    </Pressable>)}
  </View>
}

const styles = StyleSheet.create({
  page: { gap: 12 },
  intro: { color: color.muted, fontSize: 14, lineHeight: 21 },
  heading: { color: color.ink, fontSize: 18, fontWeight: '800' },
  field: { gap: 7 },
  label: { color: color.ink, fontSize: 13, fontWeight: '700' },
  input: { minHeight: 46, paddingHorizontal: 14, borderWidth: 1, borderColor: color.line, borderRadius: 10, backgroundColor: '#fff', color: color.ink, fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: color.line },
  chipActive: { backgroundColor: color.blue, borderColor: color.blue },
  chipText: { color: color.ink, fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: '#fff' },
  help: { color: color.muted, fontSize: 12, lineHeight: 18 },
  disabled: { opacity: 0.5 },
  primary: { minHeight: 46, borderRadius: 10, backgroundColor: color.blue, alignItems: 'center', justifyContent: 'center', padding: 12 },
  primaryText: { color: '#fff', fontWeight: '700' },
  secondary: { minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: color.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  secondaryText: { color: color.blue, fontWeight: '700' },
  card: { padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 13, borderWidth: 1, borderColor: color.line },
  details: { flex: 1 },
  name: { color: color.ink, fontSize: 15, fontWeight: '700' },
  meta: { color: color.muted, fontSize: 12, marginTop: 5 },
  pill: { backgroundColor: color.sky, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  pillOff: { backgroundColor: '#f3f4f7' },
  pillText: { color: color.blue, fontSize: 11, fontWeight: '800' },
  pillTextOff: { color: color.muted },
})
