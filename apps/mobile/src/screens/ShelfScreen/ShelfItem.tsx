import { Image, StyleSheet, Text, View } from 'react-native'
import type { ReadingStatus, ShelfBook } from '@/app/shelf/types'
import { READING_STATUS_LABELS } from '@/app/shelf/types'
import { colors } from '@/theme'
import { StatusPicker } from './StatusPicker'

type ShelfItemProps = {
  book: ShelfBook
  onUpdateStatus: (id: string, newStatus: ReadingStatus) => void
  onRemove: (id: string) => void
}

export const ShelfItem = ({
  book,
  onUpdateStatus,
  onRemove,
}: ShelfItemProps) => {
  const { id, coverId, title, author, publishYear, status } = book

  return (
    <View style={styles.container}>
      <Cover coverId={coverId} title={title} />
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.content}>
          {author} - {publishYear}
        </Text>
      </View>
      <Text style={styles.status}>{READING_STATUS_LABELS[status]}</Text>
      <View>
        <View style={styles.buttons}>
          <StatusPicker
            title={title}
            value={status}
            onChange={newStatus => onUpdateStatus(id, newStatus)}
            onRemove={() => onRemove(id)}
          />
        </View>
      </View>
    </View>
  )
}

type CoverProps = {
  coverId: number | null
  title: string
}

const Cover = ({ coverId, title }: CoverProps) => {
  return (
    <View style={styles.cover}>
      {coverId == null ? (
        <Text style={styles.content}>N/A</Text>
      ) : (
        <Image
          accessibilityLabel={title}
          source={{
            uri: `https://covers.openlibrary.org/b/id/${coverId}-S.jpg`,
          }}
          style={styles.coverImage}
          resizeMode="cover"
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    gap: 8,
    backgroundColor: colors.itemBackground,
  },
  cover: {
    minWidth: 40,
    marginRight: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: 40,
    height: 40,
    borderRadius: 4,
  },
  details: {
    flex: 1,
    marginRight: 8,
  },
  buttons: {
    flexDirection: 'row',
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.accent,
  },
  content: {
    fontSize: 14,
    color: colors.accent,
  },
  status: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.text,
  },
})
