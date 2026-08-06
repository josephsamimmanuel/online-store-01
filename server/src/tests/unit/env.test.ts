import { loadEnv, resetEnvCache } from '../../config/env';

describe('loadEnv', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    resetEnvCache();
  });

  it('returns cached env on subsequent calls', () => {
    const first = loadEnv();
    const second = loadEnv();
    expect(second).toBe(first);
  });

  it('throws when required variables are missing', () => {
    resetEnvCache();
    process.env = { NODE_ENV: 'test' };

    expect(() => loadEnv()).toThrow(/Invalid environment configuration/);
  });

  it('throws when MONGODB_URI is missing', () => {
    resetEnvCache();
    const { MONGODB_URI: _removed, ...withoutMongo } = process.env;
    process.env = withoutMongo;

    expect(() => loadEnv()).toThrow(/MONGODB_URI/);
  });
});
