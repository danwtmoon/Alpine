import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import { runMigrations } from './migrationRunner';
import { assertSQLitePlatform } from './sqlitePlatform';

import { isolatedTransactions } from './isolatedTransactions';

const databaseName = 'alpine.db';

const writeTransaction = isolatedTransactions(() =>
  SQLite.openDatabaseAsync(databaseName, { useNewConnection: true }),
);

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  assertSQLitePlatform(Platform.OS);

  if (!databasePromise) {
    const opening = SQLite.openDatabaseAsync(databaseName)
      .then(async (database) => {
        try {
          await database.execAsync('PRAGMA foreign_keys = ON;');
          await runMigrations(database);
          database.withExclusiveTransactionAsync = writeTransaction;
          return database;
        } catch (error) {
          try {
            await database.closeAsync();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              'SQLite initialization failed and its connection could not be closed.',
              { cause: error },
            );
          }
          throw error;
        }
      })
      .catch((error: unknown) => {
        databasePromise = undefined;
        throw error;
      });
    databasePromise = opening;
  }

  return databasePromise;
}
