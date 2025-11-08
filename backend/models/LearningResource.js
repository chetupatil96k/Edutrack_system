// models/LearningResource.js
const mongoose = require("mongoose");

const LearningResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  subject: String,
  fileUrl: String, // uploaded file link or video URL
  branch: { type: String, required: true }, // ✅ new field to restrict by branch
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("LearningResource", LearningResourceSchema);
