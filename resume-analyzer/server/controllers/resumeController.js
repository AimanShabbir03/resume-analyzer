const fs = require('fs/promises');
const config = require('../config');
const { AppError } = require('../middleware/errors');
const { parseFile } = require('../services/resumeParser');
const { extractStructured } = require('../services/resumeExtractor');
const ai = require('../services/aiAnalyzer');
const { RUBRIC } = require('../services/scoring');

const ok = (res, data) => res.json({ success: true, data });

const safeName = (name) =>
  String(name || 'resume').replace(/[\u0000-\u001f<>:"/\\|?*]/g, '').slice(0, 120) || 'resume';

function requireText(value, field, min, max) {
  if (typeof value !== 'string') throw new AppError(400, 'INVALID_INPUT', `"${field}" is required.`);
  const text = value.trim();
  if (text.length < min) {
    throw new AppError(400, 'INVALID_INPUT', `"${field}" is too short (minimum ${min} characters).`);
  }
  if (text.length > max) {
    throw new AppError(400, 'INVALID_INPUT', `"${field}" is too long (maximum ${max} characters).`);
  }
  return text;
}

async function parseResume(req, res, next) {
  const file = req.file;
  try {
    if (!file) throw new AppError(400, 'NO_FILE', 'Please choose a PDF or DOCX file to upload.');
    if (file.size === 0) throw new AppError(400, 'EMPTY_FILE', 'The uploaded file is empty.');

    const parsed = await parseFile(file.path, file.originalname);
    ok(res, {
      fileName: safeName(file.originalname),
      fileSize: file.size,
      fileType: parsed.fileType,
      pages: parsed.pages,
      truncated: parsed.truncated,
      charCount: parsed.text.length,
      text: parsed.text,
      structured: extractStructured(parsed.text),
    });
  } catch (err) {
    next(err);
  } finally {
    // Temporary file is always deleted, success or failure.
    if (file && file.path) await fs.unlink(file.path).catch(() => {});
  }
}

async function analyze(req, res, next) {
  try {
    const text = requireText(req.body && req.body.text, 'text', 100, config.maxTextChars);
    ok(res, await ai.analyzeResume(text));
  } catch (err) {
    next(err);
  }
}

async function match(req, res, next) {
  try {
    const resumeText = requireText(req.body && req.body.resumeText, 'resumeText', 100, config.maxTextChars);
    const jobDescription = requireText(req.body && req.body.jobDescription, 'jobDescription', 30, 10000);
    ok(res, await ai.matchJob(resumeText, jobDescription));
  } catch (err) {
    next(err);
  }
}

const rubric = (req, res) => ok(res, { rubric: RUBRIC });

module.exports = { parseResume, analyze, match, rubric, requireText };
