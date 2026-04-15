const crypto = require('crypto');
const MessageHash = require('../models/MessageHash');

/**
 * Generate a SHA-256 hash from message content
 * @param {any} content - The message content to hash
 * @returns {string} - The SHA-256 hash string
 */
const generateHash = (content) => {
  const normalized =
    typeof content === 'object'
      ? JSON.stringify(content, Object.keys(content).sort())
      : String(content);
  return crypto.createHash('sha256').update(normalized).digest('hex');
};

/**
 * POST /api/messages
 * Submit a message for deduplication check
 */
const submitMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Message content is required. Please provide a "message" field in the request body.',
      });
    }

    // Generate SHA-256 hash of the message
    const hash = generateHash(message);

    // Check if hash already exists in MongoDB
    const existingMessage = await MessageHash.findOne({ hash });

    if (existingMessage) {
      return res.status(409).json({
        success: false,
        status: 'duplicate',
        message: 'Duplicate message detected. This message has already been processed.',
        data: {
          hash,
          originalReceivedAt: existingMessage.receivedAt,
          duplicateDetectedAt: new Date(),
        },
      });
    }

    // New message — store it in MongoDB
    const newMessageHash = await MessageHash.create({
      hash,
      originalContent: message,
      status: 'accepted',
    });

    return res.status(201).json({
      success: true,
      status: 'accepted',
      message: 'Message accepted and stored successfully.',
      data: {
        id: newMessageHash._id,
        hash: newMessageHash.hash,
        receivedAt: newMessageHash.receivedAt,
      },
    });
  } catch (error) {
    console.error('❌ Error in submitMessage:', error.message);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

/**
 * GET /api/messages
 * Retrieve all stored message hashes with metadata
 */
const getAllMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await MessageHash.countDocuments();
    const messages = await MessageHash.find()
      .sort({ receivedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-__v');

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Messages retrieved successfully.',
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        limit,
      },
      data: messages,
    });
  } catch (error) {
    console.error('❌ Error in getAllMessages:', error.message);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

/**
 * GET /api/messages/:hash
 * Check if a specific hash exists
 */
const checkHash = async (req, res) => {
  try {
    const { hash } = req.params;

    const existingMessage = await MessageHash.findOne({ hash }).select('-__v');

    if (!existingMessage) {
      return res.status(404).json({
        success: false,
        status: 'not_found',
        message: 'No message found with the provided hash.',
        hash,
      });
    }

    return res.status(200).json({
      success: true,
      status: 'found',
      message: 'Message hash found in the database.',
      data: existingMessage,
    });
  } catch (error) {
    console.error('❌ Error in checkHash:', error.message);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

/**
 * DELETE /api/messages
 * Clear all stored message hashes (reset deduplication store)
 */
const clearAllMessages = async (req, res) => {
  try {
    const result = await MessageHash.deleteMany({});

    return res.status(200).json({
      success: true,
      status: 'success',
      message: `Deduplication store cleared. ${result.deletedCount} record(s) deleted.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('❌ Error in clearAllMessages:', error.message);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

module.exports = { submitMessage, getAllMessages, checkHash, clearAllMessages };
