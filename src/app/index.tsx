import { router } from 'expo-router';
import { useObserve } from 'expo-observe';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useEffectEvent, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import AutumnScenery from '@/components/AutumnScenery';
import FallingLeaves from '@/components/FallingLeaves';
import { LEAF_PATHS } from '@/components/leaf-shapes';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';
import { useAuth } from '@/providers/AuthProvider';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/** How long the intro stays fully visible before handing over to the app. */
const INTRO_DURATION_MS = 5000;
const INTRO_FADE_MS = 500;

/** Fades its content up into place once on mount; with reduced motion it only fades. */
function Reveal({ delay, children }: { delay: number; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 900, easing: EASE_OUT })));
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: reducedMotion ? 0 : (1 - progress.get()) * 14 }],
  }));

  return <Animated.View style={[styles.reveal, animatedStyle]}>{children}</Animated.View>;
}

function LeafDivider() {
  return (
    <View style={styles.dividerRow}>
      <View style={styles.dividerLine} />
      <Svg width={22} height={22} viewBox="0 0 64 64">
        <Path d={LEAF_PATHS.maple.blade} fill="#B8612F" />
        <Path d={LEAF_PATHS.maple.stem} stroke="#7A3E1C" strokeWidth={3} strokeLinecap="round" />
      </Svg>
      <View style={styles.dividerLine} />
    </View>
  );
}

export default function HomeScreen() {
  const { markInteractive } = useObserve();
  const width = useHydratedWidth();
  // Scale the title with the screen: ~64pt on phones, up to 132pt on desktop.
  const titleSize = Math.min(Math.max(width * 0.18, 64), 132);
  const bodyScale = Math.min(Math.max(width / 420, 1), 1.35);
  const reducedMotion = useReducedMotion();
  const screenOpacity = useSharedValue(1);
  const { session } = useAuth();

  // Reads the latest session when the timer fires, without restarting the timer.
  const leaveIntro = useEffectEvent(() => {
    router.replace(session ? '/dashboard' : '/login');
  });

  // After 5 seconds, fade the scene out to the cream app background and replace
  // the route (Dashboard if signed in, else Login), so Back can never return to
  // the intro. Timers are cleared on unmount.
  useEffect(() => {
    const interactiveTimer = setTimeout(markInteractive, 1900);
    const fadeDuration = reducedMotion ? 0 : INTRO_FADE_MS;
    const fadeTimer = setTimeout(() => {
      screenOpacity.set(withTiming(0, { duration: fadeDuration, easing: Easing.out(Easing.quad) }));
    }, INTRO_DURATION_MS);
    const navigateTimer = setTimeout(leaveIntro, INTRO_DURATION_MS + fadeDuration);

    return () => {
      clearTimeout(interactiveTimer);
      clearTimeout(fadeTimer);
      clearTimeout(navigateTimer);
      cancelAnimation(screenOpacity);
    };
  }, [markInteractive, reducedMotion, screenOpacity]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: screenOpacity.get() }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.container, fadeStyle]}>
        <StatusBar style="dark" />
        <AutumnScenery />
        <FallingLeaves />

        <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
          <View style={styles.content}>
            <Reveal delay={100}>
              <Text style={[styles.eyebrow, { fontSize: 13 * bodyScale }]}>THE SEASON OF</Text>
            </Reveal>
            <Reveal delay={250}>
              <Text style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.05 }]}>
                Autumn
              </Text>
            </Reveal>
            <Reveal delay={450}>
              <Text style={[styles.subtitle, { fontSize: 24 * bodyScale }]}>
                A season of change and beauty
              </Text>
            </Reveal>
            <Reveal delay={600}>
              <LeafDivider />
            </Reveal>
            <Reveal delay={750}>
              <Text style={[styles.description, { fontSize: 20 * bodyScale }]}>
                Let the leaves fall, and enjoy the moment.
              </Text>
            </Reveal>
          </View>

          <Reveal delay={1000}>
            <Text style={styles.footer}>AUTUMN COLLECTION · 2026</Text>
          </Reveal>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  reveal: {
    alignItems: 'center',
  },
  root: {
    flex: 1,
    backgroundColor: '#FFF8EF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F1DDB4',
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    zIndex: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 60,
  },
  eyebrow: {
    fontFamily: 'CormorantGaramond_600SemiBold',
    letterSpacing: 6,
    color: '#8A5634',
    marginBottom: 4,
    textAlign: 'center',
  },
  title: {
    fontFamily: 'CormorantGaramond_400Regular',
    color: '#3B2417',
    textShadowColor: 'rgba(255, 244, 220, 0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 24,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    fontFamily: 'CormorantGaramond_400Regular_Italic',
    color: '#6A4430',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 22,
  },
  dividerLine: {
    width: 48,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: '#9B6845',
    opacity: 0.7,
  },
  description: {
    fontFamily: 'CormorantGaramond_400Regular',
    color: '#5E3C29',
    textAlign: 'center',
    maxWidth: 520,
  },
  footer: {
    paddingBottom: 10,
    paddingHorizontal: 16,
    fontFamily: 'CormorantGaramond_600SemiBold',
    fontSize: 11,
    letterSpacing: 3,
    color: '#FBEBD3',
    textAlign: 'center',
  },
});
