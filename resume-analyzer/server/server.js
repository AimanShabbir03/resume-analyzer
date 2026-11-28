const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { notFound, errorHandler } = require('./middleware/errors');
const { apiLimiter } = require('./middleware/rateLimit');
const { cleanStaleUploads } = require('./middleware/upload');
const resumeRoutes = require('./routes/resumeRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (req, res) =>
  res.json({
    success: true,
    data: {
      status: 'ok',
      aiConfigured: config.ai.configured,
      provider: config.ai.providerName,
      model: config.ai.configured ? config.ai.model : null,
      maxFileSizeMB: Math.round(config.maxFileSizeBytes / 1024 / 1024),
    },
  })
);

app.use('/api', apiLimiter);
app.use('/api/resume', resumeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api', notFound);

// Optional: serve the built client (npm run build) from the same server.
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);

if (require.main === module) {
  cleanStaleUploads();
  app.listen(config.port, () => {
    console.log(`Resume Analyzer API running on http://localhost:${config.port}`);
    if (!config.ai.configured) {
      console.warn('[warn] AI_API_KEY is not set - parsing works, but analysis, matching and chat are disabled.');
    }
  });
}

module.exports = app;
