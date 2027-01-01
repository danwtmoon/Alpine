/** SQLite schema for local-only resort data and skiing sessions. */
export const migrations = [
  {
    version: 1,
    sql: `
      CREATE TABLE resorts (
        id TEXT PRIMARY KEY NOT NULL,
        dataset_version TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        imported_at INTEGER NOT NULL
      );
      CREATE TABLE sessions (
        id TEXT PRIMARY KEY NOT NULL,
        resort_id TEXT REFERENCES resorts(id) ON DELETE RESTRICT,
        started_at INTEGER NOT NULL,
        ended_at INTEGER,
        state TEXT NOT NULL CHECK (state IN ('active', 'paused', 'finished')),
        updated_at INTEGER NOT NULL,
        CHECK (ended_at IS NULL OR ended_at >= started_at),
        CHECK ((state = 'finished') = (ended_at IS NOT NULL))
      );
      CREATE UNIQUE INDEX one_unfinished_session
        ON sessions ((1)) WHERE state IN ('active', 'paused');
      CREATE TABLE session_points (
        session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        sequence INTEGER NOT NULL CHECK (sequence >= 0),
        observed_at INTEGER NOT NULL,
        latitude REAL NOT NULL CHECK (latitude BETWEEN -90 AND 90),
        longitude REAL NOT NULL CHECK (longitude BETWEEN -180 AND 180),
        altitude_m REAL,
        accuracy_m REAL CHECK (accuracy_m IS NULL OR accuracy_m >= 0),
        PRIMARY KEY (session_id, sequence)
      );
    `,
  },
] as const;

const latestMigration = migrations.at(-1);
if (!latestMigration) {
  throw new Error('SQLite migrations must contain at least one migration.');
}

export const schemaVersion = latestMigration.version;
