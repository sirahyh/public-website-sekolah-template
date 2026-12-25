import AsyncStorage from '@react-native-async-storage/async-storage'
import { File, Paths } from 'expo-file-system'
import type { SchoolContent } from './content'
import demo from './demo.json'

const key = 'admin-sekolah-mobile-demo-v1'
const serverKey = 'admin-sekolah-mobile-server-url-v1'
const usernameKey = 'admin-sekolah-mobile-username-v1'
const initial = () => JSON.parse(JSON.stringify(demo)) as SchoolContent

export const loadServerUrl = () => AsyncStorage.getItem(serverKey)
export const saveServerUrl = (url: string) => AsyncStorage.setItem(serverKey, url)
export const loadUsername = () => AsyncStorage.getItem(usernameKey)
export const saveUsername = (username: string) => AsyncStorage.setItem(usernameKey, username)

export async function loadDraft(): Promise<SchoolContent> {
  const saved = await AsyncStorage.getItem(key)
  return saved ? JSON.parse(saved) as SchoolContent : initial()
}

export async function saveDraft(content: SchoolContent): Promise<SchoolContent> {
  await AsyncStorage.setItem(key, JSON.stringify(content))
  return content
}

export async function resetDraft(): Promise<SchoolContent> {
  await AsyncStorage.removeItem(key)
  return initial()
}

/** Menyalin foto pilihan ke folder app agar tetap ada setelah galeri ponsel berubah. */
export async function keepPhoto(uri: string, mimeType?: string): Promise<string> {
  const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'
  const target = new File(Paths.document, `sekolah-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`)
  await new File(uri).copy(target)
  return target.uri
}
