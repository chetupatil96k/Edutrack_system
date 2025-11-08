const mongoose = require("mongoose");

const AssignmentSchema = new mongoose.Schema({
  title: String,
  description: String,
  subject:String,
  dueDate: Date,
  course: String,
  createdAt: { type: Date, default: Date.now },
  fileUrl: String,
   teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, 
});

module.exports = mongoose.model("Assignment", AssignmentSchema);
