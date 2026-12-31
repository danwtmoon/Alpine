/** Route names match the files in app/(tabs); no feature logic lives here. */
export const sections = [
  { route: 'index', label: 'Map', icon: 'map', title: 'Map' },
  { route: 'statistics', label: 'Statistics', icon: 'bar-chart-2', title: 'Statistics' },
  { route: 'navigation', label: 'Navigation', icon: 'navigation', title: 'Navigation' },
  { route: 'friends', label: 'Friends', icon: 'users', title: 'Friends' },
  { route: 'activity', label: 'Activity', icon: 'clock', title: 'Activity' },
] as const;

export const placeholderContent = {
  statistics: {
    heading: 'No tracked statistics yet',
    description: 'Distance, descent, speed and run summaries will appear once ski tracking and statistics are implemented.',
    status: 'Planned for Stage 5',
    icon: 'bar-chart-2',
  },
  navigation: {
    heading: 'No resort routes available',
    description: 'The map shows resort features. Piste and lift directions will become available when the routing engine is added.',
    status: 'Planned for Stage 6',
    icon: 'navigation',
  },
  friends: {
    heading: 'Location sharing is not available',
    description: 'Friend invitations and optional, session-only location sharing are planned. Alpine is not collecting or sharing your location.',
    status: 'Planned for Stage 7',
    icon: 'users',
  },
  activity: {
    heading: 'No recorded sessions',
    description: 'Your locally recorded ski sessions will appear here when storage and tracking are implemented.',
    status: 'Planned for Stages 3–5',
    icon: 'clock',
  },
} as const;

export type PlaceholderSection = keyof typeof placeholderContent;
