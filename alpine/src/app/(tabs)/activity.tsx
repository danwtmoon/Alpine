import StorageCheck from '@/components/StorageCheck';
import { useOffline } from '@/components/OfflineProvider';
import { EmptyState } from '@/components/Panel';
import { Screen, ScreenHeader } from '@/components/Screen';

export default function ActivityScreen() {
  const { state } = useOffline();
  const session = state.status === 'ready' ? state.session : null;
  const heading = {
    loading: 'Checking local storage…',
    unsupported: 'Session storage unavailable',
    error: 'Could not check sessions',
    ready: session ? 'Recovered ' + session.state + ' session' : 'No unfinished session',
  }[state.status];
  return (
    <Screen>
      <ScreenHeader title="Activity" subtitle="Your skiing sessions." />
      <EmptyState icon="clock" heading={heading}
        description={state.status === 'error' ? 'Retry local storage from the Map tab.'
          : state.status === 'unsupported' ? 'Use the native app to access local sessions.'
          : 'Session history is not available yet.'}
        status="Tracking is off" />
      {__DEV__ && state.status === "ready" && <StorageCheck />}
    </Screen>
  );
}
