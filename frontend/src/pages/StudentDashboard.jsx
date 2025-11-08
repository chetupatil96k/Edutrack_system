import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Bell,
  GraduationCap,
  Loader2,
  User,
  Settings,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";
import { useNavigate, Routes, Route, Outlet } from "react-router-dom";
import StudentSidebar from "../components/StudentSidebar";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ✅ Import Pages
import Profile from "./student/Profile";
import Notifications from "./student/Notification";
import Assignments from "./student/Assignments";
import Attendance from "./student/Attendance";
import Timetable from "./student/Timetable";
import Results from "./student/Results";
import ChangePassword from "./student/ChangePassword";
import SettingsPage from "./student/Setting";
import LearningResource from "./student/LearningResources";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [performance, setPerformance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("user"));

        if (!token || !userData) {
          toast.error("Please login first!");
          navigate("/student-login");
          return;
        }

        setStudent(userData);

        const [perfRes, notifRes] = await Promise.all([
          axios.get(`${API_URL}/api/student/performance`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_URL}/api/student/notifications`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setPerformance(perfRes.data.performance || []);
        setAnnouncements(notifRes.data.notifications || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchStudentData();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-100 to-indigo-200">
        <Loader2 className="animate-spin w-12 h-12 text-blue-700" />
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-right" />
      <StudentSidebar />
      <div className="flex-1 p-6 md:p-10 overflow-y-auto backdrop-blur-md bg-white/40">
        <Outlet />
        <Routes>
          <Route
            path="/"
            element={
              <DashboardHome
                student={student}
                performance={performance}
                announcements={announcements}
              />
            }
          />
          <Route path="profile" element={<Profile student={student} />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="results" element={<Results />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="resources" element={<LearningResource />} />
        </Routes>
      </div>
    </div>
  );
}

/* ===================================================
   🌟 Dashboard Home (Beautiful UI)
=================================================== */
function DashboardHome({ student, performance, announcements }) {
  const completed = performance.filter((p) => p.status === "completed").length;
  const avgMarks =
    performance.length > 0
      ? (
          performance.reduce((acc, p) => acc + (p.marks || 0), 0) /
          performance.length
        ).toFixed(1)
      : 0;

  return (
    <div className="space-y-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row justify-between items-center bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-6 rounded-2xl shadow-lg"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">
            Welcome back, {student?.name} 👋
          </h1>
          <p className="text-indigo-100 mt-1">
            Stay on track with your academic progress.
          </p>
        </div>
        <div className="bg-white/20 px-6 py-3 rounded-xl text-sm shadow-sm">
          <p>
            <strong>Branch:</strong> {student?.branch}
          </p>
          <p>
            <strong>Email:</strong> {student?.email}
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={<BookOpen className="text-blue-600 w-9 h-9" />}
          title="Subjects Enrolled"
          value={performance.length}
          gradient="from-blue-100 to-blue-50"
        />
        <StatCard
          icon={<ClipboardCheck className="text-green-600 w-9 h-9" />}
          title="Completed Tasks"
          value={completed}
          gradient="from-green-100 to-green-50"
        />
        <StatCard
          icon={<BarChart3 className="text-purple-600 w-9 h-9" />}
          title="Average Marks"
          value={`${avgMarks}%`}
          gradient="from-purple-100 to-purple-50"
        />
      </div>

      {/* Performance Chart */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
      >
        <h2 className="text-2xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
          <BarChart3 /> Performance Overview
        </h2>
        {performance.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performance}>
              <Line
                type="monotone"
                dataKey="marks"
                stroke="#4F46E5"
                strokeWidth={3}
                dot={{ r: 5, fill: "#6366F1" }}
              />
              <CartesianGrid stroke="#E5E7EB" strokeDasharray="5 5" />
              <XAxis dataKey="subject" />
              <YAxis />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-10">
            No performance data yet.
          </p>
        )}
      </motion.div>

      {/* Announcements & Assignments */}
      <div className="grid md:grid-cols-2 gap-6">
        <InfoCard
          title="Latest Announcements"
          icon={<Bell className="text-blue-500" />}
          items={announcements.map((a) => ({
            id: a._id,
            title: a.title,
            desc: a.message,
          }))}
          color="blue"
        />
        <InfoCard
          title="Recent Assignments"
          icon={<GraduationCap className="text-green-500" />}
          items={performance.map((p) => ({
            id: p._id,
            title: p.title,
            desc: `${p.subject} — ${p.marks ?? "-"} Marks`,
          }))}
          color="green"
        />
      </div>
    </div>
  );
}

/* ===================================================
   🔹 Stat Card Component
=================================================== */
function StatCard({ icon, title, value, gradient }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className={`bg-gradient-to-br ${gradient} rounded-2xl shadow-md p-6 border border-gray-100 text-center`}
    >
      <div className="flex justify-center mb-3">{icon}</div>
      <h3 className="text-gray-700 font-semibold">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </motion.div>
  );
}

/* ===================================================
   🔔 Info Card Component (Announcements & Assignments)
=================================================== */
function InfoCard({ title, icon, items, color }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white rounded-2xl shadow-lg p-6 border-t-4 border-${color}-500`}
    >
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
        {icon} {title}
      </h2>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">No data available.</p>
      ) : (
        <ul className="space-y-3">
          {items.slice(0, 5).map((item) => (
            <li
              key={item.id}
              className="p-3 bg-gray-50 hover:bg-blue-50 border border-gray-100 rounded-lg transition"
            >
              <p className="font-semibold text-gray-800">{item.title}</p>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
