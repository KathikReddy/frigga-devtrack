const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const ApiError = require('./utils/ApiError');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

function createApp(options = {}) {
  const app = express();
  const allowedOrigins = options.corsOrigins || [];

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, 'Origin is not allowed by CORS.'));
    },
  }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));

  app.use('/api', options.routes || apiRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
