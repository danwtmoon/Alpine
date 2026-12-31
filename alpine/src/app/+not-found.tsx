import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Screen, ScreenHeader } from '@/components/Screen';
import { Panel } from '@/components/Panel';
import { colors, spacing } from '@/theme/tokens';

export default function NotFoundScreen() {
  return (
    <Screen>
      <ScreenHeader title="Page not found" subtitle="This section doesn't exist in Alpine." />
      <Panel>
        <Link href="/" style={styles.link}><Text>Return to map</Text></Link>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.accent, fontSize: 16, fontWeight: '700', paddingVertical: spacing.md },
});
