const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const studentController = require("../controllers/studentController");
const authMiddleware = require("../middleware/authMiddleware");

// ========================
// 🧠 Student Login
// ========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find student by email in nested field
    const student = await Student.findOne({ "contactInfo.email": email });
    if (!student) {
      return res.status(400).json({ message: "Student not found" });
    }

    console.log("Email:", email);
    console.log("Password from frontend:", password);
    console.log("Hashed password from DB:", student.password);

    // Ensure password exists in DB
    if (!student.password) {
      return res.status(400).json({ message: "Password not set for this student" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: student._id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Success response
    res.json({
      message: "Login successful",
      token,
      user: {
        id: student._id,
        name: `${student.personalInfo.firstName} ${student.personalInfo.lastName}`,
        email: student.contactInfo.email,
        branch: student.admissionInfo.branch,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ========================
// 🔒 Change Password
// ========================
router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both current and new passwords are required" });
    }

    // Find student by ID
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Compare current password
    const isMatch = await bcrypt.compare(currentPassword, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    // Hash and save new password
    student.password = await bcrypt.hash(newPassword, 10);
    await student.save();

    res.json({ message: "Password updated successfully!" });
  } catch (err) {
    console.error("Change Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ========================
// 🧩 Protected Routes
// ========================
router.get("/profile", authMiddleware, studentController.getProfile);
router.get("/notifications", authMiddleware, studentController.getNotifications);
router.put("/notifications/:id/read", authMiddleware, studentController.markNotificationRead);
router.get("/assignments", authMiddleware, studentController.getAssignments);
router.get("/attendance", authMiddleware, studentController.getAttendance);
router.get("/timetable", authMiddleware, studentController.getTimetable);
router.get("/results", authMiddleware, studentController.getResults);
router.get("/students", authMiddleware, studentController.getStudents);
router.get("/resources", authMiddleware, studentController.getLearningResources);
// ========================
// 📊 Student Performance (future ML Integration)
// ========================
router.get("/performance", authMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Replace this with ML-based performance data later
    res.json({ performance: student.performance || [] });
  } catch (error) {
    console.error("Performance Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
