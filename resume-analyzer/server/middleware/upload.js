const multer = require('multer');
const path = require('path');
const os = require('os');
const fs = require('fs');
const crypto = require('crypto');
const { AppError } = require('./errors');
const config = require('../config');

// Private temp directory. Files get random names (the user's file name is never used on disk).
const UPLOAD_DIR = path.join(os.tmpdir(), 'resume-analyzer-uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true, mode: 0o700 });

// Remove anything left over from a previous crash.
const cleanStaleUploads = () => {
  try {
    for (const name of fs.readdirSync(UPLOAD_DIR)) {
      fs.rmSync(path.join(UPLOAD_DIR, name), { force: true });
    }
  } catch {
    /* ignore */
  }
};

const ALLOWED = {
  '.pdf': ['application/pdf'],
  // Some browsers send octet-stream for .docx; the real type is verified from the file header later.
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/octet-stream'],
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${crypto.randomBytes(16).toString('hex')}.upload`),
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSizeBytes, files: 1, fields: 0 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED[ext] || !ALLOWED[ext].includes(file.mimetype)) {
      return cb(new AppError(415, 'UNSUPPORTED_TYPE', 'Unsupported file type. Please upload a PDF or DOCX file.'));
    }
    return cb(null, true);
  },
});

const uploadSingle = (req, res, next) =>
  upload.single('resume')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        const mb = Math.round(config.maxFileSizeBytes / 1024 / 1024);
        return next(new AppError(413, 'FILE_TOO_LARGE', `The file is too large. The maximum size is ${mb} MB.`));
      }
      return next(new AppError(400, 'UPLOAD_FAILED', 'The upload failed. Please upload a single PDF or DOCX file.'));
    }
    return next(err);
  });

module.exports = { uploadSingle, cleanStaleUploads, UPLOAD_DIR };
