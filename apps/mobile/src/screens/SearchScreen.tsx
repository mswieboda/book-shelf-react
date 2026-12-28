import { StyleSheet, Text, View } from 'react-native'
import { StaticScreenProps } from '@react-navigation/native'
import { colors } from '../theme'

type Props = StaticScreenProps<{ query?: string } | undefined>

export function SearchScreen({ route }: Props) {
  // route.params?.query is string | undefined
  return (
    <View style={styles.container}>
      <Text style={styles.content}>No search results</Text>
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
  content: { color: colors.accent, fontSize: 20, fontWeight: 'bold' },
})
