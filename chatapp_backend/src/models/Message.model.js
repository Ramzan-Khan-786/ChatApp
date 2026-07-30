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
      enum: ['sent', 'delevered', 'seen'],
      default: 'sent',
    },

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

const Message = mongoose.model('Message', MessageSchema);

export default Message;
