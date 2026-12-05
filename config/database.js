const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect("mongodb+srv://batman30jan2002_db_user:mv4gjDqOVpI7kr4e@backend-cluster.bc9wsrt.mongodb.net/WeChatApp")
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
}

module.exports = connectDB;
