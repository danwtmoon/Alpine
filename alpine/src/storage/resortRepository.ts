import type { ResortPack } from '../maps/types';

type ResortConnection = {
  execAsync(source: string): Promise<void>;
  getFirstAsync<T>(source: string, ...params: unknown[]): Promise<T | null>;
  runAsync(source: string, ...params: unknown[]): Promise<unknown>;
  withExclusiveTransactionAsync(
    task: (transaction: {
      runAsync(source: string, ...params: unknown[]): Promise<unknown>;
    }) => Promise<void>,
  ): Promise<void>;
};

export type StoredResort = {
  id: string;
  datasetVersion: string;
  payload: ResortPack;
  importedAt: number;
};

export class InvalidResortPackError extends Error {
  constructor(reason: string) {
    super(`Invalid resort pack: ${reason}`);
    this.name = 'InvalidResortPackError';
  }
}

function isCoordinate(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    Number.isFinite(value[0]) &&
    typeof value[1] === 'number' &&
    Number.isFinite(value[1]) &&
    value[0] >= -180 &&
    value[0] <= 180 &&
    value[1] >= -90 &&
    value[1] <= 90
  );
}

function isCoordinateArray(value: unknown, depth: number): boolean {
  if (!Array.isArray(value) || value.length === 0) return false;
  if (depth === 1) return value.every(isCoordinate);
  return value.every((item) => isCoordinateArray(item, depth - 1));
}

function isValidGeometry(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const geometry = value as { type?: unknown; coordinates?: unknown; geometries?: unknown };
  switch (geometry.type) {
    case 'Point':
      return isCoordinate(geometry.coordinates);
    case 'MultiPoint':
    case 'LineString':
      return isCoordinateArray(geometry.coordinates, 1);
    case 'MultiLineString':
    case 'Polygon':
      return isCoordinateArray(geometry.coordinates, 2);
    case 'MultiPolygon':
      return isCoordinateArray(geometry.coordinates, 3);
    case 'GeometryCollection':
      return (
        Array.isArray(geometry.geometries) &&
        geometry.geometries.length > 0 &&
        geometry.geometries.every(isValidGeometry)
      );
    default:
      return false;
  }
}

export function validateResortPack(value: unknown): asserts value is ResortPack {
  if (!value || typeof value !== 'object') {
    throw new InvalidResortPackError('pack must be an object');
  }
  const pack = value as Partial<ResortPack>;
  if (pack.schemaVersion !== 1) {
    throw new InvalidResortPackError('unsupported schemaVersion');
  }
  if (
    !pack.resort ||
    typeof pack.resort.id !== 'string' ||
    !pack.resort.id.trim() ||
    typeof pack.resort.name !== 'string' ||
    !pack.resort.name.trim() ||
    typeof pack.resort.country !== 'string' ||
    typeof pack.resort.region !== 'string' ||
    typeof pack.resort.difficultyConvention !== 'string'
  ) {
    throw new InvalidResortPackError('resort metadata is incomplete');
  }
  if (
    !pack.source ||
    typeof pack.source.name !== 'string' ||
    !pack.source.name.trim() ||
    typeof pack.source.license !== 'string' ||
    !pack.source.license.trim() ||
    typeof pack.source.licenseUrl !== 'string' ||
    typeof pack.source.sourceUrl !== 'string'
  ) {
    throw new InvalidResortPackError('source provenance is required');
  }
  if (
    typeof pack.source.timestamp !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T/.test(pack.source.timestamp) ||
    !Number.isFinite(Date.parse(pack.source.timestamp))
  ) {
    throw new InvalidResortPackError('dated source.timestamp is required');
  }
  if (!pack.geojson || pack.geojson.type !== 'FeatureCollection' || !Array.isArray(pack.geojson.features)) {
    throw new InvalidResortPackError('GeoJSON FeatureCollection is required');
  }
  if (!pack.geojson.features.length) {
    throw new InvalidResortPackError('FeatureCollection must not be empty');
  }
  for (const feature of pack.geojson.features) {
    if (
      !feature ||
      typeof feature !== 'object' ||
      feature.type !== 'Feature' ||
      !feature.geometry ||
      typeof feature.geometry !== 'object' ||
      !isValidGeometry(feature.geometry) ||
      typeof feature.properties !== 'object' ||
      feature.properties === null
    ) {
      throw new InvalidResortPackError('GeoJSON features must contain geometry and properties');
    }
  }
}

export async function replaceResort(
  database: ResortConnection,
  pack: unknown,
  importedAt = Date.now(),
): Promise<StoredResort> {
  validateResortPack(pack);
  if (!Number.isSafeInteger(importedAt) || importedAt < 0) {
    throw new InvalidResortPackError('importedAt must be a non-negative integer');
  }

  const payload = JSON.stringify(pack);
  const datasetVersion =
    `${pack.source.timestamp}:${pack.geojson.features.length}`;

  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync(
      `INSERT INTO resorts (id, dataset_version, payload_json, imported_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         dataset_version = excluded.dataset_version,
         payload_json = excluded.payload_json,
         imported_at = excluded.imported_at`,
      pack.resort.id,
      datasetVersion,
      payload,
      importedAt,
    );
  });

  return {
    id: pack.resort.id,
    datasetVersion,
    payload: pack,
    importedAt,
  };
}

export async function getResort(
  database: ResortConnection,
  id: string,
): Promise<StoredResort | null> {
  const row = await database.getFirstAsync<{
    id: string;
    dataset_version: string;
    payload_json: string;
    imported_at: number;
  }>(
    'SELECT id, dataset_version, payload_json, imported_at FROM resorts WHERE id = ?',
    id,
  );
  if (!row) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(row.payload_json);
  } catch {
    return null;
  }
  try {
    validateResortPack(payload);
  } catch {
    return null;
  }
  return {
    id: row.id,
    datasetVersion: row.dataset_version,
    payload,
    importedAt: row.imported_at,
  };
}
