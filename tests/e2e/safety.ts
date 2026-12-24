// One local host, one database, no credentials, no +srv. Anything else is refused.
const SAFE_URI = /^mongodb:\/\/127\.0\.0\.1:\d+\/portfolio_test(\?replicaSet=[\w-]+)?$/;

export const TEST_DB_NAME = "portfolio_test";
export const TEST_DB_HOST = "127.0.0.1";

export function assertSafeMongoUri(uri: string | undefined): string {
  if (!uri || !SAFE_URI.test(uri)) {
    // The URI is not printed: it could be a live one.
    throw new Error(`Refused: the database must be mongodb://${TEST_DB_HOST}:<port>/${TEST_DB_NAME}.`);
  }
  return uri;
}
