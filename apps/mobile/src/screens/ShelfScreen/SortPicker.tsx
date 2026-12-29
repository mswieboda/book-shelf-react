import { StyleSheet, View } from 'react-native'
import { Picker } from '@react-native-picker/picker'
import { colors } from '@/theme'
import type { SortOrder } from '@/app/shelf/types'
import { SORT_LABELS, SORT_ORDERS } from '@/app/shelf/types'

type SortPickerProps = {
  value: SortOrder
  onChange: (value: SortOrder) => void
}

export const SortPicker = ({ value, onChange }: SortPickerProps) => (
  <View style={styles.wrapper}>
    <Picker
      selectedValue={value}
      onValueChange={onChange}
      style={styles.picker}
      dropdownIconColor={colors.accent}
      accessibilityLabel={`Sort books, ${SORT_LABELS[value]}`}
    >
      {SORT_ORDERS.map(sort => (
        <Picker.Item
          key={sort}
          label={`Sort: ${SORT_LABELS[sort]}`}
          value={sort}
          style={styles.item}
        />
      ))}
    </Picker>
  </View>
)

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    color: colors.accent,
    backgroundColor: colors.surface,
  },
  item: {
    color: colors.accent,
    backgroundColor: colors.surface,
    fontSize: 16,
  },
})
