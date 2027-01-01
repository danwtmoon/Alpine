import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrations, schemaVersion } from '../src/storage/migrations.ts';

test('schema persists a session across database reopen and rejects invalid writes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-schema-'));
  const path = join(dir, 'alpine.db');
  let db;
  try {
    db = new DatabaseSync(path);
    db.exec('PRAGMA foreign_keys = ON; BEGIN');
    for (const migration of migrations) {
      db.exec(migration.sql);
      db.exec('PRAGMA user_version = ' + migration.version);
    }
    db.exec('COMMIT');
    db.exec("INSERT INTO resorts VALUES ('test', '1', '{}', 1)");
    db.exec("INSERT INTO sessions VALUES ('s1', 'test', 1, NULL, 'active', 1)");
    assert.throws(() => db.exec("INSERT INTO sessions VALUES ('s2', 'test', 1, NULL, 'paused', 1)"));
    assert.throws(() => db.exec("INSERT INTO session_points VALUES ('s1', 0, 1, 91, 0, NULL, NULL)"));
    assert.throws(() => db.exec("INSERT INTO session_points VALUES ('missing', 0, 1, 0, 0, NULL, NULL)"));
    db.exec("BEGIN; INSERT INTO session_points VALUES ('s1', 0, 1, 0, 0, NULL, NULL); ROLLBACK");
    assert.equal(db.prepare('SELECT count(*) AS n FROM session_points').get().n, 0);
    db.close();
    db = new DatabaseSync(path);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, schemaVersion);
    assert.equal(db.prepare('SELECT state FROM sessions WHERE id = ?').get('s1').state, 'active');
  } finally {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
