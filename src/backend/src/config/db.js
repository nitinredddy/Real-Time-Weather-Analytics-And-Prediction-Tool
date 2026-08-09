import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI not set in environment (.env or environment variables)');
  }

  // Quick validation: if someone mistakenly pasted just a host like "123" or similar,
  // provide a clearer error than the driver DNS SRV ENOTFOUND message.
  if (uri.includes('_mongodb._tcp') || /^\d+$/.test(uri) || uri.trim().length < 10) {
    throw new Error(`MONGO_URI appears invalid: "${uri}"`);
  }

  try {
    // Mongoose v6+ doesn't need useNewUrlParser/useUnifiedTopology options.
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  } catch (err) {
    // Re-throw so the caller (server start) can decide what to do.
    console.error('MongoDB connection error:', err.message || err);
    throw err;
  }
};

export default connectDB;
