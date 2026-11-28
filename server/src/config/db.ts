import mongoose from 'mongoose';
import { env } from './env';

const DEFAULT_DB_NAME = 'dhis_workout_pwa';

const resolveDbName = (uri: string, overrideDbName?: string): string | undefined => {
  if (overrideDbName) {
    return overrideDbName;
  }

  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname.replace(/^\/+/, '').trim();
    return pathname.length > 0 ? undefined : DEFAULT_DB_NAME;
  } catch {
    return DEFAULT_DB_NAME;
  }
};

export const connectDB = async (overrideDbName?: string): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const dbName = resolveDbName(env.MONGODB_URI, overrideDbName);

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      ...(dbName ? { dbName } : {}),
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `[dhis-db] Connected to MongoDB database "${conn.connection.name}" at ${conn.connection.host}`,
    );

    return conn;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[dhis-db] MongoDB connection failed: ${message}`);
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[dhis-db] Disconnected from MongoDB');
  }
};
