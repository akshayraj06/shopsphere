import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

// Track connection status
let isConnected = false;

/**
 * Establishes a connection to MongoDB Atlas.
 * Includes a timeout safeguard to prevent the dev server from hanging
 * if the database URI is incorrect or unreachable.
 */
export async function connectDB(): Promise<{ success: boolean; isMock: boolean }> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log('--------------------------------------------------');
    console.log('⚠️  DATABASE NOTICE: MONGODB_URI is not configured.');
    console.log('💡  ShopSphere will run in high-fidelity Mock Mode.');
    console.log('📁  All data will persist in a local JSON database (/data/db.json).');
    console.log('🔗  Connect your MongoDB Atlas cluster in Settings to sync to the cloud!');
    console.log('--------------------------------------------------');
    return { success: true, isMock: true };
  }

  try {
    // Prevent multiple parallel connection attempts
    if (isConnected) {
      return { success: true, isMock: false };
    }

    console.log('🔌 Connecting to MongoDB Atlas...');
    
    // Set connection options for resilience
    mongoose.set('strictQuery', true);
    
    // Attempt connection with a 5-second timeout to avoid server stalling
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });

    isConnected = true;
    console.log(`✅ MongoDB Atlas Connected successfully: ${conn.connection.host}`);
    return { success: true, isMock: false };
  } catch (error) {
    const err = error as Error;
    console.error('--------------------------------------------------');
    console.error(`❌ MongoDB Connection Failed: ${err.message}`);
    console.warn('⚠️  Failed to connect to your remote MongoDB cluster.');
    console.warn('💡  Falling back to local JSON database (/data/db.json) for smooth preview.');
    console.warn('🔧  Please check your MONGODB_URI credentials, network rules, or IP whitelist.');
    console.error('--------------------------------------------------');
    
    // Graceful degradation: run in mock mode instead of crashing the server
    return { success: true, isMock: true };
  }
}

/**
 * Helper to check current database connection status.
 */
export function getDBStatus(): { isConnected: boolean; mode: 'Atlas' | 'Local JSON' } {
  return {
    isConnected: mongoose.connection.readyState === 1,
    mode: isConnected ? 'Atlas' : 'Local JSON',
  };
}
