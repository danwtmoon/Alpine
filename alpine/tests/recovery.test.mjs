import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runMigrations } from '../src/storage/migrationRunner.ts';
import { recoverOffline } from '../src/storage/recovery.ts';
import { loadOffline } from '../src/storage/startup.ts';
import { startSession, transitionSession } from '../src/storage/sessionRepository.ts';
import pack from '../src/maps/data/tignes-val-disere.json' with { type: 'json' };

test('offline startup seeds once, restores sessions across reopen and repairs corrupt cache', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'alpine-recovery-'));
  const path = join(dir, 'local.db');
  let raw;
  t.after(() => {
    if (raw?.isOpen) raw.close();
    rmSync(dir, { recursive: true });
  });
  async function open() {
    raw = new DatabaseSync(path);
    raw.exec('PRAGMA foreign_keys=ON');
    const db = {
      execAsync: async sql => raw.exec(sql),
      getFirstAsync: async (sql, ...args) => raw.prepare(sql).get(...args) ?? null,
      runAsync: async (sql, ...args) => raw.prepare(sql).run(...args),
      async withExclusiveTransactionAsync(task) {
        raw.exec('BEGIN IMMEDIATE');
        try { await task(db); raw.exec('COMMIT'); }
        catch (error) { raw.exec('ROLLBACK'); throw error; }
      },
    };
    await runMigrations(db);
    return db;
  }
  const db = await open();
  const first = await recoverOffline(async () => db, pack);
  assert.equal(first.status, 'ready');
  assert.equal(first.session, null);
  await startSession(db, 'test', pack.resort.id, 1);
  raw.close();

  const reopened = await open();
  raw.exec('PRAGMA query_only=ON');
  const active = await recoverOffline(async () => reopened, pack);
  assert.equal(active.session.state, 'active');
  assert.deepEqual(active.pack, pack);
  raw.exec('PRAGMA query_only=OFF');
  await transitionSession(reopened, 'test', 'paused', 2);
  raw.exec("UPDATE resorts SET payload_json='{}'");
  raw.close();
  const recovered = await recoverOffline(open, pack);
  assert.equal(recovered.session.state, 'paused');
  assert.equal(recovered.session.id, 'test');
  assert.deepEqual(recovered.pack, pack);
  assert.equal(raw.prepare('PRAGMA foreign_key_check').get(), undefined);
});

test('web fallback and storage failures disclose no underlying error', async () => {
  assert.deepEqual(await loadOffline(), { status: 'unsupported' });
  const fail = async () => { throw new Error('private details'); };
  assert.deepEqual(await recoverOffline(fail, pack), { status: 'error' });
  assert.deepEqual(await recoverOffline(async () => ({ getFirstAsync: fail }), pack), { status: 'error' });
});
