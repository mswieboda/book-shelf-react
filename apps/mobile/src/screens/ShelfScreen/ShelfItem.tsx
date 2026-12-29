import { Image, StyleSheet, Text, View } from 'react-native'
import type { ShelfBook } from '@/app/shelf/types'
import { colors } from '@/theme'

type ShelfItemProps = {
  book: ShelfBook
  // onUpdateStatus: (id: string, newStatus: ReadingStatus) => void
  // onRemove: (id: string) => void
}

export const ShelfItem = ({
  book,
}: // onUpdateStatus,
// onRemove,
ShelfItemProps) => {
  const { coverId, title, author, publishYear } = book

  return (
    <View style={styles.container}>
      <Cover coverId={coverId} title={title} />
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.content}>
          {author} - {publishYear}
        </Text>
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
    backgroundColor: colors.itemBackground,
  },
  cover: {
    minWidth: 40,
    marginRight: 16,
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
  },
  title: { color: colors.accent, fontSize: 20, fontWeight: 'bold' },
  content: { color: colors.accent, fontSize: 16, fontWeight: 'bold' },
})
