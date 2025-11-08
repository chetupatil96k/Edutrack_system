const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const user = await User.findOne({ email: "chetanpawar0963@gmail.com" });
    if (!user) return console.log("Admin not found!");

    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    user.password = hashedPassword;
    await user.save();

    console.log("✅ Admin password hashed successfully!");
    process.exit();
  })
  .catch(err => console.error(err));
