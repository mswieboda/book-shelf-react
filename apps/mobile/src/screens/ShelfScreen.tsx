import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export function ShelfScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.content}>No books found</Text>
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
  content: { color: colors.accent, fontSize: 16, fontWeight: 'bold' },
})
