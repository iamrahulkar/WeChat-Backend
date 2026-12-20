const dotenv = require("dotenv");
dotenv.config();

const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const { registerUserEvents, getContactsEvent } = require("./userEvents");
const registerChatEvents = require("./chatEvents");

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Token is missing"));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        console.log("2. JWT verification failed:", err.message);
        return next(new Error("Invalid token"));
      }

      const userData = decoded.user;

      if (!userData) {
        return next(new Error("User data missing"));
      }

      socket.data.user = userData;
      socket.data.userId = userData?._id || userData?.id || userData?._doc?._id;

      next();
    });
  });

  io.on("connection", (socket) => {
    console.log("SOCKET CONNECTED : ", socket.id);

    registerUserEvents(socket);
    getContactsEvent(socket);
    registerChatEvents(socket);

    socket.on("disconnect", () => {
      console.log("SOCKET DISCONNECTED : ", socket.id);
    });
  });

  return io;
};

module.exports = initializeSocket;
