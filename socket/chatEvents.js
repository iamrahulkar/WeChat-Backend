const mongoose = require("mongoose");

const Conversation = require("../models/conversations");
const User = require("../models/user");
const Message = require("../models/message");

const getDirectKey = require("../utils/directKey");

function registerChatEvents(socket) {
  socket.on("create_conversation", async (data, callback) => {
    try {
      const currentUserId = socket.data.user._doc?._id;

      if (!currentUserId) {
        throw new Error("Unauthorized");
      }

      if (!data || typeof data !== "object") {
        throw new Error("Invalid request data");
      }

      let conversation;

      if (data.isGroup === true) {
        const participants = data.participants;

        if (!Array.isArray(participants)) {
          throw new Error("Participants must be an array");
        }

        const uniqueParticipants = [
          ...new Set([
            currentUserId.toString(),
            ...participants.map((id) => String(id)),
          ]),
        ];

        if (uniqueParticipants.length < 3) {
          throw new Error("A group must have at least 3 participants");
        }

        if (uniqueParticipants.length > 50) {
          throw new Error("Maximum group size is 50");
        }

        const invalidIds = uniqueParticipants.filter(
          (id) => !mongoose.isValidObjectId(id),
        );

        if (invalidIds.length) {
          throw new Error("Invalid participant ID");
        }

        if (
          data.groupName !== undefined &&
          typeof data.groupName !== "string"
        ) {
          throw new Error("Invalid group name");
        }

        const groupName = data.groupName?.trim() || "New Group";

        if (groupName.length > 50) {
          throw new Error("Group name cannot exceed 50 characters");
        }

        const existingUsers = await User.find({
          _id: { $in: uniqueParticipants },
        }).select("_id");

        if (existingUsers.length !== uniqueParticipants.length) {
          throw new Error("One or more users do not exist");
        }

        const newGroupConversation = await Conversation.create({
          participants: uniqueParticipants,
          isGroup: true,
          groupName,
          admins: [currentUserId],
          createdBy: currentUserId,
        });

        conversation = await Conversation.findById(newGroupConversation._id)
          .populate("participants", "name email avatar")
          .populate("admins", "name email avatar");
      } else {
        const { recipientId } = data;

        if (!mongoose.isValidObjectId(recipientId)) {
          throw new Error("Invalid recipient ID");
        }

        if (currentUserId.toString() === recipientId.toString()) {
          throw new Error("You cannot chat with yourself");
        }

        const recipientExists = await User.exists({
          _id: recipientId,
        });

        if (!recipientExists) {
          throw new Error("User not found");
        }

        const directKey = getDirectKey(currentUserId, recipientId);

        conversation = await Conversation.findOne({
          directKey,
        });

        if (!conversation) {
          try {
            conversation = await Conversation.create({
              participants: [currentUserId, recipientId],
              directKey,
              isGroup: false,
            });
          } catch (error) {
            if (error.code !== 11000) {
              throw error;
            }

            conversation = await Conversation.findOne({
              directKey,
            });
          }
        }

        conversation = await Conversation.findById(conversation._id).populate(
          "participants",
          "name email avatar",
        );
      }

      return callback({
        success: true,
        data: conversation,
      });
    } catch (error) {
      console.error("Create conversation error:", error);

      return callback?.({
        success: false,
        msg: error.message || "Failed to create conversation",
      });
    }
  });

  socket.on("get_conversations", async (callback) => {
    try {
      const currentUserId = socket.data.userId;

      console.log(socket.data.userId);

      if (!currentUserId) {
        throw new Error("Unauthorized");
      }

      const conversations = await Conversation.find({
        participants: currentUserId,
      })
        .populate("participants", "name email avatar")
        .populate("admins", "name email avatar")
        .populate({
          path: "lastMessage",
          populate: {
            path: "sender",
            select: "name avatar",
          },
        })
        .sort({ updatedAt: -1 })
        .lean();

      callback?.({
        success: true,
        data: conversations,
      });
    } catch (error) {
      console.log("Get conversations error:", error.message);

      callback?.({
        success: false,
        msg: error.message || "Failed to fetch conversations",
      });
    }
  });
}

module.exports = registerChatEvents;
