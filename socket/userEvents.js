const User = require("../models/user");
const generateToken = require("../utils/generateToken");

function registerUserEvents(socket) {
  socket.on("updateUserProfile", async (data) => {
    const { name, avatar } = data;

    const userId = socket.data._doc._id;

    if (!userId) {
      return socket.emit("updateUserProfile", {
        success: false,
        msg: "Unauthorised user. Please login again",
      });
    }

    try {
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { name, avatar },
        { new: true },
      );

      const newToken = generateToken(updatedUser);

      socket.emit("updateUserProfile", {
        success: true,
        data: { token: newToken },
        msg: "User updated successfully",
      });
    } catch (error) {
      return socket.emit("updateUserProfile", {
        success: false,
        msg: "Error while updating profile.",
      });
    }
  });
}

module.exports = registerUserEvents;
