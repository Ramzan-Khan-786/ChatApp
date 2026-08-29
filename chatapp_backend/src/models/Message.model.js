import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema(
  {
    url: String,

    publicId: String,

    mimetype: String,

    size: Number,

    width: Number,

    height: Number,

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const MessageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
      required: true,
    },

    content: {
      type: String,
      trim: true,
    },

    attachments: [attachmentSchema],

    status: {
      type: String,
      enum: ['sent', 'delivered', 'read'],
      default: 'sent',
    },
    deliveredAt: { type: Date, default: null },
    readAt: { type: Date, default: null },
    clientMessageId: { type: String, trim: true, maxlength: 100 },
    reactions: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      emoji: { type: String, required: true, maxlength: 16 },
    }],

    edited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

MessageSchema.index({
  chat: 1,
  createdAt: 1,
});

MessageSchema.index({
  sender: 1,
});
MessageSchema.index({ chat: 1, clientMessageId: 1 }, { unique: true, sparse: true });

const Message = mongoose.model('Message', MessageSchema);

export default Message;
