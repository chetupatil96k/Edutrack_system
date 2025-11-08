const express = require("express"); 
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

// Admin controller
const { createUser, getTeachers } = require("../controllers/adminController");

// Student controller
const { addStudent, getStudents } = require("../controllers/studentController");

// ===== Routes =====

// Admin routes
router.post("/createUser", authMiddleware, createUser); // create any user (teacher/student)
router.get("/teachers", authMiddleware, getTeachers);

// Student routes
router.post("/students", authMiddleware, addStudent); // add new student
router.get("/students", authMiddleware, getStudents); // get all students

module.exports = router;
