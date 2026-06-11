const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/user.model");

const router = express.Router();

router.get("/register", (req, res) => {
  res.render("register");
});

router.get("/login", (req, res) => {
  res.render("login");
});

router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  const existingUser =
    await User.findOne({ email }) ||
    await User.findOne({ username });

  if (existingUser) {
    return res.send("User already exists");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    username,
    email,
    password: hashPassword
  });

  const token = jwt.sign(
    { userId: newUser._id },
    process.env.JWT_SECRET
  );

  res.cookie("token", token);

  res.send("Registration Successful");
});

router.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.send("User not found");
  }

  const match = await bcrypt.compare(
    password,
    user.password
  );

  if (!match) {
    return res.send("Invalid Password");
  }

  const token = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET
  );

  res.cookie("token", token);

  res.send("Login Successful");
});

module.exports = router;