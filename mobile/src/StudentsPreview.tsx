import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { color } from './theme'

const number = (value: number) => new Intl.NumberFormat('id-ID').format(value)

/** Pratinjau infografis siswa: perbandingan jenis kelamin dan jumlah per kelas. */
export default function StudentsPreview({ girls, boys, grades }: { girls: number; boys: number; grades: number[] }) {
  const total = girls + boys
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const girlsLength = total ? girls / total * circumference : 0
  const max = Math.max(...grades, 1)
  return <View style={styles.wrap}>
    <View style={styles.genderRow}>
      <View style={styles.donut}>
        <Svg width={120} height={120} viewBox="0 0 120 120">
          <Circle cx={60} cy={60} r={radius} fill="none" stroke={color.sky} strokeWidth={16} />
          <Circle cx={60} cy={60} r={radius} fill="none" stroke={color.blue} strokeWidth={16} strokeDasharray={`${circumference - girlsLength} ${girlsLength}`} rotation={-90} originX={60} originY={60} />
          <Circle cx={60} cy={60} r={radius} fill="none" stroke={color.orange} strokeWidth={16} strokeDasharray={`${girlsLength} ${circumference - girlsLength}`} strokeDashoffset={-(circumference - girlsLength)} rotation={-90} originX={60} originY={60} />
        </Svg>
        <View style={styles.donutCenter}><Text style={styles.total}>{number(total)}</Text><Text style={styles.caption}>siswa</Text></View>
      </View>
      <View style={styles.legend}>
        <View style={styles.legendRow}><View style={[styles.dot, { backgroundColor: color.orange }]} /><Text style={styles.legendLabel}>Perempuan</Text><Text style={styles.legendValue}>{number(girls)}</Text></View>
        <View style={styles.legendRow}><View style={[styles.dot, { backgroundColor: color.blue }]} /><Text style={styles.legendLabel}>Laki-laki</Text><Text style={styles.legendValue}>{number(boys)}</Text></View>
      </View>
    </View>
    <View style={styles.bars}>{grades.map((value, index) => <View key={index} style={styles.barItem}>
      <View style={styles.track}><View style={[styles.bar, { height: `${Math.max(value / max * 100, value > 0 ? 4 : 0)}%` }]} /></View>
      <Text style={styles.barLabel}>{index + 1}</Text>
    </View>)}</View>
    <Text style={styles.caption}>Jumlah siswa per kelas (1–12): {number(grades.reduce((sum, value) => sum + value, 0))} siswa</Text>
  </View>
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  genderRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  donut: { width: 120, height: 120 },
  donutCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  total: { color: color.ink, fontSize: 18, fontWeight: '800' },
  caption: { color: color.muted, fontSize: 12 },
  legend: { flex: 1, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, color: color.ink, fontSize: 13 },
  legendValue: { color: color.ink, fontSize: 13, fontWeight: '700' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 110 },
  barItem: { flex: 1, alignItems: 'center', gap: 4, height: '100%' },
  track: { flex: 1, width: '100%', justifyContent: 'flex-end', backgroundColor: '#f1f5fb', borderRadius: 4, overflow: 'hidden' },
  bar: { width: '100%', backgroundColor: color.blue, borderRadius: 4 },
  barLabel: { color: color.muted, fontSize: 10 },
})
