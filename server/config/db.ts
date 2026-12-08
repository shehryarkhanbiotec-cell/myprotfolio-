import mongoose from 'mongoose';

let mongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    mongoConnected = false;
    console.info('[DB] MONGO_URI not set. Using seeded in-memory preview store.');
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    mongoConnected = true;
    console.info('[DB] Connected to MongoDB.');
    return true;
  } catch (error) {
    mongoConnected = false;
    const message = error instanceof Error ? error.message : 'Unknown connection error';
    console.warn(`[DB] MongoDB unavailable (${message}). Using seeded in-memory preview store.`);
    return false;
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}
