// Keep expo-sqlite and its native bindings out of the browser bundle.
import type { OfflineState } from './recovery';

export async function loadOffline(): Promise<OfflineState> {
  return { status: 'unsupported' };
}
