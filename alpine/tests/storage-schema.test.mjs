import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrations, schemaVersion } from '../src/storage/migrations.ts';
import {
  runMigrations,
  UnsupportedDatabaseVersionError,
} from '../src/storage/migrationRunner.ts';

function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  return {
    db,
    connection: {
      execAsync: async (source) => db.exec(source),
      getFirstAsync: async (source) => db.prepare(source).get() ?? null,
    },
  };
}

test('migrations are idempotent and preserve schema/data across reopen', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-schema-'));
  const path = join(dir, 'alpine.db');
  let first;
  let reopened;
  try {
    first = openDatabase(path);
    await runMigrations(first.connection);
    assert.equal(first.db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
    first.db.exec("INSERT INTO resorts VALUES ('test', '1', '{}', 1)");
    first.db.exec("INSERT INTO sessions VALUES ('s1', 'test', 1, NULL, 'active', 1)");
    assert.throws(() => first.db.exec("INSERT INTO sessions VALUES ('s2', 'test', 1, NULL, 'paused', 1)"));
    assert.throws(() => first.db.exec("INSERT INTO session_points VALUES ('s1', 0, 1, 91, 0, NULL, NULL)"));
    assert.throws(() => first.db.exec("INSERT INTO session_points VALUES ('missing', 0, 1, 0, 0, NULL, NULL)"));
    first.db.exec("BEGIN; INSERT INTO session_points VALUES ('s1', 0, 1, 0, 0, NULL, NULL); ROLLBACK");
    assert.equal(first.db.prepare('SELECT count(*) AS n FROM session_points').get().n, 0);

    await runMigrations(first.connection);
    first.db.close();
    first = undefined;

    reopened = openDatabase(path);
    await runMigrations(reopened.connection);
    assert.equal(reopened.db.prepare('PRAGMA user_version').get().user_version, schemaVersion);
    assert.equal(reopened.db.prepare('SELECT state FROM sessions WHERE id = ?').get('s1').state, 'active');
  } finally {
    first?.db.close();
    reopened?.db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('concurrent initialization of one connection is serialized and idempotent', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-schema-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    await Promise.all([
      runMigrations(connection),
      runMigrations(connection),
      runMigrations(connection),
    ]);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, schemaVersion);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('initialization requests across connections are serialized', async () => {
  let activeTransactions = 0;
  let maximumTransactions = 0;
  const migration = [{ version: 1, sql: 'CREATE TABLE serialized (id INTEGER);' }];
  const connection = () => ({
    execAsync: async (source) => {
      if (source === 'BEGIN EXCLUSIVE;') {
        activeTransactions += 1;
        maximumTransactions = Math.max(maximumTransactions, activeTransactions);
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      if (source === 'COMMIT;' || source === 'ROLLBACK;') {
        activeTransactions -= 1;
      }
    },
    getFirstAsync: async () => ({ user_version: 0 }),
  });

  await Promise.all([
    runMigrations(connection(), migration),
    runMigrations(connection(), migration),
  ]);
  assert.equal(maximumTransactions, 1);
});

test('failed migration rolls back schema/version and allows a later retry', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-schema-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  const failingMigrations = [
    { version: 1, sql: 'CREATE TABLE should_rollback (id INTEGER); INSERT INTO missing_table VALUES (1);' },
  ];
  try {
    await assert.rejects(runMigrations(connection, failingMigrations));
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 0);
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name = 'should_rollback'").get().n,
      0,
    );

    await runMigrations(connection);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, schemaVersion);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('newer database schemas are rejected without modification', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-schema-'));
  const path = join(dir, 'alpine.db');
  const { db, connection } = openDatabase(path);
  try {
    db.exec(`PRAGMA user_version = ${schemaVersion + 1};`);
    await assert.rejects(
      runMigrations(connection),
      UnsupportedDatabaseVersionError,
    );
    assert.equal(
      db.prepare('PRAGMA user_version').get().user_version,
      schemaVersion + 1,
    );
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name = 'resorts'").get().n,
      0,
    );
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
