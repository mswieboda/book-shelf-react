import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { FilterBar } from './FilterBar'
import { ShelfList } from './ShelfList'
import { SortPicker } from './SortPicker'
import type { FilterStatus, ShelfBook, SortOrder } from '@/app/shelf/types'
import { shelfBooks } from '@/app/shelf/fixtures'
import { filterBooks, sortBooks } from '@/app/shelf/util'

export function ShelfScreen() {
  const books: ShelfBook[] = shelfBooks
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [sort, setSort] = useState<SortOrder>('newest')

  const visibleBooks = sortBooks(filterBooks(books, filter), sort)
  const resetScrollKey = `${filter}-${sort}`

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        <FilterBar books={books} filter={filter} onFilterChange={setFilter} />
        <SortPicker value={sort} onChange={setSort} />
      </View>
      <ShelfList books={visibleBooks} key={resetScrollKey} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
  bar: {
    gap: 8,
    marginBottom: 8,
  },
})
