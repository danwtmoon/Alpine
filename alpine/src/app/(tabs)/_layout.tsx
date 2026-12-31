import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';
import { sections } from '@/domain/sections';
import { colors } from '@/theme/tokens';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {sections.map((section) => (
        <Tabs.Screen
          key={section.route}
          name={section.route}
          options={{
            title: section.label,
            tabBarAccessibilityLabel: section.label,
            tabBarButtonTestID: 'tab-' + section.route,
            tabBarIcon: ({ focused, size }) => <Feather name={section.icon} color={focused ? colors.accent : colors.muted} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface, borderTopColor: colors.border,
    ...Platform.select({ web: { height: 60, paddingBottom: 6 }, default: {} }),
  },
  label: { fontSize: 11, fontWeight: '600' },
});
