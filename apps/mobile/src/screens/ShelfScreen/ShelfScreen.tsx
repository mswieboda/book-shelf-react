import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { FilterBar } from './FilterBar'
import { ShelfList } from './ShelfList'
import type { FilterStatus, ShelfBook } from '@/app/shelf/types'
import { shelfBooks } from '@/app/shelf/fixtures'
import { filterBooks } from '@/app/shelf/util'

export function ShelfScreen() {
  const books: ShelfBook[] = shelfBooks
  const [filter, setFilter] = useState<FilterStatus>('all')

  const visibleBooks = filterBooks(books, filter)
  const resetScrollKey = filter

  return (
    <View style={styles.container}>
      <FilterBar books={books} filter={filter} onFilterChange={setFilter} />
      <ShelfList books={visibleBooks} key={resetScrollKey} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
})
