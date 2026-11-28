require('dotenv').config();

const positive = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const apiKey = (process.env.AI_API_KEY || '').trim();

module.exports = {
  port: positive(process.env.PORT, 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  maxFileSizeBytes: positive(process.env.MAX_FILE_SIZE_MB, 5) * 1024 * 1024,
  maxTextChars: 30000,
  ai: {
    apiKey,
    configured: Boolean(apiKey) || process.env.AI_ALLOW_NO_KEY === 'true',
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    providerName: process.env.AI_PROVIDER_NAME || 'OpenAI',
    jsonMode: process.env.AI_JSON_MODE !== 'false',
    temperature: process.env.AI_TEMPERATURE === 'omit' ? null : positive(process.env.AI_TEMPERATURE, 0.3),
    timeoutMs: positive(process.env.AI_TIMEOUT_MS, 60000),
  },
};
