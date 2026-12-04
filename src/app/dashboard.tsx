import { LinearGradient } from 'expo-linear-gradient';
import { useObserve } from 'expo-observe';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AuthButton from '@/components/AuthButton';
import DashboardCard from '@/components/DashboardCard';
import FeaturedIllustration from '@/components/FeaturedIllustration';
import FormMessage from '@/components/FormMessage';
import LeafIcon from '@/components/LeafIcon';
import TextLink from '@/components/TextLink';
import { AutumnColors, AutumnFonts, AutumnRadius, Breakpoints } from '@/constants/autumn';
import EntryCard from '@/features/journal/components/EntryCard';
import MoodSummary from '@/features/journal/components/MoodSummary';
import StateView from '@/features/journal/components/StateView';
import { MOODS } from '@/features/journal/journal.constants';
import { useDashboardData } from '@/features/journal/journal.hooks';
import type { JournalStats } from '@/features/journal/journal.types';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';
import { useAuth } from '@/providers/AuthProvider';

function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function topMood(moodCounts: JournalStats['moodCounts']) {
  let best: (typeof MOODS)[number] | null = null;
  let bestCount = 0;
  for (const mood of MOODS) {
    const count = moodCounts[mood.value] ?? 0;
    if (count > bestCount) {
      best = mood;
      bestCount = count;
    }
  }
  return best;
}

