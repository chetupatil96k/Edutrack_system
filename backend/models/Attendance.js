const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  date: Date,
  status: { type: String, enum: ["present", "absent", "leave"], default: "present" },
});

module.exports = mongoose.model("Attendance", AttendanceSchema);
