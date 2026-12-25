const mongoose = require("mongoose");
const Conversation = require("../models/conversations");

const getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
    })
      .populate("participants", "name avatar phoneNumber")
      .populate("admins", "name avatar")
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: "name avatar",
        },
      });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.log("Get conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversation",
    });
  }
};

module.exports = getConversation;
