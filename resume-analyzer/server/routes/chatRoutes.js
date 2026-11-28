const express = require('express');
const { aiLimiter } = require('../middleware/rateLimit');
const { chat } = require('../controllers/chatController');

const router = express.Router();
router.post('/', aiLimiter, chat);

module.exports = router;
