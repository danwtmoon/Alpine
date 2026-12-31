import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Panel, IconTile, StatusNote, type IconName } from '@/components/Panel';
import { Screen, ScreenHeader, screenText } from '@/components/Screen';
import { sampleResort } from '@/domain/sampleResort';
import { colors, radii, spacing } from '@/theme/tokens';

export default function MapScreen() {
  return (
    <Screen>
      <ScreenHeader title="Map" />
      <View style={styles.resort}>
        <View style={styles.resortText}>
          <Text style={screenText.caption}>{sampleResort.label}</Text>
          <Text style={styles.resortName}>{sampleResort.name}</Text>
          <Text style={screenText.body}>{sampleResort.region}</Text>
        </View>
        <IconTile icon="map-pin" />
      </View>
      <View style={styles.mapPanel} accessibilityLabel="Map unavailable. No resort map is loaded.">
        <View style={styles.mapSymbol} accessible={false} importantForAccessibility="no-hide-descendants">
          <Feather name="map" size={46} color={colors.accent} />
        </View>
        <Text style={styles.mapTitle} accessibilityRole="header">No resort map loaded</Text>
        <Text style={styles.mapCopy}>The next stage will add piste, lift and resort maps.</Text>
        <StatusNote centered>Map integration pending</StatusNote>
      </View>
      <Panel>
        <Text style={screenText.heading} accessibilityRole="header">Skiing sessions</Text>
        <Text style={screenText.body}>Tracking isn't available yet. No location or ski data is being collected.</Text>
        <View style={styles.links}>
          <SectionLink href="/statistics" icon="bar-chart-2" label="Statistics" />
          <SectionLink href="/activity" icon="clock" label="Activity" />
        </View>
      </Panel>
    </Screen>
  );
}

function SectionLink({ href, icon, label }: { href: '/statistics' | '/activity'; icon: IconName; label: string }) {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={'View ' + label.toLowerCase()} onPress={() => router.push(href)} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Feather name={icon} size={20} color={colors.accent} />
      <Text style={styles.linkText}>{label}</Text>
      <Feather name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  resort: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  resortText: { flex: 1, gap: spacing.xs },
  resortName: { color: colors.text, fontSize: 28, fontWeight: '700', letterSpacing: -0.6 },
  mapPanel: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    borderColor: colors.border, borderWidth: 1, borderStyle: 'dashed',
    padding: spacing.xl, minHeight: 235, alignItems: 'center', justifyContent: 'center', gap: spacing.md,
  },
  mapSymbol: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  mapTitle: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  mapCopy: { color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: 'center', maxWidth: 280 },
  links: { gap: spacing.sm, paddingTop: spacing.sm },
  link: { flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: spacing.md, backgroundColor: colors.surfaceRaised, borderRadius: radii.sm, padding: spacing.md },
  pressed: { opacity: 0.75 },
  linkText: { color: colors.text, fontSize: 16, fontWeight: '600', flex: 1 },
});
