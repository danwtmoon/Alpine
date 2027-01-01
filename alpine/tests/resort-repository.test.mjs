import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrations } from '../src/storage/migrations.ts';
import {
  replaceResort,
  getResort,
  InvalidResortPackError,
} from '../src/storage/resortRepository.ts';
import packJson from '../src/maps/data/tignes-val-disere.json' with { type: 'json' };

function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  for (const migration of migrations) db.exec(migration.sql);
  db.exec(`PRAGMA user_version = ${migrations.at(-1).version}`);
  return {
    db,
    connection: {
      execAsync: async (source) => db.exec(source),
      getFirstAsync: async (source, ...params) =>
        params.length
          ? db.prepare(source).get(...params) ?? null
          : db.prepare(source).get() ?? null,
      runAsync: async (source, ...params) => db.prepare(source).run(...params),
      withExclusiveTransactionAsync: async (task) => {
        db.exec('BEGIN');
        try {
          await task({
            runAsync: async (source, ...params) => db.prepare(source).run(...params),
          });
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      },
    },
  };
}

test('resort replacement persists provenance atomically and is retrievable', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-resort-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    const stored = await replaceResort(connection, packJson, 1234);
    assert.equal(stored.id, 'fr-tignes-val-disere');
    assert.equal(stored.importedAt, 1234);
    assert.match(stored.datasetVersion, /^2026-12-31T/);

    const retrieved = await getResort(connection, stored.id);
    assert.equal(retrieved?.payload.resort.name, 'Tignes–Val d’Isère');
    assert.equal(retrieved?.datasetVersion, stored.datasetVersion);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('invalid replacement preserves the previous valid resort', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-resort-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    await replaceResort(connection, packJson, 1234);
    await assert.rejects(
      replaceResort(connection, { ...packJson, source: { ...packJson.source, timestamp: null } }, 5678),
      InvalidResortPackError,
    );
    const retrieved = await getResort(connection, 'fr-tignes-val-disere');
    assert.equal(retrieved?.importedAt, 1234);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('malformed feature replacements are rejected', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-resort-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    const malformed = {
      ...packJson,
      geojson: { ...packJson.geojson, features: [null] },
    };
    await assert.rejects(
      replaceResort(connection, malformed, 5678),
      InvalidResortPackError,
    );
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('malformed geometry replacements are rejected', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-resort-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    const malformed = {
      ...packJson,
      geojson: {
        ...packJson.geojson,
        features: [
          {
            type: 'Feature',
            properties: {},
            geometry: {},
          },
        ],
      },
    };
    await assert.rejects(
      replaceResort(connection, malformed, 5678),
      InvalidResortPackError,
    );
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('corrupt stored payload is treated as unavailable instead of fabricated data', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-resort-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    db.prepare(
      'INSERT INTO resorts (id, dataset_version, payload_json, imported_at) VALUES (?, ?, ?, ?)',
    ).run('corrupt', 'bad', '{not json', 1);
    assert.equal(await getResort(connection, 'corrupt'), null);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
