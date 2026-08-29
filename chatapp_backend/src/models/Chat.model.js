import mongoose from 'mongoose';

const ChatSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ['direct', 'group', 'community_channel'],
      default: 'direct',
    },
    groupName: {
      type: String,
      trim: true,
      default: null,
    },
    groupAvatar: {
      url: String,
      publicId: String,
    },
    groupAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    community: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    groupDescription: {
      type: String,
      default: null,
    },
    deletedFor: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

ChatSchema.index({
  participants: 1,
  isGroup: 1,
});
ChatSchema.index({
  lastActivity: -1,
});
ChatSchema.index({
  isGroup: 1,
  lastActivity: -1,
});
ChatSchema.index({
  type: 1,
  lastActivity: -1,
});
ChatSchema.index({
  community: 1,
  lastActivity: -1,
});
ChatSchema.index({
  participants: 1,
  lastActivity: -1,
});

const Chat = mongoose.model('Chat', ChatSchema);

export default Chat;
