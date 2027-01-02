import type { ResortPack } from '../maps/types';
import { getResort, replaceResort } from './resortRepository.ts';
import { getUnfinishedSession, type Session } from './sessionRepository.ts';

export type OfflineState =
  | { status: 'loading' | 'unsupported' | 'error' }
  | { status: 'ready'; pack: ResortPack; session: Session | null };

type Storage = Parameters<typeof getResort>[0] & Parameters<typeof getUnfinishedSession>[0];

export async function recoverOffline(
  open: () => Promise<Storage>,
  bundled: ResortPack,
): Promise<OfflineState> {
  try {
    const db = await open();
    const cached = await getResort(db, bundled.resort.id);
    const version = bundled.source.timestamp + ':' + bundled.geojson.features.length;
    // The version alone cannot detect altered content or an unsafe licence URL.
    const current = cached?.datasetVersion === version &&
      JSON.stringify(cached.payload) === JSON.stringify(bundled);
    const resort = current ? cached : await replaceResort(db, bundled);
    const session = await getUnfinishedSession(db);
    return { status: 'ready', pack: resort.payload, session };
  } catch {
    // Keep the bundle usable. Never log session data or reset a failed database.
    return { status: 'error' };
  }
}
