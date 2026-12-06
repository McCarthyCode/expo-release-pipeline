import { StyleSheet, Text, View } from 'react-native';

import { API_URL } from '@/lib/config';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.logo}>conduit</Text>
        <Text style={styles.tagline}>A place to share your knowledge.</Text>
      </View>
      <Text style={styles.note}>API: {API_URL}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  banner: { backgroundColor: '#5CB85C', paddingVertical: 32, alignItems: 'center' },
  logo: { color: '#fff', fontSize: 40, fontWeight: '700' },
  tagline: { color: '#fff', fontSize: 18, marginTop: 8 },
  note: { color: '#999', fontSize: 12, margin: 16 },
});
