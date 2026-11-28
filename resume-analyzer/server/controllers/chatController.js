const config = require('../config');
const { AppError } = require('../middleware/errors');
const ai = require('../services/aiAnalyzer');

const MAX_MESSAGES = 30;
const KEEP_LAST = 12;

async function chat(req, res, next) {
  try {
    const { messages, resumeText, jobDescription } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      throw new AppError(400, 'INVALID_INPUT', `"messages" must be an array of 1-${MAX_MESSAGES} items.`);
    }
    const history = messages.map((m) => {
      if (!m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim()) {
        throw new AppError(400, 'INVALID_INPUT', 'Each message needs a role (user/assistant) and non-empty content.');
      }
      if (m.content.length > 4000) throw new AppError(400, 'INVALID_INPUT', 'A message is too long (maximum 4000 characters).');
      return { role: m.role, content: m.content.trim() };
    });
    if (history[history.length - 1].role !== 'user') {
      throw new AppError(400, 'INVALID_INPUT', 'The last message must come from the user.');
    }
    for (const [name, value, max] of [['resumeText', resumeText, config.maxTextChars], ['jobDescription', jobDescription, 10000]]) {
      if (value !== undefined && value !== null && (typeof value !== 'string' || value.length > max)) {
        throw new AppError(400, 'INVALID_INPUT', `"${name}" must be text of at most ${max} characters.`);
      }
    }

    const reply = await ai.chat(history.slice(-KEEP_LAST), resumeText || '', jobDescription || '');
    res.json({ success: true, data: { reply } });
  } catch (err) {
    next(err);
  }
}

module.exports = { chat };
