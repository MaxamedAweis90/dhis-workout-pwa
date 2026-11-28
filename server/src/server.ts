import { env } from './config/env';
import { connectDB, disconnectDB } from './config/db';
import { app } from './app';

const bootstrap = async (): Promise<void> => {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`[dhis-api] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    console.log(`[dhis-api] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      try {
        await disconnectDB();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

bootstrap().catch((error) => {
  console.error('[dhis-api] Fatal startup error:', error);
  process.exit(1);
});
