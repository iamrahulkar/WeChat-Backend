const User = require("../models/user");
const generateToken = require("../utils/generateToken");

function registerUserEvents(socket) {
  socket.on("updateProfile", async (data, callback) => {
    console.log("Profile update request:", socket.id);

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

module.exports = registerUserEvents;
