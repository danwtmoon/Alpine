import { Screen, ScreenHeader } from './Screen';
import { EmptyState } from './Panel';
import { placeholderContent, type PlaceholderSection } from '@/domain/sections';

const titles = { statistics: 'Statistics', navigation: 'Navigation', friends: 'Friends', activity: 'Activity' } as const;
const subtitles = {
  statistics: 'Your skiing, by session and season.',
  navigation: 'Find your way around the mountain.',
  friends: 'Stay connected on your own terms.',
  activity: 'Your skiing session history.',
} as const;

export function PlaceholderScreen({ section }: { section: PlaceholderSection }) {
  const content = placeholderContent[section];
  return (
    <Screen>
      <ScreenHeader title={titles[section]} subtitle={subtitles[section]} />
      <EmptyState {...content} />
    </Screen>
  );
}
