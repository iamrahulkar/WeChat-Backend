const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
  } catch (error) {
    console.log("Error while connecting to the database", error);
    throw new Error(error);
  }
}

export default connectDB;
