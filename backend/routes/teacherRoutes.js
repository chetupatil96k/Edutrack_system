const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Assignment = require("../models/Assignment");
const Attendance = require("../models/Attendance");
const Notification = require("../models/Notification");
const Performance = require("../models/Performance");
const Result = require("../models/Result");
const Timetable = require("../models/Timetable");
const LearningResource = require("../models/LearningResource");
const Student= require ("../models/Student")

const router = express.Router();

// ========================
// Teacher Login
// ========================
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const teacher = await User.findOne({ email, role: "teacher" });
    if (!teacher) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: teacher._id, role: "teacher" }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        username: teacher.username,
        role: teacher.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ========================
// Auth middleware for teacher
// ========================
const authTeacher = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "teacher") return res.status(403).json({ message: "Access denied" });
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    res.status(401).json({ message: "Invalid token" });
  }
};

// ========================
// Profile & Password
// ========================
router.get("/profile", authTeacher, async (req, res) => {
  try {
    const teacher = await User.findById(req.user.id).select("-password");
    res.json({ teacher });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/update-profile", authTeacher, async (req, res) => {
  try {
    const { name, email, branch } = req.body;
    const teacher = await User.findById(req.user.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    teacher.name = name || teacher.name;
    teacher.email = email || teacher.email;
    teacher.branch = branch || teacher.branch;
    await teacher.save();
    res.json({ message: "Profile updated successfully", teacher });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/change-password", authTeacher, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const teacher = await User.findById(req.user.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    const isMatch = await bcrypt.compare(oldPassword, teacher.password);
    if (!isMatch) return res.status(400).json({ message: "Old password incorrect" });

    teacher.password = await bcrypt.hash(newPassword, 10);
    await teacher.save();
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ========================
// Add New Performance
// ========================
// ========================
// Add New Performance
// ========================
router.post("/performance", authTeacher, async (req, res) => {
  try {
    const { studentId, subject, title, marks } = req.body;
    console.log("Incoming performance data:", req.body);

    if (!studentId || !subject || !title || !marks) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ Verify the student exists
    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
      return res.status(404).json({ message: "Student not found" });
    }

    // ✅ Create performance record with correct schema fields
    const newPerformance = await Performance.create({
      student: studentId, // use `student` not `studentId`
      teacher: req.user.id, // use `teacher` not `teacherId`
      subject,
      title,
      marks,
    });

    console.log("✅ Performance saved:", newPerformance);
    res.status(201).json({
      message: "Performance added successfully",
      performance: newPerformance,
    });
  } catch (err) {
    console.error("❌ Add Performance Error:", err);
    res.status(500).json({ message: "Failed to add performance", error: err.message });
  }
});




// ========================
// Teacher Performance Route
// ========================
router.get("/performance", authTeacher, async (req, res) => {
  try {
    const performances = await Performance.find()
      .populate("student", "personalInfo.firstName personalInfo.lastName contactInfo.email")
      .populate("teacher", "name email");
    res.json({ performances });
  } catch (err) {
    console.error("Performance Error:", err.message);
    res.status(500).json({ message: "Failed to fetch performance data" });
  }
});


// ========================
// Get Students (for teacher)
// ========================
router.get("/students", authTeacher, async (req, res) => {
  try {
    const students = await Student.find().select(
      "personalInfo.firstName personalInfo.lastName contactInfo.email admissionInfo.branch"
    );

    
    return res.status(200).json({ students });
  } catch (err) {
    console.error("❌ Error fetching students:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});


// ========================
// Teacher Assignments Routes
// ========================
router.post("/assignments", authTeacher, async (req, res) => {
  try {
    const { title, description, dueDate, subject } = req.body;
    if (!title || !description || !dueDate || !subject) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newAssignment = await Assignment.create({
      teacher: req.user.id,
      title,
      description,
      dueDate,
      subject,
      teacher:req.user.id,
    });

    res.status(201).json({
      message: "Assignment created successfully",
      assignment: newAssignment,
    });
  } catch (err) {
    console.error("❌ Add Assignment Error:", err);
    res.status(500).json({ message: "Failed to add assignment", error: err.message });
  }
});

router.get("/assignments", authTeacher, async (req, res) => {
  try {
    const assignments = await Assignment.find({ teacher: req.user.id })
      .sort({ createdAt: -1 });
    res.json({ assignments });
  } catch (err) {
    console.error("❌ Fetch Assignments Error:", err);
    res.status(500).json({ message: "Failed to fetch assignments" });
  }
});

router.get("/assignments", authTeacher, async (req, res) => {
  try {
    const assignments = await Assignment.find({ teacher: req.user.id }).sort({ dueDate: 1 });
     console.log("📚 Assignments fetched:", assignments.length);
    res.status(200).json({ assignments });
  } catch (err) {
    console.error("❌ Fetch Assignments Error:", err);
    res.status(500).json({ message: "Failed to fetch assignments" });
  }
});


// ========================
// 📚 Learning Resources Routes
// ========================
// ========================
// 📚 Add new learning resource (with branch)
// ========================
router.post("/resources", authTeacher, async (req, res) => {
  try {
    const { title, description, subject, fileUrl, branch } = req.body;

    if (!title || !subject || !branch) {
      return res
        .status(400)
        .json({ message: "Title, subject, and branch are required" });
    }

    const newResource = await LearningResource.create({
      title,
      description,
      subject,
      fileUrl,
      branch,
      teacher: req.user.id, // logged-in teacher
    });

    console.log("✅ Resource created:", newResource);
    res.status(201).json({
      message: "Resource added successfully",
      resource: newResource,
    });
  } catch (err) {
    console.error("❌ Add Resource Error:", err);
    res.status(500).json({ message: "Failed to add resource" });
  }
});

// ========================
// 📚 Get all resources (teacher-specific)
// ========================
router.get("/resources", authTeacher, async (req, res) => {
  try {
    const resources = await LearningResource.find({ teacher: req.user.id })
      .populate("teacher", "name email")
      .sort({ createdAt: -1 });

    res.json({ resources });
  } catch (err) {
    console.error("❌ Fetch Resource Error:", err.message);
    res.status(500).json({ message: "Failed to fetch resources" });
  }
});

// ========================
// 📚 Update learning resource
// ========================
router.put("/resources/:id", authTeacher, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, subject, fileUrl, branch } = req.body;

    const resource = await LearningResource.findOneAndUpdate(
      { _id: id, teacher: req.user.id },
      { title, description, subject, fileUrl, branch },
      { new: true }
    );

    if (!resource)
      return res.status(404).json({ message: "Resource not found" });

    res.json({ message: "Resource updated successfully", resource });
  } catch (err) {
    console.error("❌ Update Resource Error:", err.message);
    res.status(500).json({ message: "Failed to update resource" });
  }
});

// ========================
// 📚 Delete learning resource
// ========================
router.delete("/resources/:id", authTeacher, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await LearningResource.findOneAndDelete({
      _id: id,
      teacher: req.user.id,
    });

    if (!deleted)
      return res.status(404).json({ message: "Resource not found" });

    res.json({ message: "Resource deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Resource Error:", err.message);
    res.status(500).json({ message: "Failed to delete resource" });
  }
});


// ========================
// 📅 Teacher Attendance Routes
// ========================
router.get("/attendance", authTeacher, async (req, res) => {
  try {
    const { date, branch } = req.query;

    // Build filters dynamically
    let filter = {};
    if (date) filter.date = new Date(date);
    if (branch) filter.branch = branch;

    const attendance = await Attendance.find(filter)
      .populate("studentId", "personalInfo.firstName personalInfo.lastName admissionInfo.branch")
      .sort({ date: -1 });

    res.status(200).json({ attendance });
  } catch (err) {
    console.error("❌ Fetch Attendance Error:", err.message);
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
});

// ✅ Mark or Update Attendance
router.post("/attendance/mark", authTeacher, async (req, res) => {
  try {
    const { attendance } = req.body; // Array of { studentId, status, date }

    if (!attendance || !Array.isArray(attendance)) {
      return res.status(400).json({ message: "Attendance data required" });
    }

    const saved = await Promise.all(
      attendance.map(async (entry) => {
        if (!entry.studentId || !entry.date || !entry.status)
          return null;

        return Attendance.findOneAndUpdate(
          { studentId: entry.studentId, date: entry.date },
          { status: entry.status },
          { upsert: true, new: true }
        );
      })
    );

    res.status(201).json({
      message: "Attendance marked successfully",
      attendance: saved.filter(Boolean),
    });
  } catch (err) {
    console.error("❌ Mark Attendance Error:", err.message);
    res.status(500).json({ message: "Failed to mark attendance" });
  }
});

// ❌ Delete Attendance Record
router.delete("/attendance/:id", authTeacher, async (req, res) => {
  try {
    await Attendance.findByIdAndDelete(req.params.id);
    res.json({ message: "Attendance record deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Attendance Error:", err.message);
    res.status(500).json({ message: "Failed to delete attendance" });
  }
});

// ========================
// 🗓️ Teacher Timetable Routes
// ========================

// ➕ Add new timetable entry
router.post("/timetable", authTeacher, async (req, res) => {
  try {
    const { branch, semester, day, subject, startTime, endTime, roomNo } = req.body;

    if (!branch || !semester || !day || !subject || !startTime || !endTime) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const timetable = await Timetable.create({
      branch,
      semester,
      day,
      subject,
      startTime,
      endTime,
      roomNo,
      teacherId: req.user.id,
    });

    res.status(201).json({ message: "Timetable entry created successfully", timetable });
  } catch (err) {
    console.error("❌ Timetable Creation Error:", err);
    res.status(500).json({ message: "Failed to create timetable" });
  }
});

// 📋 Get all timetables (for teacher)
router.get("/timetable", authTeacher, async (req, res) => {
  try {
    const timetables = await Timetable.find({ teacherId: req.user.id })
      .populate("teacherId", "name email")
      .sort({ day: 1, startTime: 1 });

    res.json({ timetables });
  } catch (err) {
    console.error("❌ Fetch Timetable Error:", err.message);
    res.status(500).json({ message: "Failed to fetch timetables" });
  }
});

// ❌ Delete timetable entry
router.delete("/timetable/:id", authTeacher, async (req, res) => {
  try {
    const deleted = await Timetable.findOneAndDelete({
      _id: req.params.id,
      teacherId: req.user.id,
    });

    if (!deleted) return res.status(404).json({ message: "Timetable not found" });

    res.json({ message: "Timetable entry deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Timetable Error:", err.message);
    res.status(500).json({ message: "Failed to delete timetable" });
  }
});

// ========================
// 📊 Result Management Routes
// ========================
router.post("/results", authTeacher, async (req, res) => {
  try {
    const { studentId, subject, marks, maxMarks, examDate } = req.body;

    if (!studentId || !subject || !marks || !examDate)
      return res.status(400).json({ message: "All fields are required" });

    const newResult = await Result.create({
      studentId,
      subject,
      marks,
      maxMarks: maxMarks || 100,
      examDate,
    });

    res.status(201).json({
      message: "Result added successfully",
      result: newResult,
    });
  } catch (err) {
    console.error("❌ Add Result Error:", err);
    res.status(500).json({ message: "Failed to add result" });
  }
});

router.get("/results", authTeacher, async (req, res) => {
  try {
    const results = await Result.find()
      .populate("studentId", "personalInfo.firstName personalInfo.lastName contactInfo.email")
      .sort({ examDate: -1 });
    res.json({ results });
  } catch (err) {
    console.error("❌ Fetch Results Error:", err);
    res.status(500).json({ message: "Failed to fetch results" });
  }
});

router.delete("/results/:id", authTeacher, async (req, res) => {
  try {
    const deleted = await Result.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Result not found" });
    res.json({ message: "Result deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Result Error:", err);
    res.status(500).json({ message: "Failed to delete result" });
  }
});







module.exports = router;
