import { MongoMemoryServer } from 'mongodb-memory-server';

import { connectDb, disconnectDb } from '../config/db';
import { loadEnv, resetEnvCache } from '../config/env';

let memoryServer: MongoMemoryServer | undefined;

const TEST_ENV = {
  NODE_ENV: 'test',
  PORT: '4000',
  JWT_ACCESS_SECRET: 'test-access-secret-min-32-chars-long',
  JWT_REFRESH_SECRET: 'test-refresh-secret-min-32-chars-long',
  JWT_REFRESH_EXPIRY: '7d',
  RAZORPAY_KEY_ID: 'rzp_test_key',
  RAZORPAY_KEY_SECRET: 'rzp_test_secret',
  RAZORPAY_WEBHOOK_SECRET: 'whsec_test',
  R2_ACCOUNT_ID: 'test-account',
  R2_ACCESS_KEY_ID: 'test-access-key',
  R2_SECRET_ACCESS_KEY: 'test-secret-key',
  R2_BUCKET_NAME: 'test-bucket',
  R2_ENDPOINT: 'https://test.r2.cloudflarestorage.com',
  CLOUDINARY_CLOUD_NAME: 'test-cloud',
  CLOUDINARY_API_KEY: 'test-cloudinary-key',
  CLOUDINARY_API_SECRET: 'test-cloudinary-secret',
  SMTP_HOST: 'smtp.test.local',
  SMTP_PORT: '587',
  SMTP_USER: 'smtp-user',
  SMTP_PASS: 'smtp-pass',
  EMAIL_FROM: 'noreply@test.local',
  BUYER_APP_URL: 'http://localhost:5173',
  ADMIN_APP_URL: 'http://localhost:5174',
} as const;

beforeAll(async () => {
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();

  Object.assign(process.env, TEST_ENV, { MONGODB_URI: uri });
  resetEnvCache();
  loadEnv();

  await connectDb(uri);
}, 60000);

afterAll(async () => {
  await disconnectDb();
  if (memoryServer) {
    await memoryServer.stop();
  }
}, 30000);
