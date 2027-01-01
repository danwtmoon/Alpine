import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {migrations} from '../src/storage/migrations.ts';
import {startSession,getSession,getUnfinishedSession,transitionSession,appendSessionPoints} from '../src/storage/sessionRepository.ts';
function connect(raw) {
  raw.exec('PRAGMA foreign_keys=ON');
  const tx = {
    getFirstAsync: async (sql,...args)=>raw.prepare(sql).get(...args)??null,
    runAsync: async (sql,...args)=>raw.prepare(sql).run(...args)
  };
  return {...tx,withExclusiveTransactionAsync:async task=>{
    raw.exec('BEGIN IMMEDIATE');
    try {await task(tx);raw.exec('COMMIT');}
    catch(e){raw.exec('ROLLBACK');throw e;}
  }};
}
test('session lifecycle survives restart, rejects duplicate unfinished sessions and rolls back invalid point batch',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'alpine-session-'));
  const path=join(dir,'db.sqlite');
  let raw=new DatabaseSync(path);
  try {
    for(const m of migrations) raw.exec(m.sql);
    let db=connect(raw);
    await startSession(db,'stable-id',null,100);
    await assert.rejects(startSession(db,'other',null,101));
    await appendSessionPoints(db,'stable-id',[{observedAt:110,latitude:45,longitude:6}]);
    await assert.rejects(appendSessionPoints(db,'stable-id',[
      {observedAt:120,latitude:45,longitude:6},{observedAt:130,latitude:91,longitude:6}
    ]));
    assert.equal(raw.prepare('SELECT count(*) AS n FROM session_points').get().n,1);
    assert.equal((await getSession(db,'stable-id')).updated_at,110);
    await transitionSession(db,'stable-id','paused',140);
    raw.close();raw=new DatabaseSync(path);db=connect(raw);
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
  } finally {raw.close();rmSync(dir,{recursive:true,force:true});}
});
