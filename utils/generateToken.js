const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const generateToken = (user) => {
  const { password, ...userData } = user;

  const token = jwt.sign({ user: userData }, process.env.JWT_SECRET, {
    expiresIn: "1m",
  });

  return token;
};

module.exports = generateToken;
