const mongoose = require('mongoose');

const messageHashSchema = new mongoose.Schema(
  {
    hash: {
      type: String,
      required: [true, 'Hash value is required'],
      unique: true,
      index: true,
    },
    originalContent: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Original content is required'],
    },
    status: {
      type: String,
      enum: ['accepted', 'duplicate'],
      default: 'accepted',
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MessageHash', messageHashSchema);
