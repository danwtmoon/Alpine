import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typeScale } from '@/theme/tokens';

export function Screen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        automaticallyAdjustContentInsets={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.brand} accessibilityLabel="Alpine">ALPINE</Text>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export const screenText = StyleSheet.create({
  heading: { color: colors.text, fontSize: typeScale.heading, fontWeight: '700', lineHeight: 28 },
  body: { color: colors.muted, fontSize: typeScale.body, lineHeight: 24 },
  caption: { color: colors.muted, fontSize: typeScale.caption, lineHeight: 19 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  column: { width: '100%', maxWidth: 580, alignSelf: 'center', gap: spacing.xl },
  header: { gap: spacing.sm },
  brand: { color: colors.accent, fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 3 },
  title: { color: colors.text, fontSize: typeScale.title, lineHeight: 43, fontWeight: '800', letterSpacing: -1.2 },
  subtitle: { color: colors.muted, fontSize: typeScale.body, lineHeight: 23 },
});
