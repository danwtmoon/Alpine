import type { ComponentProps, PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, spacing } from '@/theme/tokens';
import { screenText } from './Screen';

export type IconName = ComponentProps<typeof Feather>['name'];

export function Panel({ children }: PropsWithChildren) {
  return <View style={styles.panel}>{children}</View>;
}

export function IconTile({ icon }: { icon: IconName }) {
  return (
    <View style={styles.iconTile} accessible={false} importantForAccessibility="no-hide-descendants">
      <Feather name={icon} size={26} color={colors.accent} />
    </View>
  );
}

export function StatusNote({ children, centered = false }: PropsWithChildren<{ centered?: boolean }>) {
  return (
    <View style={[styles.status, centered && styles.centered]}>
      <Text style={styles.statusText}>{children}</Text>
    </View>
  );
}

export function EmptyState({
  icon, heading, description, status,
}: { icon: IconName; heading: string; description: string; status: string }) {
  return (
    <Panel>
      <IconTile icon={icon} />
      <Text style={screenText.heading} accessibilityRole="header">{heading}</Text>
      <Text style={screenText.body}>{description}</Text>
      <StatusNote>{status}</StatusNote>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.lg, padding: spacing.xl, gap: spacing.md,
  },
  iconTile: {
    backgroundColor: colors.surfaceRaised, width: 56, height: 56,
    alignItems: 'center', justifyContent: 'center', borderRadius: radii.md,
    marginBottom: spacing.xs,
  },
  status: { alignSelf: 'flex-start', backgroundColor: colors.surfaceRaised, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  centered: { alignSelf: 'center' },
  statusText: { color: colors.notice, fontSize: 13, fontWeight: '600', lineHeight: 18 },
});
