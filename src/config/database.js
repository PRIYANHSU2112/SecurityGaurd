/**
 * config/database.js — MongoDB Connection
 * ─────────────────────────────────────────────────
 * Connects to MongoDB using Mongoose.
 * Called once at app startup from app.js.
 *
 * Connection events are logged for visibility.
 * The app will exit if the initial connection fails.
 */

import mongoose from 'mongoose';
import config from './index.js';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.database.uri, {
      dbName: config.database.name,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1); // exit — can't run without DB
  }
};

// ─── Connection Event Listeners ────────────────
mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected',  () => console.log('🔄 MongoDB reconnected'));
mongoose.connection.on('error', (err)  => console.error('❌ MongoDB error:', err.message));
