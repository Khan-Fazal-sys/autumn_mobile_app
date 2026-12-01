import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

/**
 * Static background: warm sky, a low sun glow and three layers of rolling
 * hills. Drawn with SVG so it looks the same on Android, iOS and web.
 * Sizes are percentages (not measured), so web server rendering matches.
 */
export default function AutumnScenery() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['#9FC3D6', '#CFD3C4', '#F1DDB4', '#F6C994']}
        locations={[0, 0.45, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="sunGlow" cx="72%" cy="40%" r="55%" fx="72%" fy="40%">
            <Stop offset="0" stopColor="#FFF4D6" stopOpacity={0.95} />
            <Stop offset="0.1" stopColor="#FFE3A3" stopOpacity={0.7} />
            <Stop offset="0.4" stopColor="#F9C98A" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#F9C98A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx="72%" cy="40%" r="120%" fill="url(#sunGlow)" />
      </Svg>

      <View style={styles.hills}>
        <Svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
          <Path
            d="M0 90C60 60 110 70 170 85C230 100 290 55 340 60C370 63 390 72 400 78V200H0Z"
            fill="#D9A877"
            fillOpacity={0.55}
          />
          <Path
            d="M0 125C50 105 95 100 150 115C210 132 260 100 320 105C360 108 385 118 400 124V200H0Z"
            fill="#B8743F"
            fillOpacity={0.6}
          />
          <Path
            d="M0 160C55 140 120 150 180 158C240 166 300 140 360 145C380 147 392 152 400 155V200H0Z"
            fill="#7A4425"
            fillOpacity={0.75}
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hills: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    minHeight: 180,
  },
});
