import mongoose from 'mongoose';
import env from './env.js';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or fall back to mongodb-memory-server
 * in development/test when explicitly requested or when local mongod is unavailable.
 */
export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  if (env.USE_IN_MEMORY_DB) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('[DB] Connected to in-memory MongoDB instance');
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    if (env.NODE_ENV !== 'production') {
      console.warn(`[DB] Could not connect to ${env.MONGODB_URI} (${err.message}). Starting in-memory MongoDB fallback for local development...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log('[DB] Connected to in-memory MongoDB fallback');
      return;
    }
    throw err;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
