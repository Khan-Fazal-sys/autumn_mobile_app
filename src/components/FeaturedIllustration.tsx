import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import LeafIcon from './LeafIcon';

/** Small static landscape in the same palette as the intro scenery. Decorative only. */
export default function FeaturedIllustration() {
  return (
    <View style={styles.illustration} pointerEvents="none" accessibilityElementsHidden>
      <LinearGradient
        colors={['#CFD3C4', '#F1DDB4', '#F6C994']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.sun} />
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}>
        <Path
          d="M0 120C60 95 120 100 180 112C240 124 300 92 400 104V200H0Z"
          fill="#D9A877"
          fillOpacity={0.6}
        />
        <Path
          d="M0 150C55 132 120 140 180 148C240 156 300 130 400 140V200H0Z"
          fill="#B8743F"
          fillOpacity={0.7}
        />
        <Path
          d="M0 178C70 164 140 172 210 176C270 180 330 166 400 170V200H0Z"
          fill="#7A4425"
          fillOpacity={0.8}
        />
      </Svg>
      <LeafIcon shape="maple" size={26} color="#D9480F" rotate={-20} style={styles.leafA} />
      <LeafIcon shape="ginkgo" size={20} color="#E0A800" rotate={25} style={styles.leafB} />
      <LeafIcon shape="oak" size={22} color="#B5651D" rotate={140} style={styles.leafC} />
    </View>
  );
}

const styles = StyleSheet.create({
  illustration: {
    flex: 1,
    overflow: 'hidden',
  },
  sun: {
    position: 'absolute',
    top: '16%',
    right: '20%',
    width: 46,
    height: 46,
    borderRadius: 999,
    backgroundColor: '#FFF1CF',
    boxShadow: '0px 0px 30px rgba(255, 227, 163, 0.9)',
  },
  leafA: {
    position: 'absolute',
    top: '18%',
    left: '14%',
  },
  leafB: {
    position: 'absolute',
    top: '42%',
    left: '46%',
  },
  leafC: {
    position: 'absolute',
    top: '10%',
    left: '62%',
  },
});
