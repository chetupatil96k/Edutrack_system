const Student = require("../models/Student");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const sendEmail = require("../config/nodemailer");
const User = require("../models/User");
const Notification = require("../models/Notification");
const Assignment = require("../models/Assignment");
const Attendance = require("../models/Attendance");
const Timetable = require("../models/Timetable");
const Result = require("../models/Result");
const LearningResource = require("../models/LearningResource");


// Utility: Generate unique student ID
function generateStudentId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `STU${year}${randomNum}`;
}

// ========================
// Add New Student
// ========================
exports.addStudent = async (req, res) => {
  try {
    const {
      personalInfo,
      contactInfo,
      admissionInfo,
      academicBackground,
      parentInfo,
      hostelInfo,
      feeInfo,
      systemInfo,
      electiveSubjects,
      extracurricularPreferences,
    } = req.body;

    // Validate required fields
    if (
      !personalInfo?.firstName ||
      !personalInfo?.lastName ||
      !contactInfo?.email ||
      !admissionInfo?.branch
    ) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // Check duplicate email
    const existing = await Student.findOne({
      "contactInfo.email": contactInfo.email,
    });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    // Generate student ID and random password
    const studentId = generateStudentId();
    const plainPassword = crypto.randomBytes(4).toString("hex");
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Create new student (✅ include password)
    const newStudent = await Student.create({
      userId: req.user ? req.user._id : null,
      personalInfo,
      contactInfo,
      admissionInfo,
      academicBackground: academicBackground || {},
      parentInfo: parentInfo || {},
      hostelInfo: hostelInfo || {},
      feeInfo: feeInfo || {},
      systemInfo: systemInfo || {},
      electiveSubjects: electiveSubjects || [],
      extracurricularPreferences: extracurricularPreferences || [],
      password: hashedPassword, // ✅ added
    });

    // Send credentials via email
    try {
      await sendEmail(contactInfo.email, studentId, plainPassword);
    } catch (err) {
      console.error("Email send failed:", err.message);
      return res.status(500).json({
        message: "Student created but email sending failed",
        student: newStudent,
      });
    }

    res.status(201).json({
      message:
        "✅ Student created successfully and credentials sent via email",
      student: newStudent,
    });
  } catch (err) {
    console.error("AddStudent Error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ========================
// Get All Students
// ========================
exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find({}).select("-password");
    res.status(200).json({ students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ========================
// Get Student Profile
// ========================
exports.getProfile = async (req, res) => {
  try {


    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized: No user found" });
    }

    const student = await Student.findById(req.user._id).select("-password");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({ user: student });
  } catch (err) {
    console.error("❌ getProfile error:", err.message);
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
};


// ========================
// Placeholder Endpoints
// ========================
// Get Student Notifications
// ========================
// ========================
// 📢 Get Student Notifications
// ========================
exports.getNotifications = async (req, res) => {
  try {
    const studentId = req.user?._id; // from token
    if (!studentId) {
      return res.status(401).json({ message: "Unauthorized - no student ID" });
    }

    // Fetch notifications sent directly to this student OR global (no studentId)
    const notifications = await Notification.find({
      $or: [{ studentId }, { studentId: null }],
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ notifications });
  } catch (err) {
    console.error("❌ Get Notifications Error:", err);
    res.status(500).json({ message: "Failed to load notifications" });
  }
};

// ========================
// ✅ Mark Notification as Read
// ========================
exports.markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = req.user?._id;

    if (!id) {
      return res.status(400).json({ message: "Notification ID missing" });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, $or: [{ studentId }, { studentId: null }] },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ message: "Notification marked as read", notification });
  } catch (err) {
    console.error("❌ Mark Notification Read Error:", err);
    res.status(500).json({ message: "Failed to mark notification" });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    // Fetch all assignments assigned to this student’s branch or all (if broadcast)
    const student = req.user?.role === "student" 
      ? await Student.findById(req.user.id).select("admissionInfo.branch")
      : null;

    const branch = student?.admissionInfo?.branch || null;

    const assignments = await Assignment.find(
      branch ? { $or: [{ branch }, { branch: "All" }] } : {}
    ).sort({ dueDate: 1 });

    res.status(200).json({ assignments });
  } catch (err) {
    console.error("❌ Get Assignments Error:", err);
    res.status(500).json({ message: "Failed to fetch assignments" });
  }
};


// ========================
// 📅 Get Student Attendance (Real DB)
// ========================
exports.getAttendance = async (req, res) => {
  try {
    // Find attendance records for the logged-in student
    const attendance = await Attendance.find({ studentId: req.user.id })
      .sort({ date: -1 }); // latest first

    if (!attendance || attendance.length === 0) {
      return res.status(200).json({ attendance: [] });
    }

    res.status(200).json({ attendance });
  } catch (err) {
    console.error("❌ Attendance Fetch Error:", err);
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
};
// ========================
// 📅 Get Student Timetable (Fixed)
// ========================
exports.getTimetable = async (req, res) => {
  try {
    const admission = req.user.admissionInfo || {};
    let { branch, semester, yearOrSemester } = admission;
    semester = semester || yearOrSemester || "";

    const normalize = (str = "") =>
      str.toString().toLowerCase().replace(/\s|[^a-z0-9]/gi, "");

    const normBranch = normalize(branch);
    const normSem = normalize(semester);

    if (!normBranch || !normSem) {
      console.log("❌ Missing branch/semester:", admission);
      return res.status(400).json({ message: "Branch or semester info missing" });
    }

    console.log(`📚 Fetching timetable for: ${normBranch} - ${normSem}`);

    // 🧠 Load all timetables and filter manually (safer fuzzy match)
    const all = await Timetable.find({});
    const filtered = all.filter((t) => {
      const tbBranch = normalize(t.branch);
      const tbSem = normalize(t.semester);
      return (
        normBranch.includes(tbBranch) ||
        tbBranch.includes(normBranch) ||
        normBranch.includes("aids") && tbBranch.includes("aids") // handle AI&DS ↔ AIDS
      ) && (
        normSem.includes(tbSem) ||
        tbSem.includes(normSem) ||
        normSem.includes("1") && tbSem.includes("1") // handle FE - Sem 1 ↔ 1
      );
    });

    console.log(`✅ Timetable found: ${filtered.length}`);
    res.status(200).json({ timetable: filtered });
  } catch (err) {
    console.error("❌ Get Timetable Error:", err);
    res.status(500).json({ message: "Failed to fetch timetable" });
  }
};


// ========================
// 📚 Get Learning Resources (Branch Specific)
// ========================
exports.getLearningResources = async (req, res) => {
  try {
    // 🧠 Fetch full student info (not just from token)
    const student = await Student.findById(req.user.id);
    const branch = student?.admissionInfo?.branch;

    if (!branch) {
      console.log("❌ Missing branch for student:", req.user?._id);
      return res.status(400).json({ message: "Student branch not found" });
    }

    const normalize = (str = "") =>
      str.toString().toLowerCase().replace(/\s|[^a-z0-9]/gi, "");
    const normBranch = normalize(branch);

    console.log(`🎓 Fetching learning resources for: ${normBranch}`);

    const allResources = await LearningResource.find({})
      .populate("teacher", "name email")
      .sort({ createdAt: -1 });

    // ✅ Include all resources that match OR have no branch
    const filtered = allResources.filter((r) => {
      const resBranch = normalize(r.branch || "");
      return (
        !r.branch || // show global resources
        normBranch.includes(resBranch) ||
        resBranch.includes(normBranch) ||
        (normBranch.includes("aids") && resBranch.includes("aids"))
      );
    });

    console.log(`✅ Learning resources found: ${filtered.length}`);
    res.status(200).json({ resources: filtered });
  } catch (err) {
    console.error("❌ Get Learning Resources Error:", err);
    res.status(500).json({ message: "Failed to fetch learning resources" });
  }
};







// ========================
// 🧮 Get Student Results
// ========================
exports.getResults = async (req, res) => {
  try {
    const studentId = req.user._id;
    const results = await Result.find({ studentId }).sort({ examDate: -1 });

    if (!results.length)
      return res.status(200).json({ results: [], message: "No results found" });

    res.json({ results });
  } catch (err) {
    console.error("❌ Get Results Error:", err);
    res.status(500).json({ message: "Failed to fetch results" });
  }
};