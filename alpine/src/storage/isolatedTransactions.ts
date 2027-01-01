/** A fresh, private connection for each write; never share it with readers. */
type TransactionConnection = {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string, ...params: never[]): Promise<T | null>;
  closeAsync(): Promise<void>;
};
export function isolatedTransactions<T extends TransactionConnection>(open: () => Promise<T>) {
  let queue = Promise.resolve();
  return (task: (tx: T) => Promise<void>): Promise<void> => {
    const work = queue.then(async () => {
      const tx = await open();
      try {
        await tx.execAsync('PRAGMA foreign_keys = ON;');
        const fk = await tx.getFirstAsync<{foreign_keys: number}>('PRAGMA foreign_keys;');
        if (fk?.foreign_keys !== 1) throw new Error('Foreign keys not enabled');
        await tx.execAsync('BEGIN IMMEDIATE;');
        try {
          await task(tx);
          await tx.execAsync('COMMIT;');
        } catch (error) {
          try { await tx.execAsync('ROLLBACK;'); }
          catch (rollbackError) {
            throw new AggregateError([error, rollbackError], 'Transaction rollback failed');
          }
          throw error;
        }
      } finally {
        await tx.closeAsync();
      }
    });
    queue = work.then(() => undefined, () => undefined);
    return work;
  };
}
