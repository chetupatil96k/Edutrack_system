const mongoose = require("mongoose");
require("dotenv").config();
const User = require("../models/User");
const Notification = require("../models/Notification");
const Assignment = require("../models/Assignment");
const Attendance = require("../models/Attendance");
const Timetable = require("../models/Timetable");
const Result = require("../models/Result");
const bcrypt = require("bcryptjs");

const MONGO = process.env.MONGO_URI || "mongodb://localhost:27017/edutrack";

(async () => {
  try {
    await mongoose.connect(MONGO);
    // create demo student
    await User.deleteMany({});
    const salt = await bcrypt.genSalt(10);
    const pw = await bcrypt.hash("password123", salt);
    const student = new User({ name: "Demo Student", email: "student@demo.com", password: pw, role: "student" });
    await student.save();

    // notifications
    await Notification.deleteMany({});
    await Notification.create([
      { title: "Welcome", message: "Welcome to EduTrack!", studentId: student._id },
      { title: "Holiday", message: "College holiday on Friday", studentId: null },
    ]);

    // assignments
    await Assignment.deleteMany({});
    await Assignment.create([
      { title: "ML Assignment 1", description: "Implement KNN", dueDate: new Date(Date.now() + 7*24*3600*1000), course: "ML" },
    ]);

    // attendance
    await Attendance.deleteMany({});
    await Attendance.create([
      { studentId: student._id, date: new Date(), status: "present" },
    ]);

    // timetable
    await Timetable.deleteMany({});
    await Timetable.create([
      { day: "Monday", course: "ML", startTime: "10:00", endTime: "11:30", venue: "Room 101" },
      { day: "Tuesday", course: "Cloud", startTime: "11:45", endTime: "13:00", venue: "Room 102" },
    ]);

    // results
    await Result.deleteMany({});
    await Result.create([
      { studentId: student._id, subject: "AI", marks: 88, examDate: new Date("2025-03-10") },
    ]);

    console.log("Seeded demo data");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
