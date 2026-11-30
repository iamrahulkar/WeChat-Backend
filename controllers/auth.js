const User = require("../models/user");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return res
        .status(400)
        .json({ success: false, msg: "User already exists" });
    }

    const hashedPasseword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name,
      email,
      password: hashedPasseword,
    });

    const token = generateToken(newUser);

    return res.status(201).json({ success: true, token });
  } catch (error) {
    console.log("error : ", error);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, msg: "User doesn't exists" });
    }

    if (!password) {
      return res
        .status(400)
        .json({ success: false, msg: "Please provide a vaild password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, msg: "Please provide valid credentials" });
    }

    const token = generateToken(user);

    return res.status(200).json({ success: true, token });
  } catch (error) {
    console.log("error :", error);
    return res.status(500).json({ success: false, msg: "Server error" });
  }
};

module.exports = { registerUser, loginUser };