export default function DashboardScreen() {
  const { markInteractive } = useObserve();
  const { user, signOut } = useAuth();
  const width = useHydratedWidth();
  const isTablet = width >= Breakpoints.tablet;
  const isDesktop = width >= Breakpoints.desktop;
  const horizontalPadding = isDesktop ? 40 : isTablet ? 32 : 20;
  const { data, error, loading, reload } = useDashboardData(user?.id ?? '');
  const logout = useAsyncAction();

  useEffect(() => {
    if (!loading) {
      markInteractive();
    }
  }, [loading, markInteractive]);

  const metadataName = user?.user_metadata?.display_name;
  const displayName =
    data?.displayName ??
    (typeof metadataName === 'string' && metadataName.trim() ? metadataName.trim() : null) ??
    user?.email?.split('@')[0] ??
    'friend';

  const now = new Date();
  const today = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const favoriteMood = data ? topMood(data.stats.moodCounts) : null;

  // Signing out flips the auth guard in the root layout, which opens Login.
  const handleLogout = () => void logout.run(signOut);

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
                <View style={styles.avatar} accessibilityLabel={`Signed in as ${displayName}`}>
                  <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
                </View>
                <Pressable
                  onPress={handleLogout}
                  disabled={logout.pending}
                  accessibilityRole="button"
                  accessibilityState={{ busy: logout.pending }}
                  hitSlop={6}
                  style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}>
                  {logout.pending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.logoutText}>Log out</Text>
                  )}
                </Pressable>
              </View>

              <Text style={styles.date}>{today}</Text>
              <Text
                style={[styles.greeting, { fontSize: isTablet ? 44 : 34 }]}
                accessibilityRole="header">
                {greetingFor(now)}, {displayName}
              </Text>
              <Text style={[styles.headerSubtitle, { fontSize: isTablet ? 22 : 19 }]}>
                Your Autumn Journal awaits.
              </Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <SafeAreaView edges={['bottom', 'left', 'right']}>
          <View style={[styles.inner, styles.body, { paddingHorizontal: horizontalPadding }]}>
            <FormMessage message={logout.error} />

            <DashboardCard style={[styles.featured, isTablet && styles.featuredWide]}>
              <View style={[styles.featuredText, isTablet && styles.featuredTextWide]}>
                <Text style={styles.featuredEyebrow}>TODAY&apos;S PAGE</Text>
                <Text style={styles.featuredTitle} accessibilityRole="header">
                  Write New Entry
                </Text>
                <Text style={styles.featuredDescription}>
                  Slow down, notice the colours, and keep the little things.
                </Text>
                <AuthButton
                  label="Write New Entry"
                  onPress={() => router.push('/journal/new')}
                  style={styles.featuredButton}
                />
              </View>
              <View style={[styles.illustrationWrap, isTablet && styles.illustrationWrapWide]}>
                <FeaturedIllustration />
              </View>
            </DashboardCard>

            {loading ? (
              <StateView kind="loading" />
            ) : error && !data ? (
              <StateView kind="error" message={error} onRetry={reload} />
            ) : data ? (
              <>
                <FormMessage message={error} />
                <View style={styles.statsRow}>
                  <DashboardCard style={styles.statCard}>
                    <Text style={styles.statLabel}>Entries</Text>
                    <Text style={[styles.statValue, { fontSize: isTablet ? 30 : 24 }]}>
                      {data.stats.totalEntries}
                    </Text>
                  </DashboardCard>
                  <Pressable
                    style={styles.statPressable}
                    onPress={() => router.push({ pathname: '/journal', params: { filter: 'favorites' } })}
                    accessibilityRole="link"
                    accessibilityLabel={`Favourites: ${data.stats.favoriteEntries}. Open favourite entries`}>
                    {({ pressed }) => (
                      <DashboardCard style={[styles.statCard, pressed && styles.pressed]}>
                        <Text style={styles.statLabel}>Favourites ›</Text>
                        <Text style={[styles.statValue, { fontSize: isTablet ? 30 : 24 }]}>
                          ★ {data.stats.favoriteEntries}
                        </Text>
                      </DashboardCard>
                    )}
                  </Pressable>
                  <DashboardCard style={styles.statCard}>
                    <Text style={styles.statLabel}>Top mood</Text>
                    <Text
                      style={[styles.statValue, { fontSize: isTablet ? 24 : 18 }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit>
                      {favoriteMood ? `${favoriteMood.emoji} ${favoriteMood.label}` : '—'}
                    </Text>
                  </DashboardCard>
                </View>

                <View style={[styles.columns, isDesktop && styles.columnsWide]}>
                  <View style={[styles.column, isDesktop && styles.columnWide]}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle} accessibilityRole="header">
                        Recent Entries
                      </Text>
                      {data.recent.length > 0 ? (
                        <TextLink label="View all" onPress={() => router.push('/journal')} />
                      ) : null}
                    </View>
                    {data.recent.length > 0 ? (
                      <View style={styles.recentList}>
                        {data.recent.map((entry) => (
                          <EntryCard key={entry.id} entry={entry} />
                        ))}
                      </View>
                    ) : (
                      <DashboardCard>
                        <Text style={styles.emptyText}>
                          No entries yet. Your first page is waiting for you.
                        </Text>
                      </DashboardCard>
                    )}
                  </View>

                  <View style={[styles.column, isDesktop && styles.columnWide]}>
                    <Text style={[styles.sectionTitle, styles.sectionHeader]} accessibilityRole="header">
                      Mood Summary
                    </Text>
                    <DashboardCard>
                      <MoodSummary moodCounts={data.stats.moodCounts} />
                    </DashboardCard>
                  </View>
                </View>
              </>
            ) : null}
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
    marginBottom: 20,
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
    minWidth: 92,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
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
  date: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.85)',
    textTransform: 'uppercase',
  },
  greeting: {
    marginTop: 4,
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
  featuredButton: {
    marginTop: 18,
    alignSelf: 'flex-start',
  },
  illustrationWrap: {
    height: 140,
  },
  illustrationWrapWide: {
    flex: 1,
    height: 'auto',
    minHeight: 220,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statPressable: {
    flex: 1,
    minWidth: 0,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
  },
  pressed: {
    opacity: 0.85,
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
  columns: {
    marginTop: 16,
    gap: 16,
  },
  columnsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  column: {
    width: '100%',
  },
  columnWide: {
    flex: 1,
    width: 'auto',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: AutumnFonts.heading,
    fontSize: 28,
    color: AutumnColors.text,
  },
  recentList: {
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: AutumnColors.muted,
  },
});
