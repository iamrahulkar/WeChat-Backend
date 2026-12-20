const Conversation = require("../models/conversations");
const Message = require("../models/message");

const messageHandler = (socket) => {
  socket.on("send_message", async (data, callback) => {
    try {
      const { conversationId, content, messageType } = data;

      const senderId = socket.data._doc?._id;

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: senderId,
      });

      if (!conversation) {
        throw new Error("Conversation not found");
      }

      if (messageType === "text" && !content?.trim()) {
        throw new Error("Message cannot be empty");
      }

      const recipients = conversation.participants.filter(
        (id) => id.toString() !== senderId.toString(),
      );

      const newMessage = await Message.create({
        conversationId,
        sender: senderId,
        content: content,
        messageType: messageType || "text",

        receipts: recipients.map((userId) => ({
          user: userId,
        })),
      });

      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: newMessage._id,
        lastMessageAt: newMessage.createdAt,
      });

      const populatedMessage = await Message.findById(newMessage._id).populate(
        "sender",
        "name avatar",
      );
    } catch (error) {
      return callback({
        success: false,
        msg: error.message,
      });
    }
  });
};
