/** Local-only session persistence; callers supply stable IDs and timestamps. */
type Connection = {
  getFirstAsync<T>(sql: string, ...params: unknown[]): Promise<T | null>;
  runAsync(sql: string, ...params: unknown[]): Promise<unknown>;
};
type Database = Connection & {
  withExclusiveTransactionAsync(task: (tx: Connection) => Promise<void>): Promise<void>;
};
export type Session = {
  id: string; resort_id: string | null; started_at: number;
  ended_at: number | null; state: 'active' | 'paused' | 'finished'; updated_at: number;
};
export type SessionPoint = {
  observedAt: number; latitude: number; longitude: number;
  altitudeM?: number | null; accuracyM?: number | null;
};
function timestamp(value: number) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid timestamp');
}
function identifier(id: string) {
  if (!id.trim()) throw new Error('Empty session ID');
}
export function getSession(db: Connection, id: string) {
  return db.getFirstAsync<Session>('SELECT * FROM sessions WHERE id = ?', id);
}
export function getUnfinishedSession(db: Connection) {
  return db.getFirstAsync<Session>("SELECT * FROM sessions WHERE state IN ('active','paused')");
}
export async function startSession(db: Database, id: string, resortId: string | null, at: number) {
  identifier(id); timestamp(at);
  await db.withExclusiveTransactionAsync(async tx => {
    await tx.runAsync("INSERT INTO sessions (id,resort_id,started_at,state,updated_at) VALUES (?,?,?,'active',?)", id,resortId,at,at);
  });
}
export async function transitionSession(db: Database, id: string, next: Session['state'], at: number) {
  timestamp(at);
  await db.withExclusiveTransactionAsync(async tx => {
    const row = await getSession(tx,id);
    if (!row || at < row.updated_at || !(
      (row.state === 'active' && (next === 'paused' || next === 'finished')) ||
      (row.state === 'paused' && (next === 'active' || next === 'finished'))
    )) throw new Error('Invalid session transition');
    await tx.runAsync('UPDATE sessions SET state=?, updated_at=?, ended_at=? WHERE id=?',next,at,next === 'finished' ? at : null,id);
  });
}
export async function appendSessionPoints(db: Database, id: string, points: readonly SessionPoint[]) {
  await db.withExclusiveTransactionAsync(async tx => {
    const row = await getSession(tx,id);
    if (!row || row.state !== 'active') throw new Error('Session is not active');
    const last = await tx.getFirstAsync<{sequence:number; observed_at:number}>(
      'SELECT sequence,observed_at FROM session_points WHERE session_id=? ORDER BY sequence DESC LIMIT 1',id);
    let sequence = (last?.sequence ?? -1) + 1;
    let previous = Math.max(row.updated_at,last?.observed_at ?? 0);
    for (const p of points) {
      timestamp(p.observedAt);
      if (p.observedAt < previous || !Number.isFinite(p.latitude) || Math.abs(p.latitude)>90 ||
          !Number.isFinite(p.longitude) || Math.abs(p.longitude)>180 ||
          (p.altitudeM != null && !Number.isFinite(p.altitudeM)) ||
          (p.accuracyM != null && (!Number.isFinite(p.accuracyM) || p.accuracyM<0))) throw new Error('Invalid session point');
      await tx.runAsync('INSERT INTO session_points (session_id,sequence,observed_at,latitude,longitude,altitude_m,accuracy_m) VALUES (?,?,?,?,?,?,?)',
        id,sequence++,p.observedAt,p.latitude,p.longitude,p.altitudeM ?? null,p.accuracyM ?? null);
      previous = p.observedAt;
    }
    if (points.length) await tx.runAsync('UPDATE sessions SET updated_at=? WHERE id=?',previous,id);
  });
}
