const express = require("express");
const app = express();
const cors = require("cors");
const authRouter = require("./routes/auth");

const PORT = 3000;

app.use(express.json());
app.use(cors());

app.use("/auth", authRouter);

app.get("/", (req, res) => {
  res.send("app is working");
});

app.listen(PORT, () => {
  console.log("server is listening to the port 3000");
});
