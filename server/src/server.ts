import { app } from './app';
import { connectDb } from './config/db';
import { loadEnv } from './config/env';

async function main(): Promise<void> {
  const env = loadEnv();

  await connectDb(env.MONGODB_URI);

  app.listen(env.PORT, () => {
    console.log(`Server listening on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

main().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
