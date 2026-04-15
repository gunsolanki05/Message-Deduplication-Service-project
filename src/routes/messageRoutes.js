const express = require('express');
const router = express.Router();
const {
  submitMessage,
  getAllMessages,
  checkHash,
  clearAllMessages,
} = require('../controllers/messageController');

// POST   /api/messages        - Submit a message for deduplication check
router.post('/', submitMessage);

// GET    /api/messages        - Get all stored message hashes (paginated)
router.get('/', getAllMessages);

// GET    /api/messages/:hash  - Check if a specific hash exists
router.get('/:hash', checkHash);

// DELETE /api/messages        - Clear the entire deduplication store
router.delete('/', clearAllMessages);

module.exports = router;
