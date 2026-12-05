const dotenv = require("dotenv");
dotenv.config();
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const registerUserEvents = require("./userEvents");

const intializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication error: Token is missing"));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return next(new Error("Authentication error: Invalid token"));
      }

      let userData = decoded.user;
      socket.data = userData;
      socket.data.userId = userData._id || userData.id;
      next();
    });

    io.on("connection", (socket) => {
      console.log("A user connected", socket.id);

      registerUserEvents(socket);

      socket.on("disconnect", () => {
        console.log("A user disconnected", socket.id);
      });
    });
  });

  return io;
};

module.exports = intializeSocket;
