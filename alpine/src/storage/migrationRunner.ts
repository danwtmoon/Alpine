import { migrations } from './migrations.ts';

export type Migration = (typeof migrations)[number];

type MigrationConnection = {
  execAsync(source: string): Promise<void>;
  getFirstAsync<T>(source: string): Promise<T | null>;
};

export class UnsupportedDatabaseVersionError extends Error {
  constructor(currentVersion: number, supportedVersion: number) {
    super(
      `Database schema version ${currentVersion} is newer than supported version ${supportedVersion}.`,
    );
    this.name = 'UnsupportedDatabaseVersionError';
  }
}

const initializationByConnection = new WeakMap<object, Promise<void>>();
let initializationQueue = Promise.resolve();

export function runMigrations(
  database: MigrationConnection,
  availableMigrations: readonly Migration[] = migrations,
): Promise<void> {
  const existing = initializationByConnection.get(database);
  if (existing) return existing;

  const initialization = initializationQueue.then(() =>
    applyMigrations(database, availableMigrations),
  );
  initializationQueue = initialization.then(
    () => undefined,
    () => undefined,
  );
  initializationByConnection.set(database, initialization);
  void initialization.catch(() => {
    if (initializationByConnection.get(database) === initialization) {
      initializationByConnection.delete(database);
    }
  });
  return initialization;
}

async function applyMigrations(
  database: MigrationConnection,
  availableMigrations: readonly Migration[],
): Promise<void> {
  if (
    availableMigrations.length === 0 ||
    availableMigrations.some((migration, index) => migration.version !== index + 1)
  ) {
    throw new Error('SQLite migrations must have contiguous versions starting at 1.');
  }

  const supportedVersion = availableMigrations.at(-1)?.version ?? 0;
  let transactionOpen = false;

  try {
    await database.execAsync('BEGIN EXCLUSIVE;');
    transactionOpen = true;

    const row = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
    const currentVersion = row?.user_version;
    if (
      currentVersion === undefined ||
      !Number.isSafeInteger(currentVersion) ||
      currentVersion < 0
    ) {
      throw new Error(`Invalid SQLite schema version: ${String(currentVersion)}.`);
    }
    if (currentVersion > supportedVersion) {
      throw new UnsupportedDatabaseVersionError(currentVersion, supportedVersion);
    }

    for (const migration of availableMigrations) {
      if (migration.version <= currentVersion) continue;
      await database.execAsync(migration.sql);
      await database.execAsync(`PRAGMA user_version = ${migration.version};`);
    }

    await database.execAsync('COMMIT;');
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      try {
        await database.execAsync('ROLLBACK;');
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          'SQLite migration failed and its transaction could not be rolled back.',
          { cause: error },
        );
      }
    }
    throw error;
  }
}
