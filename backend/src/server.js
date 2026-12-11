const { createApp } = require('./app');
const { connectDatabase } = require('./config/database');
const { getRuntimeConfig } = require('./config/env');

async function startServer() {
  const config = getRuntimeConfig();
  await connectDatabase(config.mongoUri);
  const app = createApp({ corsOrigins: config.corsOrigins });

  return app.listen(config.port, () => {
    console.log(`DevTrack API listening on port ${config.port}.`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start DevTrack API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { startServer };
