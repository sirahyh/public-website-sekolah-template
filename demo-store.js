// Ruang demo per browser. Nama pengguna hanya penanda lokal, bukan autentikasi.
(function (scope) {
 const profilesKey = 'sekolah-demo-profiles-v1'
 const activeKey = 'sekolah-demo-active-v1'
 const modeKey = 'sekolah-demo-mode-v1'
 const lifetime = 24 * 60 * 60 * 1000
 const databaseName = 'sekolah-demo-content-v1'

 function enabled() {
  if (scope.document?.documentElement?.dataset.schoolDemo === 'true' || /\.pages\.dev$/.test(scope.location?.hostname || '')) return true
  const params = new URLSearchParams(scope.location?.search || '')
  if (params.has('server')) { scope.localStorage.removeItem(modeKey); return false }
  if (params.has('demo')) scope.localStorage.setItem(modeKey, '1')
  return scope.localStorage.getItem(modeKey) === '1'
 }

 function database() {
  return new Promise((resolve, reject) => {
   if (!scope.indexedDB) return reject(Error('Browser ini tidak mendukung penyimpanan demo.'))
   const request = scope.indexedDB.open(databaseName, 1)
   request.onupgradeneeded = () => request.result.createObjectStore('content', { keyPath: 'id' })
   request.onsuccess = () => resolve(request.result)
   request.onerror = () => reject(request.error || Error('Penyimpanan demo tidak dapat dibuka.'))
  })
 }

 async function record(id, value) {
  const db = await database()
  try {
   return await new Promise((resolve, reject) => {
    const transaction = db.transaction('content', value === undefined ? 'readonly' : 'readwrite')
    const request = value === undefined ? transaction.objectStore('content').get(id) : value === null ? transaction.objectStore('content').delete(id) : transaction.objectStore('content').put({ id, content: value })
    request.onsuccess = () => { if (value === undefined) resolve(request.result?.content) }
    transaction.oncomplete = () => { if (value !== undefined) resolve() }
    const failed = () => reject(transaction.error?.name === 'QuotaExceededError' ? Error('Penyimpanan browser penuh. Kurangi ukuran foto atau reset demo.') : transaction.error || Error('Data demo tidak dapat disimpan.'))
    transaction.onerror = failed
    transaction.onabort = failed
   })
  } finally { db.close() }
 }

 function profiles() {
  let saved
  try { saved = JSON.parse(scope.localStorage.getItem(profilesKey) || '[]') } catch { saved = [] }
  if (!Array.isArray(saved)) saved = []
  const now = Date.now()
  const valid = saved.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && Number.isFinite(item.expiresAt) && item.expiresAt > now)
  if (valid.length !== saved.length) {
   scope.localStorage.setItem(profilesKey, JSON.stringify(valid))
   const validIds = new Set(valid.map(item => item.id))
   if (!validIds.has(scope.localStorage.getItem(activeKey))) scope.localStorage.removeItem(activeKey)
   for (const item of saved) if (item?.id && !validIds.has(item.id)) record(item.id, null).catch(() => {})
  }
  return valid
 }

 function currentProfile() {
  const id = scope.localStorage.getItem(activeKey)
  return profiles().find(item => item.id === id) || null
 }

 function createProfile(rawName, rawUsername) {
  const name = String(rawName || '').trim().replace(/\s+/g, ' ')
  const username = String(rawUsername || '').trim().toLowerCase()
  if (name.length < 2 || name.length > 40) throw Error('Isi nama demo antara 2 sampai 40 karakter.')
  if (!/^[a-z0-9._-]{3,24}$/.test(username)) throw Error('Nama pengguna harus 3–24 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.')
  if (profiles().some(item => item.username === username)) throw Error('Nama pengguna sudah dipakai di browser ini.')
  if (!scope.indexedDB) throw Error('Browser ini tidak mendukung penyimpanan demo.')
  const profile = { id: scope.crypto.randomUUID(), name, username, expiresAt: Date.now() + lifetime }
  scope.localStorage.setItem(profilesKey, JSON.stringify([...profiles(), profile]))
  scope.localStorage.setItem(activeKey, profile.id)
  return profile
 }

 function selectProfile(id) {
  const profile = profiles().find(item => item.id === id)
  if (!profile) throw Error('Demo ini sudah berakhir. Buat demo baru.')
  scope.localStorage.setItem(activeKey, id)
  return profile
 }

 function logout() { scope.localStorage.removeItem(activeKey) }

 async function loadContent(defaultData) {
  const profile = currentProfile()
  if (!profile) return structuredClone(defaultData)
  const saved = await record(profile.id)
  return saved && typeof saved === 'object' ? saved : structuredClone(defaultData)
 }

 async function saveContent(content) {
  const profile = currentProfile()
  if (!profile) throw Error('Mulai demo terlebih dahulu.')
  await record(profile.id, structuredClone(content))
 }

 async function resetContent() {
  const profile = currentProfile()
  if (profile) await record(profile.id, null)
 }

 async function deleteProfile(id) {
  const remaining = profiles().filter(item => item.id !== id)
  scope.localStorage.setItem(profilesKey, JSON.stringify(remaining))
  if (scope.localStorage.getItem(activeKey) === id) logout()
  await record(id, null)
 }

 scope.SchoolDemo = { enabled, profiles, currentProfile, createProfile, selectProfile, logout, loadContent, saveContent, resetContent, deleteProfile }
 if (typeof module !== 'undefined') module.exports = scope.SchoolDemo
})(typeof window !== 'undefined' ? window : globalThis)
