const User = require("../models/user");
const generateToken = require("../utils/generateToken");

function registerUserEvents(socket) {
  socket.on("updateProfile", async (data, callback) => {
    try {
      const { name, avatar } = data;

      const userId = socket.data._doc?._id;

      if (!userId) {
        return callback({
          success: false,
          msg: "Unauthorized. Please login again.",
        });
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { name, avatar },
        { new: true, runValidators: true },
      );

      if (!updatedUser) {
        return callback({
          success: false,
          msg: "User not found.",
        });
      }

      const newToken = generateToken(updatedUser);

      return callback({
        success: true,
        data: {
          token: newToken,
          user: updatedUser,
        },
        msg: "User updated successfully",
      });
    } catch (error) {
      console.error("Profile update error:", error);

      return callback({
        success: false,
        msg: "Error while updating profile.",
      });
    }
  });
}

function getContactsEvent(socket) {
  socket.on("get_contacts", async (callback) => {
    try {
      const currentUserId = socket.data.user._doc._id;

      if (!currentUserId) {
        throw new Error("Unauthorized");
      }

      const allUsers = await User.find(
        { _id: { $ne: currentUserId } },
        { password: 0 },
      ).lean();

      const contacts = allUsers.map((user) => {
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        };
      });

      return callback?.({
        success: true,
        data: contacts,
      });
    } catch (error) {
      console.error("Get contacts error:", error);

      return callback?.({
        success: false,
        msg: "Error while getting contacts",
      });
    }
  });
}

module.exports = { registerUserEvents, getContactsEvent };
