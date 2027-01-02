import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {migrations} from '../src/storage/migrations.ts';
import {startSession,getSession,getUnfinishedSession,transitionSession,appendSessionPoints} from '../src/storage/sessionRepository.ts';
import {isolatedTransactions} from '../src/storage/isolatedTransactions.ts';
function connect(raw,path) {
  raw.exec('PRAGMA foreign_keys=ON');
  const tx = {
    getFirstAsync: async (sql,...args)=>raw.prepare(sql).get(...args)??null,
    runAsync: async (sql,...args)=>raw.prepare(sql).run(...args)
  };
  return {...tx,withExclusiveTransactionAsync:isolatedTransactions(async ()=>{
    const privateDb=new DatabaseSync(path,{enableForeignKeyConstraints:false});
    return {
      execAsync:async sql=>privateDb.exec(sql),
      getFirstAsync:async (sql,...args)=>privateDb.prepare(sql).get(...args)??null,
      runAsync:async (sql,...args)=>privateDb.prepare(sql).run(...args),
      closeAsync:async ()=>privateDb.close()
    };
  })};
}
test('session lifecycle survives restart, rejects duplicate unfinished sessions and rolls back invalid point batch',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'alpine-session-'));
  const path=join(dir,'db.sqlite');
  let raw=new DatabaseSync(path);
  try {
    for(const m of migrations) raw.exec(m.sql);
    let db=connect(raw,path);
    await assert.rejects(startSession(db,'invalid','missing-resort',90), /FOREIGN KEY/);
    assert.equal(await getSession(db,'invalid'),null);
    raw.prepare('INSERT INTO resorts VALUES (?,?,?,?)').run('resort','v1','{}',90);
    const competing=await Promise.allSettled([
      startSession(db,'stable-id','resort',100),
      startSession(db,'competitor','resort',100)
    ]);
    assert.deepEqual(competing.map(x=>x.status),['fulfilled','rejected']);
    assert.deepEqual(raw.prepare('PRAGMA foreign_key_check').all(),[]);
    await assert.rejects(startSession(db,'other',null,101));
    await appendSessionPoints(db,'stable-id',[{observedAt:110,latitude:45,longitude:6}]);
    await assert.rejects(appendSessionPoints(db,'stable-id',[
      {observedAt:120,latitude:45,longitude:6},{observedAt:130,latitude:91,longitude:6}
    ]));
    assert.equal(raw.prepare('SELECT count(*) AS n FROM session_points').get().n,1);
    assert.equal((await getSession(db,'stable-id')).updated_at,110);
    await transitionSession(db,'stable-id','paused',140);
    raw.close();raw=new DatabaseSync(path);db=connect(raw,path);
    assert.equal((await getUnfinishedSession(db)).id,'stable-id');
    assert.equal((await getSession(db,'stable-id')).state,'paused');
    await assert.rejects(appendSessionPoints(db,'stable-id',[{observedAt:150,latitude:45,longitude:6}]));
    await assert.rejects(transitionSession(db,'stable-id','paused',150));
    await assert.rejects(transitionSession(db,'stable-id','active',139));
    await transitionSession(db,'stable-id','active',160);
    await appendSessionPoints(db,'stable-id',[{observedAt:170,latitude:45,longitude:6}]);
    assert.equal(raw.prepare('SELECT max(sequence) AS n FROM session_points').get().n,1);
    await transitionSession(db,'stable-id','finished',180);
    assert.equal((await getSession(db,'stable-id')).ended_at,180);
    assert.equal(await getUnfinishedSession(db),null);
    await assert.rejects(transitionSession(db,'stable-id','active',190));
    await startSession(db,'other',null,200);
    assert.deepEqual(raw.prepare('PRAGMA foreign_key_check').all(),[]);
  } finally {raw.close();rmSync(dir,{recursive:true,force:true});}
});

test('device check verifies a real FK rejection and stable cache marker across restart', async () => {
  const { checkStorage } = await import('../src/storage/acceptance.ts');
  const dir = mkdtempSync(join(tmpdir(), 'alpine-acceptance-'));
  const path = join(dir, 'db.sqlite');
  let raw = new DatabaseSync(path);
  try {
    for (const m of migrations) raw.exec(m.sql);
    const db = connect(raw, path);
    await assert.rejects(checkStorage(db, 'test'), /Missing cache/);
    raw.exec("INSERT INTO resorts VALUES ('test', 'v1', '{}', 12345)");
    const code = await checkStorage(db, 'test');
    raw.close();
    raw = new DatabaseSync(path);
    const reopened = connect(raw, path);
    assert.equal(await checkStorage(reopened, 'test'), code);
    assert.equal(raw.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 0);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'check_%'").get().n, 0);
    raw.exec('PRAGMA foreign_keys=OFF');
    await assert.rejects(checkStorage(reopened, 'test'), /Foreign keys disabled/);
  } finally {
    raw.close();
    rmSync(dir, { recursive: true });
  }
});
