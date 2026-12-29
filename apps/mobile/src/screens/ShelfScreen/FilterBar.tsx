import { Pressable, StyleSheet, Text, View } from 'react-native'
import { FILTER_STATUS_LABELS } from '@/app/shelf/types'
import type { ShelfBook, FilterStatus } from '@/app/shelf/types'
import { filterBooks } from '@/app/shelf/util'
import { colors } from '@/theme'

type FilterBarProps = {
  books: ShelfBook[]
  filter: FilterStatus
  onFilterChange: (status: FilterStatus) => void
}

export const FilterBar = ({
  books,
  filter,
  onFilterChange,
}: FilterBarProps) => {
  const onFilterSelected = (status: FilterStatus) => {
    if (status !== filter) {
      onFilterChange(status)
    }
  }

  return (
    <View style={styles.container}>
      {Object.entries(FILTER_STATUS_LABELS).map(([status, label]) => {
        const onPress = () => onFilterSelected(status as FilterStatus)
        const count = filterBooks(books, status as FilterStatus).length
        const isActive = status === filter

        return (
          <Pressable
            style={[styles.button, isActive && styles.buttonActive]}
            onPress={onPress}
            key={status}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <ButtonText text={label} isActive={isActive} />
            <ButtonText text={`(${count})`} isActive={isActive} />
          </Pressable>
        )
      })}
    </View>
  )
}

type ButtonTextProps = {
  text: string
  isActive: boolean
}

const ButtonText = ({ text, isActive }: ButtonTextProps) => (
  <Text style={[styles.buttonText, isActive && styles.buttonTextActive]}>
    {text}
  </Text>
)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },
  button: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
  },
  buttonActive: {
    backgroundColor: colors.accentActive,
  },
  buttonText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
    color: colors.accent,
  },
  buttonTextActive: {
    color: colors.onAccentActive,
  },
})
