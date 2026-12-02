import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import DashboardCard from '@/components/DashboardCard';
import { FALLING_LEAVES_CONFIG, type LeafShape } from '@/components/falling-leaves-config';
import LeafIcon from '@/components/LeafIcon';
import { AutumnColors, AutumnFonts, AutumnRadius, Breakpoints } from '@/constants/autumn';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';

const STATS = [
  { label: 'Total Leaves', value: String(FALLING_LEAVES_CONFIG.count) },
  { label: 'Season', value: 'Autumn' },
  { label: 'Status', value: 'Enjoying Life' },
];

const EXPLORE: { title: string; description: string; shape: LeafShape; color: string; tint: string }[] = [
  {
    title: 'Nature',
    description: 'Quiet forest walks and crisp morning air.',
    shape: 'oak',
    color: '#A0662F',
    tint: '#F7E9D8',
  },
  {
    title: 'Colors',
    description: 'Crimson, amber and gold in every tree.',
    shape: 'maple',
    color: AutumnColors.primary,
    tint: '#FBE4D8',
  },
  {
    title: 'Memories',
    description: 'Warm drinks, long evenings and good company.',
    shape: 'ginkgo',
    color: '#D9A21B',
    tint: '#FBF0D2',
  },
];

/** Small static landscape for the featured card, in the same palette as the intro scenery. */
function FeaturedIllustration() {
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
      <LeafIcon shape="maple" size={26} color="#D9480F" rotate={-20} style={styles.featureLeafA} />
      <LeafIcon shape="ginkgo" size={20} color="#E0A800" rotate={25} style={styles.featureLeafB} />
      <LeafIcon shape="oak" size={22} color="#B5651D" rotate={140} style={styles.featureLeafC} />
    </View>
  );
}

