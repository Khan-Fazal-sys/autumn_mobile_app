
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FallingLeaves from '@/components/FallingLeaves';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#A9C9D8', '#D9D0BC', '#F4DFB7']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <StatusBar barStyle="dark-content" />
      <FallingLeaves />

      <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
        <View style={styles.content}>
          <Text style={styles.title}>Autumn</Text>
          <Text style={styles.subtitle}>A season of change and beauty</Text>
          <View style={styles.divider} />
          <Text style={styles.description}>Let the leaves fall, and enjoy the moment.</Text>
        </View>

        <Text style={styles.footer}>AUTUMN COLLECTION · 2026</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 2,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: 'CormorantGaramond_400Regular',
    fontSize: 76,
    color: '#402A1D',
    textShadowColor: 'rgba(255,255,255,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 20,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 12,
    fontFamily: 'CormorantGaramond_400Regular',
    fontSize: 24,
    color: '#704B35',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  divider: {
    width: 70,
    height: 1,
    backgroundColor: '#9B6845',
    marginVertical: 25,
  },
  description: {
    fontFamily: 'CormorantGaramond_400Regular',
    fontSize: 21,
    color: '#704B35',
    textAlign: 'center',
  },
  footer: {
    zIndex: 2,
    paddingBottom: 8,
    paddingHorizontal: 16,
    fontFamily: 'CormorantGaramond_400Regular',
    fontSize: 10,
    letterSpacing: 2.5,
    color: '#704B35',
    textAlign: 'center',
  },
});
