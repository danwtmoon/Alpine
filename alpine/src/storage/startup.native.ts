import { resortPack } from '../maps/resort';
import { openDatabase } from './database';
import { recoverOffline } from './recovery';

export function loadOffline() {
  return recoverOffline(openDatabase, resortPack);
}
