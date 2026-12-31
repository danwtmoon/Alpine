import type { FeatureCollection, Geometry } from 'geojson';

export type MapKind = 'piste' | 'lift' | 'marker' | 'area' | 'context';
export type MapProperties = {
  id: string;
  osmId: string;
  kind: MapKind;
  subtype: string;
  name: string;
  lengthM?: number;
  elevationM?: number;
  approximate?: boolean;
  grooming?: string;
  reference?: string;
};
export type ResortPack = {
  schemaVersion: 1;
  resort: {
    id: string; name: string; country: string; region: string;
    difficultyConvention: string;
    bounds: [number, number, number, number];
    viewBounds: [number, number, number, number];
  };
  source: {
    name: string; license: string; licenseUrl: string;
    timestamp: string | null; coverage: string; sourceUrl: string;
  };
  counts: Record<string, number>;
  geojson: FeatureCollection<Geometry, MapProperties>;
};

export const difficultyColors = {
  novice: '#39D98A', easy: '#4BA7FF', intermediate: '#FF6868', advanced: '#E7ECF3',
  expert: '#C9A9FF', freeride: '#FFB86F', extreme: '#C9A9FF', unknown: '#9CA9B6',
};
