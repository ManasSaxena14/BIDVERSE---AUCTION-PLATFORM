const mongoose = require('mongoose');

/**
 * Connects to MongoDB and resolves once ready. A failed initial connection is
 * fatal (the API is useless without its database), but a connection that
 * drops later is left to the driver's built-in reconnection.
 */
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('[DATABASE] MONGO_URI is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => console.warn('[DATABASE] Connection lost — driver will retry.'));
  mongoose.connection.on('reconnected', () => console.log('[DATABASE] Connection restored.'));

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
      // The free M0 cluster allows 500 connections; one small pool is plenty.
      maxPoolSize: 10,
      // The driver checks each of the cluster's servers this often, around the clock. The
      // default of 10 s adds steady traffic to a remote database the host bills for; a failed
      // query still makes it look again at once.
      heartbeatFrequencyMS: 60 * 1000
    });
    console.log(`[DATABASE] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[DATABASE] Critical Failure: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
