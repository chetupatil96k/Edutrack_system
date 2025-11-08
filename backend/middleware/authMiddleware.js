// backend/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Student = require("../models/Student");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Try to find user in User model first (Admin/Teacher)
    let user = await User.findById(decoded.id).select("-password");

    // If not found, look in Student model
    if (!user) {
      user = await Student.findById(decoded.id).select("-password");
      if (user) {
        req.userType = "student";
      }
    } else {
      req.userType = "user"; // admin or teacher
    }

    // Handle case where no valid user was found
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Attach user object & ID
    req.user = user;
    req.userId = user._id;

    next();
  } catch (err) {
    console.error("❌ Auth Middleware Error:", err.message);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;
