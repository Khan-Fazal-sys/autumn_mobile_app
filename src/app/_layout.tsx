import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { CormorantGaramond_400Regular } from '@expo-google-fonts/cormorant-garamond/400Regular';
import { CormorantGaramond_400Regular_Italic } from '@expo-google-fonts/cormorant-garamond/400Regular_Italic';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';

import { AuthProvider, useAuth } from '@/providers/AuthProvider';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_600SemiBold,
  });

  if (fontError) {
    throw fontError;
  }

  return (
    <AuthProvider>
      <RootNavigator fontsReady={fontsLoaded} />
    </AuthProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { session, isLoading } = useAuth();
  const ready = fontsReady && !isLoading;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  // Wait for the stored session before mounting routes, so a refresh on a
  // protected page (e.g. /journal) stays there instead of bouncing to Login.
  // The server render and the first client render both take this branch.
  if (!ready) {
    return null;
  }

  const signedIn = !!session;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: '#FFF8EF' },
      }}>
      {/* Always reachable: the intro, and the page a password reset link opens. */}
      <Stack.Screen name="index" />
      <Stack.Screen name="reset-password" />

      <Stack.Protected guard={!signedIn} redirectTo="/dashboard">
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn} redirectTo="/login">
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="journal/index" />
        <Stack.Screen name="journal/new" />
        <Stack.Screen name="journal/[id]" />
        <Stack.Screen name="journal/edit/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
