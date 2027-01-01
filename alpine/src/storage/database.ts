import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import { assertSQLitePlatform } from './sqlitePlatform';

const databaseName = 'alpine.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  assertSQLitePlatform(Platform.OS);

  if (!databasePromise) {
    const opening = SQLite.openDatabaseAsync(databaseName)
      .then(async (database) => {
        await database.execAsync('PRAGMA foreign_keys = ON;');
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = undefined;
        throw error;
      });
    databasePromise = opening;
  }

  return databasePromise;
}
