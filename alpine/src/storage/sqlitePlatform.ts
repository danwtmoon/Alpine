export class UnsupportedSQLitePlatformError extends Error {
  constructor(platform: string) {
    super(`SQLite storage is not supported on "${platform}". Use an iOS or Android device.`);
    this.name = 'UnsupportedSQLitePlatformError';
  }
}

export function assertSQLitePlatform(platform: string): asserts platform is 'ios' | 'android' {
  if (platform !== 'ios' && platform !== 'android') {
    throw new UnsupportedSQLitePlatformError(platform);
  }
}
