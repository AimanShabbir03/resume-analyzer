const fs = require('fs/promises');
const path = require('path');
const mammoth = require('mammoth');
// Import the library file directly: the package index runs a debug routine when required in some setups.
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const { AppError } = require('../middleware/errors');
const config = require('../config');

const MIN_TEXT_CHARS = 50;

async function readHeader(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const buf = Buffer.alloc(8);
    await handle.read(buf, 0, 8, 0);
    return buf;
  } finally {
    await handle.close();
  }
}

const normalizeText = (text) =>
  String(text || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/**
 * Parses an uploaded file from disk. The real file type is decided from the file header
 * (magic bytes), not from the name or MIME type the browser reported.
 */
async function parseFile(filePath, originalName) {
  const declaredExt = path.extname(originalName || '').toLowerCase();
  const header = await readHeader(filePath);
  const isPdf = header.slice(0, 5).toString('latin1') === '%PDF-';
  const isZip = header[0] === 0x50 && header[1] === 0x4b && header[2] === 0x03 && header[3] === 0x04;

  if (!isPdf && !isZip) {
    throw new AppError(422, 'INVALID_DOCUMENT', 'This file is not a valid PDF or DOCX document.');
  }
  if ((declaredExt === '.pdf' && !isPdf) || (declaredExt === '.docx' && !isZip)) {
    throw new AppError(422, 'INVALID_DOCUMENT', 'The file content does not match its extension. Please upload a genuine PDF or DOCX file.');
  }

  const buffer = await fs.readFile(filePath);
  let text = '';
  let pages = null;
  let fileType;

  if (isPdf) {
    fileType = 'pdf';
    try {
      const result = await pdfParse(buffer);
      text = result.text;
      pages = result.numpages;
    } catch {
      throw new AppError(422, 'INVALID_DOCUMENT', 'The PDF could not be read. It may be corrupted or password-protected.');
    }
    if (normalizeText(text).length < MIN_TEXT_CHARS) {
      throw new AppError(
        422,
        'SCANNED_PDF',
        'No selectable text was found. This looks like a scanned or image-only PDF. OCR is not supported in this version - please upload a text-based PDF or a DOCX file.'
      );
    }
  } else {
    fileType = 'docx';
    try {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } catch {
      throw new AppError(422, 'INVALID_DOCUMENT', 'The DOCX file could not be read. It may be corrupted or not a Word document.');
    }
    if (normalizeText(text).length < MIN_TEXT_CHARS) {
      throw new AppError(422, 'EMPTY_DOCUMENT', 'The document contains little or no readable text. Please check the file and try again.');
    }
  }

  let clean = normalizeText(text);
  let truncated = false;
  if (clean.length > config.maxTextChars) {
    clean = clean.slice(0, config.maxTextChars);
    truncated = true;
  }
  return { text: clean, fileType, pages, truncated };
}

module.exports = { parseFile, normalizeText };
