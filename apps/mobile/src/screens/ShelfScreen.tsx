import { StyleSheet, Text, View } from 'react-native'

export function ShelfScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Shelf</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  title: { color: 'black', fontSize: 24 },
});
