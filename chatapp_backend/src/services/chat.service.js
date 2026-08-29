import User from '../models/User.model.js';
import Chat from '../models/Chat.model.js';
import Message from '../models/Message.model.js';
import ApiError from '../utils/ApiError.js';

export const createChatService = async (userId, receiverId) => {
  if (userId.toString() === receiverId.toString()) {
    throw new ApiError(409, 'Sender and Receiver Should be different');
  }

  const receiver = await User.findById(receiverId).select('_id blockedUsers');

  if (!receiver) {
    throw new ApiError(400, 'Receiver does not exists');
  }

  const sender = await User.findById(userId).select('blockedUsers');
  const blocked = sender?.blockedUsers?.some((id) => id.toString() === receiverId.toString())
    || receiver.blockedUsers?.some((id) => id.toString() === userId.toString());
  if (blocked) throw new ApiError(403, 'This user cannot be contacted');

  const existingChat = await Chat.findOne({
    participants: {
      $all: [userId, receiverId],
    },

    isGroup: false,
  })
    .where('participants')
    .size(2);

  if (existingChat) {
    existingChat.deletedFor.pull(userId);

    await existingChat.save();
    return existingChat;
  }
  const chat = await Chat.create({
    participants: [userId, receiverId],
    createdBy: userId,

    lastActivity: new Date(),

    isGroup: false,
    type: 'direct',
  });

  return chat;
};

const uniqueIds = (ids = []) => [...new Set(ids.map((id) => id.toString()))];

const assertGroupAdmin = (chat, userId, ownerOnly = false) => {
  const currentUserId = userId.toString();
  const isOwner = (chat.owner || chat.createdBy)?.toString() === currentUserId;
  const isAdmin = chat.admins?.some((id) => id.toString() === currentUserId)
    || chat.groupAdmin?.toString() === currentUserId;

  if (!isOwner && (ownerOnly || !isAdmin)) {
    throw new ApiError(403, 'You do not have permission to manage this group');
  }
};

const populateGroup = (query) =>
  query
    .populate('participants', 'name username profilePicture')
    .populate('admins', 'name username profilePicture')
    .populate('owner', 'name username profilePicture')
    .populate('createdBy', 'name username profilePicture')
    .populate('lastMessage', 'content sender createdAt');

export const createGroupService = async (userId, payload) => {
  const memberIds = uniqueIds([userId, ...(payload.memberIds || [])]);
  if (memberIds.length < 2) throw new ApiError(400, 'A group needs at least two members');

  const usersFound = await User.countDocuments({ _id: { $in: memberIds } });
  if (usersFound !== memberIds.length) throw new ApiError(400, 'One or more members do not exist');

  const group = await Chat.create({
    participants: memberIds,
    createdBy: userId,
    owner: userId,
    groupAdmin: userId,
    admins: [userId],
    groupName: payload.name,
    groupDescription: payload.description || '',
    isGroup: true,
    type: payload.type || 'group',
    community: payload.community || null,
    lastActivity: new Date(),
  });

  return populateGroup(Chat.findById(group._id));
};

export const getGroupsService = async (userId) =>
  populateGroup(Chat.find({
    participants: userId,
    isGroup: true,
    type: { $in: ['group', 'community_channel'] },
    deletedFor: { $ne: userId },
  }).sort({ lastActivity: -1 })).lean();

export const getGroupService = async (userId, groupId) => {
  const group = await populateGroup(Chat.findOne({
    _id: groupId,
    participants: userId,
    isGroup: true,
    deletedFor: { $ne: userId },
  }));
  if (!group) throw new ApiError(404, 'Group not found');
  return group;
};

export const updateGroupService = async (userId, groupId, payload) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  assertGroupAdmin(group, userId);

  if (payload.name !== undefined) group.groupName = payload.name;
  if (payload.description !== undefined) group.groupDescription = payload.description;
  await group.save();
  return populateGroup(Chat.findById(group._id));
};

export const deleteGroupService = async (userId, groupId) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  assertGroupAdmin(group, userId, true);
  await Message.deleteMany({ chat: group._id });
  await Chat.findByIdAndDelete(group._id);
  return { groupId: group._id };
};

export const addGroupMembersService = async (userId, groupId, memberIds = []) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  assertGroupAdmin(group, userId);

  const nextIds = uniqueIds(memberIds);
  if (nextIds.length === 0) throw new ApiError(400, 'Select at least one member');
  const usersFound = await User.countDocuments({ _id: { $in: nextIds } });
  if (usersFound !== nextIds.length) throw new ApiError(400, 'One or more members do not exist');

  group.participants = uniqueIds([...group.participants, ...nextIds]);
  await group.save();
  return populateGroup(Chat.findById(group._id));
};

