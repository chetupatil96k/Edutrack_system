import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Home,
  Users,
  BarChart,
  Bell,
  BookOpen,
  ClipboardList,
  Lock,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
  CalendarCheck, // Attendance
  CalendarDays,  // ✅ Timetable icon
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

export default function TeacherSidebar() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/teacher-login");
    }
  };

  // ✅ Updated menu with Timetable option
  const menuItems = [
    { to: "/teacher/dashboard", label: "Dashboard", icon: <Home size={20} /> },
    { to: "/teacher/dashboard/profile", label: "Profile", icon: <User size={20} /> },
    { to: "/teacher/dashboard/students", label: "Manage Students", icon: <Users size={20} /> },
    { to: "/teacher/dashboard/attendance", label: "Attendance", icon: <CalendarCheck size={20} /> },
    { to: "/teacher/dashboard/timetable", label: "Timetable", icon: <CalendarDays size={20} /> }, // ✅ NEW
    { to: "/teacher/dashboard/performance", label: "Student Performance", icon: <BarChart size={20} /> },
    { to: "/teacher/dashboard/assignments", label: "Assignments", icon: <ClipboardList size={20} /> },
    { to: "/teacher/dashboard/resources", label: "Learning Resources", icon: <BookOpen size={20} /> },
    { to: "/teacher/dashboard/announcements", label: "Announcements", icon: <Bell size={20} /> },
    { to: "/teacher/dashboard/results", label: "Results", icon: <BarChart size={20} /> },
    { to: "/teacher/dashboard/change-password", label: "Change Password", icon: <Lock size={20} /> },
    { to: "/teacher/dashboard/settings", label: "Settings", icon: <Settings size={20} /> },
  ];

  return (
    <motion.div
      initial={{ width: 250 }}
      animate={{ width: isCollapsed ? 80 : 250 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="h-screen bg-gradient-to-b from-blue-900 to-indigo-700 text-white flex flex-col shadow-xl sticky top-0 z-50"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/20">
        {!isCollapsed && (
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-2xl font-extrabold tracking-wide"
          >
            EduTrack
          </motion.h2>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg hover:bg-white/20 transition"
        >
          {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 p-3 flex-grow">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 p-2 rounded-md text-sm transition-all duration-300 ${
                isActive
                  ? "bg-white/25 shadow-inner font-semibold"
                  : "hover:bg-white/10"
              }`
            }
          >
            {item.icon}
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-white/20">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full bg-red-600 hover:bg-red-700 p-2 rounded-md transition duration-300"
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.div>
  );
}
