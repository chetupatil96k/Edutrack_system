const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Student = require("../models/Student");
const sendEmail = require("../config/nodemailer");

// Utility: Generate unique student ID
function generateStudentId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `STU${year}${randomNum}`;
}

// ✅ Create User + Student
exports.createUser = async (req, res) => {
  try {
    const { name, email, role, branch, studentDetails } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: "Name, email, and role are required" });
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Generate username & password
    let username;
    if (role === "student") {
      username = generateStudentId();
    } else {
      username = name.toLowerCase().split(" ")[0] + Math.floor(Math.random() * 1000);
    }

    const plainPassword = crypto.randomBytes(4).toString("hex");
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // 1️⃣ Create User for login
    const newUser = await User.create({
      name,
      email,
      username,
      password: hashedPassword,
      role,
      branch: role === "student" ? branch : undefined,
      firstLogin: true,
    });

    // 2️⃣ If student, save detailed info in Student model
    if (role === "student") {
      const newStudent = new Student({
        ...studentDetails,
        email,
        branch,
        rollNumber: username, // same as username
        registrationNumber: studentDetails?.registrationNumber || "",
        portalEmail: email,
        portalPassword: plainPassword,
      });
      await newStudent.save();
    }

    // 3️⃣ Send credentials via email
    try {
      await sendEmail(email, username, plainPassword);
    } catch (emailErr) {
      console.error("Email sending failed:", emailErr.message);
      return res.status(500).json({
        message: "User created but email sending failed",
        user: newUser,
      });
    }

    res.status(201).json({
      message: "✅ User created and credentials sent via email.",
      user: newUser,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate field value entered" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// Get all teachers
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }).select("name email username branch");
    res.json({ teachers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all students (from Student model for full info)
// ✅ Get all students (properly formatted for frontend)
exports.getStudents = async (req, res) => {
  try {
    // Populate only essential user fields
    const students = await Student.find().populate("userId", "username email");

    const formatted = students.map((s) => ({
      _id: s._id,
      studentId: s.userId?.username || s.systemInfo?.rollNumber || "N/A",
      firstName: s.personalInfo?.firstName || "N/A",
      lastName: s.personalInfo?.lastName || "N/A",
      email: s.contactInfo?.email || s.userId?.email || "N/A",
      branch: s.admissionInfo?.branch || "N/A",
      program: s.admissionInfo?.program || "N/A",
      year: s.admissionInfo?.yearOrSemester || "N/A",
      admissionNumber: s.admissionInfo?.admissionNumber || "N/A",
      dob: s.personalInfo?.dob || "N/A",
      gender: s.personalInfo?.gender || "N/A",
      mobile: s.contactInfo?.studentMobile || "N/A",
    }));

    res.json({ students: formatted });
  } catch (err) {
    console.error("❌ Error fetching students:", err);
    res.status(500).json({ message: err.message });
  }
};




