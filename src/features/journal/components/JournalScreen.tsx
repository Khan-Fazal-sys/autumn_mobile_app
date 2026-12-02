import { router, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AutumnColors, AutumnFonts, Breakpoints } from '@/constants/autumn';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';

/** Back to the previous screen, or to `fallback` after a refresh / deep link. */
export function goBack(fallback: Href = '/dashboard') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

interface JournalScreenProps {
  title: string;
  children: ReactNode;
  backTo?: Href;
  /** Optional control shown at the right of the header (e.g. a favourite toggle). */
  headerRight?: ReactNode;
  /** Set false when the content brings its own list (FlatList). */
  scroll?: boolean;
}

/** Page shell for the journal screens: safe areas, header, keyboard handling and a readable width. */
export default function JournalScreen({
  title,
  children,
  backTo = '/dashboard',
  headerRight,
  scroll = true,
}: JournalScreenProps) {
  const width = useHydratedWidth();
  const paddingHorizontal = width >= Breakpoints.tablet ? 32 : 20;

  const header = (
    <View style={[styles.header, { paddingHorizontal }]}>
      <Pressable
        onPress={() => goBack(backTo)}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={10}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.headerRight}>{headerRight}</View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        <View style={styles.column}>{header}</View>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'web' ? undefined : 'padding'}>
          {scroll ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}>
              <SafeAreaView edges={['bottom']} style={[styles.column, { paddingHorizontal }]}>
                {children}
              </SafeAreaView>
            </ScrollView>
          ) : (
            <View style={[styles.flex, styles.column, { paddingHorizontal }]}>{children}</View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AutumnColors.background,
  },
  flex: {
    flex: 1,
  },
  column: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    paddingBottom: 12,
  },
  back: {
    minHeight: 44,
    justifyContent: 'center',
    paddingRight: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
  title: {
    flex: 1,
    fontFamily: AutumnFonts.heading,
    fontSize: 26,
    color: AutumnColors.text,
  },
  headerRight: {
    minWidth: 44,
    alignItems: 'flex-end',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 8,
    paddingBottom: 32,
  },
});
