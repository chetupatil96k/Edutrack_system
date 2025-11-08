const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const jwt = require("jsonwebtoken");

// ========================
// Auth Middleware
// ========================
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // store teacher info in req.user
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// ========================
// GET all notifications
// ========================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.status(200).json({ notifications });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch notifications", error: err.message });
  }
});

// ========================
// POST create notification
// ========================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message)
      return res.status(400).json({ message: "Title and message are required" });

    const notification = new Notification({
      title,
      message,
      studentId: null, // broadcast
    });

    await notification.save();
    res.status(201).json({ message: "Notification sent successfully", notification });
  } catch (err) {
    res.status(500).json({ message: "Failed to create notification", error: err.message });
  }
});

// ========================
// PUT mark notification as read
// ========================
router.put("/:id/read", authMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.status(200).json({ message: "Notification marked as read", notification });
  } catch (err) {
    res.status(500).json({ message: "Failed to mark as read", error: err.message });
  }
});

// ========================
// DELETE notification
// ========================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.status(200).json({ message: "Notification deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete notification", error: err.message });
  }
});

module.exports = router;
