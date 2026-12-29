import { useRef } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { Picker } from '@react-native-picker/picker'
import { colors } from '@/theme'
import type { ReadingStatus } from '@/app/shelf/types'
import { READING_STATUSES, READING_STATUS_LABELS } from '@/app/shelf/types'

// Remove is an action, not a status, so it stays out of READING_STATUSES.
type PickerOption = ReadingStatus | 'remove'

type StatusPickerProps = {
  title: string
  value: ReadingStatus
  onChange: (value: ReadingStatus) => void
  onRemove: () => void
}

// An emoji button that opens the native picker popup. The picker itself stays
// invisible, because its dropdown is too wide for a book row.
export const StatusPicker = ({
  title,
  value,
  onChange,
  onRemove,
}: StatusPickerProps) => {
  const pickerRef = useRef<Picker<PickerOption>>(null)

  const confirmRemove = () =>
    Alert.alert(
      'Remove book?',
      `"${title}" will be removed from your shelf.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: onRemove },
      ],
      { cancelable: true },
    )

  const onSelect = (option: PickerOption) => {
    if (option === 'remove') {
      confirmRemove()
    } else {
      onChange(option)
    }
  }

  return (
    <View>
      <View
        style={styles.hidden}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
      >
        <Picker ref={pickerRef} selectedValue={value} onValueChange={onSelect}>
          {READING_STATUSES.map(status => (
            <Picker.Item
              key={status}
              label={READING_STATUS_LABELS[status]}
              value={status}
              style={styles.item}
            />
          ))}
          <Picker.Item label="❌ Remove" value="remove" style={styles.item} />
        </Picker>
      </View>
      <Pressable
        style={styles.button}
        onPress={() => pickerRef.current?.focus()}
        accessibilityRole="button"
        accessibilityLabel={`Options for ${title}`}
      >
        <Text style={styles.icon}>⋮</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  hidden: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    overflow: 'hidden',
  },
  item: {
    color: colors.accent,
    backgroundColor: colors.surface,
    fontSize: 16,
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
  icon: {
    bottom: 4,
    fontSize: 32,
    color: colors.accent,
  },
})
