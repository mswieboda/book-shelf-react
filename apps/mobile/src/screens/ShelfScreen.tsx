import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export function ShelfScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Shelf</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: { color: colors.accent, fontSize: 20, fontWeight: 'bold' },
})
