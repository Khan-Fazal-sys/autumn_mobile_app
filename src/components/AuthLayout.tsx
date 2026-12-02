import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AutumnColors,
  AutumnFonts,
  AutumnRadius,
  AutumnShadows,
  Breakpoints,
} from '@/constants/autumn';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';
import { useAuth } from '@/providers/AuthProvider';

import FormMessage from './FormMessage';

import LeafIcon from './LeafIcon';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Cream background, leaf accents and a centred card shared by the auth screens. */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const width = useHydratedWidth();
  const isWide = width >= Breakpoints.tablet;
  const { configError } = useAuth();

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {/* Corner decorations, placed with percentages so the server render matches. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LeafIcon shape="maple" size={64} color="#F3C9A6" rotate={-24} style={styles.leafTopLeft} />
        <LeafIcon shape="ginkgo" size={44} color="#F6DDB0" rotate={18} style={styles.leafTopRight} />
        <LeafIcon shape="oak" size={56} color="#F1D2B6" rotate={160} style={styles.leafBottomRight} />
        <LeafIcon shape="birch" size={36} color="#F4D9BF" rotate={-140} style={styles.leafBottomLeft} />
      </View>

      <SafeAreaView style={styles.flex} edges={['top', 'right', 'bottom', 'left']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'web' ? undefined : 'padding'}>
          <ScrollView
            contentContainerStyle={[
              styles.scroll,
              isWide ? styles.scrollWide : styles.scrollCompact,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.brand}>
              <LeafIcon shape="maple" size={26} color={AutumnColors.primary} />
              <Text style={styles.brandText} accessibilityRole="header">
                Autumn
              </Text>
            </View>

            <View style={[styles.card, isWide ? styles.cardWide : styles.cardCompact]}>
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
              <FormMessage
                tone="info"
                message={configError ? `Supabase is not configured yet. ${configError}` : null}
              />
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AutumnColors.background,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollCompact: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  scrollWide: {
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  brandText: {
    fontFamily: AutumnFonts.heading,
    fontSize: 30,
    color: AutumnColors.text,
    letterSpacing: 1,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    borderRadius: AutumnRadius.card,
    backgroundColor: AutumnColors.card,
    boxShadow: AutumnShadows.card,
  },
  cardCompact: {
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  cardWide: {
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  title: {
    fontFamily: AutumnFonts.heading,
    fontSize: 36,
    lineHeight: 42,
    color: AutumnColors.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 28,
    fontFamily: AutumnFonts.italic,
    fontSize: 19,
    color: AutumnColors.muted,
    textAlign: 'center',
  },
  leafTopLeft: {
    position: 'absolute',
    top: '6%',
    left: '6%',
  },
  leafTopRight: {
    position: 'absolute',
    top: '12%',
    right: '8%',
  },
  leafBottomRight: {
    position: 'absolute',
    bottom: '8%',
    right: '6%',
  },
  leafBottomLeft: {
    position: 'absolute',
    bottom: '14%',
    left: '9%',
  },
});
