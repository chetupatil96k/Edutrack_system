const mongoose = require("mongoose");

const ResultSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  subject: String,
  marks: Number,
  maxMarks: { type: Number, default: 100 },
  examDate: Date,
});

module.exports = mongoose.model("Result", ResultSchema);
