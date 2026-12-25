const express = require("express");
const app = express();
const cors = require("cors");
const authRouter = require("./routes/auth");
const connectDB = require("./config/database");
const initializeSocket = require("./socket/socket");
const dotenv = require("dotenv");
const mediaUploadRouter = require("./routes/media");
const conversationRouter = require("./routes/conversation");
dotenv.config();

const PORT = 3000;

app.use(express.json());
app.use(cors());

app.use("/auth", authRouter);
app.use("/api/media", mediaUploadRouter);
app.use("/api/conversations", conversationRouter);

app.get("/", (req, res) => {
  res.send("app is working");
});

connectDB()
  .then(() => {
    console.log("Database connected successfully");
    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
    const io = initializeSocket(server);
  })
  .catch((error) => {
    console.log("Error while connecting to the database", error);
  });
