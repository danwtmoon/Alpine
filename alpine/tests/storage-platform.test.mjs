import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertSQLitePlatform,
  UnsupportedSQLitePlatformError,
} from '../src/storage/sqlitePlatform.ts';

test('SQLite platform guard accepts iOS and Android', () => {
  assert.doesNotThrow(() => assertSQLitePlatform('ios'));
  assert.doesNotThrow(() => assertSQLitePlatform('android'));
});

test('SQLite platform guard reports unsupported platforms explicitly', () => {
  assert.throws(
    () => assertSQLitePlatform('web'),
    (error) => {
      assert.ok(error instanceof UnsupportedSQLitePlatformError);
      assert.match(error.message, /not supported on "web"/);
      return true;
    },
  );
});
