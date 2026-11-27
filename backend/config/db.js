const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (mongoUri) {
      console.log(`Connecting to specified MongoDB URI: ${mongoUri.replace(/:([^:@]{3,})@/, ':***@')}...`);
      const conn = await mongoose.connect(mongoUri);
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return conn;
    }

    // Try connecting to default localhost first
    try {
      const defaultLocalUri = 'mongodb://127.0.0.1:27017/online_classroom';
      console.log(`Checking local MongoDB on ${defaultLocalUri}...`);
      const conn = await mongoose.connect(defaultLocalUri, {
        serverSelectionTimeoutMS: 2000
      });
      console.log(`✅ Local MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (localErr) {
      console.log('⚠️ Local MongoDB not detected. Initializing embedded MongoMemoryServer for standalone execution...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
      const inMemoryUri = mongodInstance.getUri();
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`✅ Embedded MongoMemoryServer Started & Connected: ${conn.connection.host}`);
      return conn;
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
    }
  } catch (err) {
    console.error('Error disconnecting DB:', err);
  }
};

module.exports = { connectDB, disconnectDB };
