import { StyleSheet, Text, FlatList } from 'react-native'
import type { ReadingStatus, ShelfBook } from '@/app/shelf/types'
import { ShelfItem } from './ShelfItem'
import { colors } from '@/theme'

type ShelfListProps = {
  books: ShelfBook[]
  onUpdateStatus: (id: string, newStatus: ReadingStatus) => void
  onRemove: (id: string) => void
}

export const ShelfList = ({
  books,
  onUpdateStatus,
  onRemove,
}: ShelfListProps) => (
  <FlatList
    data={books}
    renderItem={({ item }) => (
      <ShelfItem
        key={item.id}
        book={item}
        onUpdateStatus={onUpdateStatus}
        onRemove={onRemove}
      />
    )}
    ListEmptyComponent={<ShelfListEmpty />}
    contentContainerStyle={styles.container}
  />
)

const ShelfListEmpty = () => (
  <Text style={styles.content}>No books here...</Text>
)

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  content: { color: colors.accent, fontSize: 16, fontWeight: 'bold' },
})
