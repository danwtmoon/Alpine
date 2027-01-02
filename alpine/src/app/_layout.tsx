import { DarkTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Screen, ScreenHeader, screenText } from '@/components/Screen';
import { OfflineProvider } from '@/components/OfflineProvider';
import { Panel } from '@/components/Panel';
import { colors, radii, spacing } from '@/theme/tokens';

const alpineTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.notice,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={alpineTheme}>
      <StatusBar style="light" />
      <OfflineProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: 'none' }} />
      </OfflineProvider>
    </ThemeProvider>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Screen>
      <ScreenHeader title="Something went wrong" subtitle="Alpine couldn't display this screen." />
      <Panel>
        <Text style={screenText.body}>Try loading the screen again.</Text>
        <Pressable accessibilityRole="button" onPress={retry} style={styles.button}>
          <Text style={styles.label}>Try again</Text>
        </Pressable>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.accent, borderRadius: radii.sm, padding: spacing.md },
  label: { color: colors.accentInk, fontWeight: '700', fontSize: 16 },
});
