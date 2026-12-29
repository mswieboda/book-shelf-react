import { StyleSheet, View } from 'react-native'
import { ShelfList } from './ShelfList'
import type { ShelfBook } from '@/app/shelf/types'
import { shelfBooks } from '@/app/shelf/fixtures'

export function ShelfScreen() {
  const books: ShelfBook[] = shelfBooks

  return (
    <View style={styles.container}>
      <ShelfList books={books} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
})
