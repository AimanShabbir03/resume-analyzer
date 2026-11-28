const express = require('express');
const { uploadSingle } = require('../middleware/upload');
const { aiLimiter } = require('../middleware/rateLimit');
const c = require('../controllers/resumeController');

const router = express.Router();

router.get('/rubric', c.rubric);
router.post('/parse', uploadSingle, c.parseResume);
router.post('/analyze', aiLimiter, c.analyze);
router.post('/match', aiLimiter, c.match);

module.exports = router;
