import type { ImageSourcePropType } from 'react-native'

// Foto contoh dibundel agar mode demo dapat berjalan tanpa server.
const samples: Record<string, ImageSourcePropType> = {
  'assets/images/basket-siswa.jpg': require('../assets/images/basket-siswa.jpg'),
  'assets/images/capaian-debat.jpg': require('../assets/images/capaian-debat.jpg'),
  'assets/images/capaian-matematika.jpg': require('../assets/images/capaian-matematika.jpg'),
  'assets/images/capaian-riset.jpg': require('../assets/images/capaian-riset.jpg'),
  'assets/images/capaian-robotik.jpg': require('../assets/images/capaian-robotik.jpg'),
  'assets/images/fasilitas-kantin.jpg': require('../assets/images/fasilitas-kantin.jpg'),
  'assets/images/fasilitas-kelas.jpg': require('../assets/images/fasilitas-kelas.jpg'),
  'assets/images/fasilitas-lapangan.jpg': require('../assets/images/fasilitas-lapangan.jpg'),
  'assets/images/fasilitas-seni.jpg': require('../assets/images/fasilitas-seni.jpg'),
  'assets/images/festival-budaya.jpg': require('../assets/images/festival-budaya.jpg'),
  'assets/images/guru-andi.jpg': require('../assets/images/guru-andi.jpg'),
  'assets/images/guru-bima.jpg': require('../assets/images/guru-bima.jpg'),
  'assets/images/guru-maya.jpg': require('../assets/images/guru-maya.jpg'),
  'assets/images/guru-ratri.jpg': require('../assets/images/guru-ratri.jpg'),
  'assets/images/hero-campus.jpg': require('../assets/images/hero-campus.jpg'),
  'assets/images/kepala-sekolah.jpg': require('../assets/images/kepala-sekolah.jpg'),
  'assets/images/lab-robotik.jpg': require('../assets/images/lab-robotik.jpg'),
  'assets/images/perpustakaan.jpg': require('../assets/images/perpustakaan.jpg'),
}

/** Foto bawaan, file lokal, atau path relatif dari server CMS (misalnya assets/uploads/...). */
export function photoSource(value: string, baseUrl = ''): ImageSourcePropType | undefined {
  if (!value) return undefined
  if (/^(file|content|data|https?):/.test(value)) return { uri: value }
  if (baseUrl) return { uri: baseUrl + '/' + value.replace(/^\/+/, '') }
  return samples[value]
}
