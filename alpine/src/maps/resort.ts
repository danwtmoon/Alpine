import packJson from './data/tignes-val-disere.json';
import type { ResortPack } from './types';

export const resortPack = packJson as unknown as ResortPack;
export const hasResortData = Boolean(resortPack.source.timestamp && resortPack.geojson.features.length);
