type Reader = {
  getFirstAsync<T>(sql: string, ...params: string[]): Promise<T | null>;
};
type Writer = Reader & { execAsync(sql: string): Promise<void> };
type Storage = Reader & {
  withExclusiveTransactionAsync(task: (tx: Writer) => Promise<void>): Promise<void>;
};

async function requireForeignKeys(db: Reader) {
  const row = await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
  if (row?.foreign_keys !== 1) throw new Error('Foreign keys disabled');
}

// Exercise the production writer without inserting any resort, session or point.
// Temporary tables live only on its private connection.
export async function checkStorage(db: Storage, resortId: string) {
  await requireForeignKeys(db);
  const row = await db.getFirstAsync<{ imported_at: number }>(
    'SELECT imported_at FROM resorts WHERE id = ?', resortId,
  );
  if (!row || !Number.isSafeInteger(row.imported_at) || row.imported_at <= 0) {
    throw new Error('Missing cache marker');
  }
  await db.withExclusiveTransactionAsync(async tx => {
    await requireForeignKeys(tx);
    await tx.execAsync(`
      CREATE TEMP TABLE check_parent (id INTEGER PRIMARY KEY);
      CREATE TEMP TABLE check_child (id INTEGER REFERENCES check_parent(id));
      INSERT INTO temp.check_parent VALUES (1);
      INSERT INTO temp.check_child VALUES (1);
    `);
    try {
      await tx.execAsync('INSERT INTO temp.check_child VALUES (2)');
    } catch (error) {
      if (error instanceof Error && /FOREIGN KEY constraint failed/i.test(error.message)) return;
      throw error;
    }
    throw new Error('Invalid reference accepted');
  });
  // Display a short comparison code, never a session ID or location.
  return row.imported_at.toString(36).toUpperCase();
}
