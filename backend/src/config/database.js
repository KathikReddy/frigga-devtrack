const mongoose = require('mongoose');

async function connectDatabase(uri, options = {}) {
  if (!uri) {
    throw new Error('A MongoDB connection URI is required.');
  }

  await mongoose.connect(uri, options);
  return mongoose.connection;
}

module.exports = { connectDatabase };