export default function DashboardScreen() {
  const width = useHydratedWidth();
  const isTablet = width >= Breakpoints.tablet;
  const isDesktop = width >= Breakpoints.desktop;
  const horizontalPadding = isDesktop ? 40 : isTablet ? 32 : 20;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[AutumnColors.primary, AutumnColors.accent, AutumnColors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}>
          <LeafIcon shape="maple" size={96} color="rgba(255,255,255,0.12)" stemColor="rgba(255,255,255,0.12)" rotate={20} style={styles.headerLeafLarge} />
          <LeafIcon shape="oak" size={54} color="rgba(255,255,255,0.12)" stemColor="rgba(255,255,255,0.12)" rotate={-30} style={styles.headerLeafSmall} />

          <SafeAreaView edges={['top', 'left', 'right']}>
            <View style={[styles.inner, { paddingHorizontal: horizontalPadding }]}>
              <View style={styles.headerRow}>
                <View style={styles.avatar} accessibilityLabel="Profile">
                  <Text style={styles.avatarText}>A</Text>
                </View>
                <Pressable
                  onPress={() => router.replace('/login')}
                  accessibilityRole="button"
                  hitSlop={6}
                  style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}>
                  <Text style={styles.logoutText}>Log out</Text>
                </Pressable>
              </View>

              <Text
                style={[styles.greeting, { fontSize: isTablet ? 46 : 36 }]}
                accessibilityRole="header">
                Welcome to Autumn
              </Text>
              <Text style={[styles.headerSubtitle, { fontSize: isTablet ? 22 : 19 }]}>
                Enjoy the beauty of every season.
              </Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <SafeAreaView edges={['bottom', 'left', 'right']}>
          <View style={[styles.inner, styles.body, { paddingHorizontal: horizontalPadding }]}>
            <DashboardCard style={[styles.featured, isTablet && styles.featuredWide]}>
              <View style={[styles.featuredText, isTablet && styles.featuredTextWide]}>
                <Text style={styles.featuredEyebrow}>FEATURED</Text>
                <Text style={styles.featuredTitle} accessibilityRole="header">
                  Autumn Moments
                </Text>
                <Text style={styles.featuredDescription}>
                  Slow down, enjoy the colors, and appreciate the little things.
                </Text>
              </View>
              <View style={[styles.illustrationWrap, isTablet && styles.illustrationWrapWide]}>
                <FeaturedIllustration />
              </View>
            </DashboardCard>

            <View style={styles.statsRow}>
              {STATS.map((stat) => (
                <DashboardCard key={stat.label} style={styles.statCard}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={[styles.statValue, { fontSize: isTablet ? 30 : 22 }]}>
                    {stat.value}
                  </Text>
                </DashboardCard>
              ))}
            </View>

            <Text style={styles.sectionTitle} accessibilityRole="header">
              Explore Autumn
            </Text>
            <View style={[styles.exploreGrid, isTablet && styles.exploreGridWide]}>
              {EXPLORE.map((item) => (
                <DashboardCard
                  key={item.title}
                  style={[styles.exploreCard, isTablet && styles.exploreCardWide]}>
                  <View style={[styles.exploreIcon, { backgroundColor: item.tint }]}>
                    <LeafIcon shape={item.shape} size={28} color={item.color} />
                  </View>
                  <View style={styles.exploreText}>
                    <Text style={styles.exploreTitle}>{item.title}</Text>
                    <Text style={styles.exploreDescription}>{item.description}</Text>
                  </View>
                </DashboardCard>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AutumnColors.background,
  },
  inner: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
  },
  header: {
    paddingBottom: 64,
    overflow: 'hidden',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerLeafLarge: {
    position: 'absolute',
    top: '18%',
    right: '4%',
  },
  headerLeafSmall: {
    position: 'absolute',
    bottom: '12%',
    right: '24%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AutumnRadius.pill,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: '#FFF1E2',
  },
  avatarText: {
    fontFamily: AutumnFonts.heading,
    fontSize: 24,
    color: AutumnColors.primary,
  },
  logout: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: AutumnRadius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  logoutPressed: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  greeting: {
    fontFamily: AutumnFonts.heading,
    color: '#FFFFFF',
  },
  headerSubtitle: {
    marginTop: 2,
    fontFamily: AutumnFonts.italic,
    color: 'rgba(255,255,255,0.9)',
  },
  body: {
    marginTop: -40,
    paddingBottom: 32,
  },
  featured: {
    padding: 0,
  },
  featuredWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  featuredText: {
    padding: 22,
  },
  featuredTextWide: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  featuredEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: AutumnColors.accent,
  },
  featuredTitle: {
    marginTop: 4,
    fontFamily: AutumnFonts.heading,
    fontSize: 32,
    color: AutumnColors.text,
  },
  featuredDescription: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    color: AutumnColors.muted,
  },
  illustrationWrap: {
    height: 150,
  },
  illustrationWrapWide: {
    flex: 1,
    height: 'auto',
    minHeight: 200,
  },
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
    borderRadius: AutumnRadius.pill,
    backgroundColor: '#FFF1CF',
    boxShadow: '0px 0px 30px rgba(255, 227, 163, 0.9)',
  },
  featureLeafA: {
    position: 'absolute',
    top: '18%',
    left: '14%',
  },
  featureLeafB: {
    position: 'absolute',
    top: '42%',
    left: '46%',
  },
  featureLeafC: {
    position: 'absolute',
    top: '10%',
    left: '62%',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: AutumnColors.muted,
  },
  statValue: {
    marginTop: 4,
    fontFamily: AutumnFonts.heading,
    color: AutumnColors.primary,
  },
  sectionTitle: {
    marginTop: 32,
    marginBottom: 14,
    fontFamily: AutumnFonts.heading,
    fontSize: 28,
    color: AutumnColors.text,
  },
  exploreGrid: {
    gap: 12,
  },
  exploreGridWide: {
    flexDirection: 'row',
  },
  exploreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  exploreCardWide: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 22,
  },
  exploreIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  exploreText: {
    flexShrink: 1,
  },
  exploreTitle: {
    fontFamily: AutumnFonts.heading,
    fontSize: 22,
    color: AutumnColors.text,
  },
  exploreDescription: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: AutumnColors.muted,
  },
});