export const removeGroupMemberService = async (userId, groupId, memberId) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  assertGroupAdmin(group, userId);
  if ((group.owner || group.createdBy).toString() === memberId.toString()) {
    throw new ApiError(400, 'The owner cannot be removed');
  }
  group.participants = group.participants.filter((id) => id.toString() !== memberId.toString());
  group.admins = group.admins.filter((id) => id.toString() !== memberId.toString());
  await group.save();
  return populateGroup(Chat.findById(group._id));
};

export const setGroupAdminService = async (userId, groupId, memberId, promote = true) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  assertGroupAdmin(group, userId, true);
  if (!group.participants.some((id) => id.toString() === memberId.toString())) {
    throw new ApiError(400, 'Admin must be a group member');
  }
  const admins = new Set(group.admins.map((id) => id.toString()));
  if (promote) admins.add(memberId.toString());
  else admins.delete(memberId.toString());
  admins.add((group.owner || group.createdBy).toString());
  group.admins = [...admins];
  await group.save();
  return populateGroup(Chat.findById(group._id));
};

export const leaveGroupService = async (userId, groupId) => {
  const group = await Chat.findOne({ _id: groupId, isGroup: true, participants: userId });
  if (!group) throw new ApiError(404, 'Group not found');
  if ((group.owner || group.createdBy).toString() === userId.toString()) {
    throw new ApiError(400, 'Transfer ownership or delete the group before leaving');
  }
  group.participants = group.participants.filter((id) => id.toString() !== userId.toString());
  group.admins = group.admins.filter((id) => id.toString() !== userId.toString());
  await group.save();
  return { groupId: group._id, userId };
};

export const getAllChatService = async (userId) => {
  const chats = await Chat.find({
    participants: userId,

    deletedFor: {
      $ne: userId,
    },
  })
    .populate('participants', 'name username profilePicture')
    .populate('lastMessage', 'content sender createdAt')
    .populate('groupAdmin', 'name username profilePicture')
    .sort({
      lastActivity: -1,
    })
    .lean();

  const currentUserId = userId.toString();

  return chats
    .map((chat) => {
      if (chat.isGroup) {
        return {
          chatId: chat._id,
          groupName: chat.groupName,
          groupDescription: chat.groupDescription,
          groupAdmin: chat.groupAdmin,
          lastMessage: chat.lastMessage,
          lastActivity: chat.lastActivity,
          isGroup: true,
        };
      }
      const otherUser = chat.participants.find(
        (participant) => participant._id.toString() !== currentUserId
      );
      if (!otherUser) return null;

      return {
        chatId: chat._id,
        user: otherUser,
        lastMessage: chat.lastMessage,
        lastActivity: chat.lastActivity,
        isGroup: chat.isGroup,
      };
    })
    .filter(Boolean);
};

export const getChatService = async (userId, chatId) => {
  const chat = await Chat.findOne({
    _id: chatId,

    participants: userId,

    deletedFor: {
      $ne: userId,
    },
  })
    .populate('participants', 'name username profilePicture')

    .populate('lastMessage', 'content sender createdAt')

    .populate('groupAdmin', 'name username profilePicture');

  if (!chat) {
    throw new ApiError(404, 'Chat not found');
  }

  return chat;
};

export const deleteChatService = async (userId, chatId) => {
  const chat = await Chat.findOne({
    _id: chatId,

    participants: userId,
  });

  if (!chat) {
    throw new ApiError(404, 'Chat not found');
  }
  const currentUserId = userId.toString();
  const isAlreadyDeleted = chat.deletedFor.some(
    (id) => id.toString() === currentUserId
  );
  if (isAlreadyDeleted) {
    throw new ApiError(400, 'Already deleted.');
  }

  chat.deletedFor.push(userId);

  const deletedUsers = new Set(chat.deletedFor.map((id) => id.toString()));

  const everyoneDeleted = chat.participants.every((participant) =>
    deletedUsers.has(participant.toString())
  );

  if (everyoneDeleted) {
    await Chat.findByIdAndDelete(chat._id);
    await Message.deleteMany({
      chat: chat._id,
    });

    return { success: true };
  }

  await chat.save();
  return chat;
};

export const joinableChatService = async (userId, chatId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId }).select('_id participants');
  if (!chat) throw new ApiError(403, 'You are not a member of this chat');
  return chat;
};
