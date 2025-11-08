const mongoose = require("mongoose");

const perfSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: String,
  title: String,
  marks: Number,
  status: { type: String, enum: ["pending","completed"], default: "completed" },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Performance", perfSchema);
