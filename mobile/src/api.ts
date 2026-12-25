import type { SchoolContent } from './content'

export type Role = 'admin' | 'editor' | 'viewer'
export type AdminUser = { id: string; name: string; username: string; role: Role; active: boolean }
export type Session = { baseUrl: string; token: string; csrf: string; user: AdminUser }
export type Snapshot = { content: SchoolContent; etag: string }
export type UserInput = { name: string; username: string; role: Role; active: boolean; password: string }

export const roleName = (role: Role) => ({ admin: 'Administrator', editor: 'Editor', viewer: 'Pembaca' })[role] ?? role

export function normalizeApiUrl(raw: string): string {
  let parsed: URL
  try { parsed = new URL(raw.trim()) } catch { throw Error('Alamat server tidak valid. Contoh: http://192.168.1.5:3000') }
  const host = parsed.hostname
  const privateIpv4 = /^10\.\d+\.\d+\.\d+$/.test(host) || /^192\.168\.\d+\.\d+$/.test(host) || /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(host)
  if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) throw Error('Masukkan alamat dasar server, misalnya http://192.168.1.5:3000')
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && (privateIpv4 || host === '127.0.0.1' || host === 'localhost'))) throw Error('Gunakan HTTPS atau alamat IP jaringan lokal.')
  return parsed.origin
}

async function json(response: Response) {
  const body = await response.json().catch(() => null)
  if (response.status === 401) throw Error(body?.error || 'Sesi berakhir. Masuk kembali melalui menu Lainnya.')
  if (!response.ok) throw Error(body?.error || `Server menolak permintaan (HTTP ${response.status}).`)
  if (!body || typeof body !== 'object') throw Error('Respons server tidak valid. Periksa alamat server.')
  return body
}

const headers = (session: Session, mutation = false): Record<string, string> => ({
  Authorization: 'Bearer ' + session.token,
  ...(mutation ? { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrf } : {}),
})

export async function signIn(baseUrl: string, username: string, password: string): Promise<Session> {
  const response = await fetch(baseUrl + '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, client: 'mobile' }),
  })
  const body = await json(response)
  if (typeof body.token !== 'string' || typeof body.csrf !== 'string') throw Error('Server belum mendukung app mobile. Jalankan ulang server website-sekolah versi terbaru.')
  if (!body.user || !['admin', 'editor', 'viewer'].includes(body.user.role)) throw Error('Server tidak mengirim data akun yang valid.')
  return { baseUrl, token: body.token, csrf: body.csrf, user: body.user as AdminUser }
}

export async function signOut(session: Session): Promise<void> {
  await fetch(session.baseUrl + '/api/logout', { method: 'POST', headers: headers(session, true), body: '{}' })
}

export async function fetchContent(session: Session): Promise<Snapshot> {
  const response = await fetch(session.baseUrl + '/api/content', { headers: headers(session) })
  const content = await json(response) as SchoolContent
  return { content, etag: response.headers.get('ETag') ?? '' }
}

export async function putContent(session: Session, etag: string, content: SchoolContent): Promise<Snapshot> {
  const response = await fetch(session.baseUrl + '/api/content', {
    method: 'PUT',
    headers: { ...headers(session, true), ...(etag ? { 'If-Match': etag } : {}) },
    body: JSON.stringify(content),
  })
  if (response.status === 412) throw Error('Konten sudah diubah dari admin web atau perangkat lain. Buka Lainnya → Muat ulang data server, lalu ulangi perubahan.')
  await json(response)
  return { content, etag: response.headers.get('ETag') ?? '' }
}

/** Mengunggah foto ke assets/uploads di server dan mengembalikan path relatifnya. */
export async function uploadPhoto(session: Session, base64: string, mimeType = 'image/jpeg', name = 'foto'): Promise<string> {
  const type = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpeg'
  const response = await fetch(session.baseUrl + '/api/upload', {
    method: 'POST',
    headers: headers(session, true),
    body: JSON.stringify({ name, data: `data:image/${type};base64,${base64}` }),
  })
  const body = await json(response)
  if (typeof body.path !== 'string') throw Error('Server tidak mengirim lokasi foto.')
  return body.path
}

export async function listUsers(session: Session): Promise<AdminUser[]> {
  const response = await fetch(session.baseUrl + '/api/users', { headers: headers(session) })
  return (await json(response)).users as AdminUser[]
}

export async function saveUser(session: Session, input: UserInput, id?: string): Promise<AdminUser> {
  const response = await fetch(session.baseUrl + '/api/users' + (id ? '/' + encodeURIComponent(id) : ''), {
    method: id ? 'PUT' : 'POST',
    headers: headers(session, true),
    body: JSON.stringify(input),
  })
  return (await json(response)).user as AdminUser
}
