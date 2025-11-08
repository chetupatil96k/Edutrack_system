import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Bell,
  FileText,
  Calendar,
  ClipboardList,
  BarChart,
  Lock,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";


export default function StudentSidebar() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/student-login");
    }
  };

  const menuItems = [
    { to: "/student/dashboard", label: "Dashboard", icon: <Home size={20} /> },
    { to: "/student/dashboard/profile", label: "Profile", icon: <User size={20} /> },
    { to: "/student/dashboard/notifications", label: "Notifications", icon: <Bell size={20} /> },
    { to: "/student/dashboard/assignments", label: "Assignments", icon: <FileText size={20} /> },
    { to: "/student/dashboard/attendance", label: "Attendance", icon: <ClipboardList size={20} /> },
    { to: "/student/dashboard/timetable", label: "Timetable", icon: <Calendar size={20} /> },
    { to: "/student/dashboard/results", label: "Results", icon: <BarChart size={20} /> },
    { to: "/student/dashboard/change-password", label: "Change Password", icon: <Lock size={20} /> },
    { to: "/student/dashboard/settings", label: "Settings", icon: <Settings size={20} /> },
    { to: "/student/dashboard/resources", label: "Learning Resources", icon: <FileText size={20} /> },
   
  ];

  return (
    <motion.div
      initial={{ width: 250 }}
      animate={{ width: isCollapsed ? 80 : 250 }}
      transition={{ duration: 0.3 }}
      className="h-screen bg-gradient-to-b from-indigo-950 via-indigo-800 to-blue-700 text-white flex flex-col shadow-2xl sticky top-0 z-50"
    >
      {/* === Header === */}
      <div className="flex items-center justify-between p-4 border-b border-white/20">
        <AnimatePresence>
          {!isCollapsed && (
            <motion.h2
              key="title"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-2xl font-extrabold tracking-wide"
            >
              EduTrack
            </motion.h2>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg hover:bg-white/20 transition"
          title={isCollapsed ? "Expand" : "Collapse"}
        >
          {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>

      {/* === Menu Items === */}
      <nav className="flex flex-col gap-1 p-3 flex-grow overflow-y-auto">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.to}
            className={({ isActive }) =>
              `relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg font-semibold"
                  : "hover:bg-white/10"
              }`
            }
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="flex items-center justify-center"
            >
              {item.icon}
            </motion.div>

            {/* Label with animation */}
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  key={item.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>

            {/* Tooltip for collapsed mode */}
            {isCollapsed && (
              <span className="absolute left-full ml-3 bg-black/70 text-white text-xs rounded-md px-2 py-1 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap">
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* === Logout Section === */}
      <div className="p-4 border-t border-white/20">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center gap-3 w-full bg-red-600 hover:bg-red-700 p-3 rounded-xl transition duration-300 shadow-md"
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </motion.button>
      </div>
    </motion.div>
  );
}
