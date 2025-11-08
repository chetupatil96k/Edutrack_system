import React, { useEffect, useState } from "react";
import { useNavigate, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  Loader2,
  Bell,
  LogOut,
  User,
  BookOpen,
  BarChart3,
  ClipboardList,
  FileText,
  Settings,
  Users2,
} from "lucide-react";
import { motion } from "framer-motion";

import TeacherSidebar from "../components/TeacherSidebar";
import ChangePassword from "./teacher/ChangePassword";
import Profile from "./teacher/Profile";
import Attendance from "./teacher/Attendance";
import Assignments from "./teacher/Assignments";
import Notifications from "./teacher/Notification";
import Performance from "./teacher/Performance";
import Results from "./teacher/Results";
import Timetable from "./teacher/Timetable";
import Students from "./teacher/Students";
import Announcements from "./teacher/Announcements";
import LearningResources from "./teacher/Learningresource";
import SettingsPage from "./teacher/Settings";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          toast.error("Please login first!");
          navigate("/teacher-login");
          return;
        }

        const res = await axios.get(`${API_URL}/api/teacher/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeacher(res.data.teacher);

        // Fetch notifications count
        const notif = await axios.get(`${API_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(notif.data.notifications || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load profile");
        navigate("/teacher-login");
      } finally {
        setLoading(false);
      }
    };
    fetchTeacher();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    navigate("/teacher-login");
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <Loader2 className="animate-spin w-12 h-12 text-blue-600" />
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Toaster position="top-right" />
      <TeacherSidebar />

      {/* ---------- MAIN CONTENT ---------- */}
      <div className="flex-1 flex flex-col">
        {/* ======= TOP NAVBAR ======= */}
        <div className="flex justify-between items-center bg-white p-4 shadow-sm border-b sticky top-0 z-50">
          <h2 className="text-xl font-bold text-blue-600">
            EduTrack Teacher Dashboard
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell className="text-gray-700 w-6 h-6 cursor-pointer" />
              {notifications.length > 0 && (
                <span className="absolute -top-2 -right-1 bg-red-600 text-white text-xs px-1.5 rounded-full">
                  {notifications.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
              <User className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700 font-medium">{teacher?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-red-600 hover:text-red-800"
            >
              <LogOut className="w-5 h-5" /> Logout
            </button>
          </div>
        </div>

        {/* ======= PAGE CONTENT ======= */}
        <motion.div
          className="flex-1 p-6 overflow-y-auto"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Routes>
            <Route path="/" element={<DashboardHome teacher={teacher} />} />
            <Route path="profile" element={<Profile teacher={teacher} />} />
            <Route path="students" element={<Students />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="performance" element={<Performance />} />
            <Route path="results" element={<Results />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="resources" element={<LearningResources />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="settings" element={<SettingsPage />} />
          </Routes>
        </motion.div>
      </div>
    </div>
  );
}

// =================== DASHBOARD HOME ===================
function DashboardHome({ teacher }) {
  const cards = [
    {
      title: "Total Students",
      icon: <Users2 className="w-8 h-8 text-blue-600" />,
      count: 120,
      color: "bg-blue-100",
    },
    {
      title: "Assignments Created",
      icon: <ClipboardList className="w-8 h-8 text-green-600" />,
      count: 32,
      color: "bg-green-100",
    },
    {
      title: "Performance Entries",
      icon: <BarChart3 className="w-8 h-8 text-yellow-600" />,
      count: 45,
      color: "bg-yellow-100",
    },
    {
      title: "Learning Resources",
      icon: <BookOpen className="w-8 h-8 text-purple-600" />,
      count: 10,
      color: "bg-purple-100",
    },
  ];

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div>
        <h1 className="text-3xl font-bold text-blue-600">
          Welcome back, {teacher?.name} 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Manage your classes, assignments, and student performance efficiently.
        </p>
      </div>

      {/* ===== Analytics Cards ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.03 }}
            className={`p-5 rounded-2xl shadow-sm ${card.color} border border-gray-200`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="p-2 bg-white rounded-full shadow">{card.icon}</div>
              <span className="text-2xl font-bold text-gray-800">
                {card.count}
              </span>
            </div>
            <p className="text-gray-700 font-medium">{card.title}</p>
          </motion.div>
        ))}
      </div>

      {/* ===== Quick Links ===== */}
      <div className="bg-white p-6 rounded-2xl shadow border">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Quick Access
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: "Manage Assignments", path: "assignments", icon: <ClipboardList /> },
            { name: "View Students", path: "students", icon: <Users2 /> },
            { name: "Performance Reports", path: "performance", icon: <BarChart3 /> },
            { name: "Learning Resources", path: "resources", icon: <BookOpen /> },
            { name: "Notifications", path: "notifications", icon: <Bell /> },
            { name: "Settings", path: "settings", icon: <Settings /> },
          ].map((item, i) => (
            <Link
              key={i}
              to={item.path}
              className="flex items-center gap-3 p-4 rounded-xl border hover:bg-blue-50 hover:border-blue-300 transition"
            >
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                {item.icon}
              </div>
              <p className="font-medium text-gray-700">{item.name}</p>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
