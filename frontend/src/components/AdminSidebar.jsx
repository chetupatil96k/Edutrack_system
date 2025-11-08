import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  LogOut,
  PlusCircle,
  UserPlus,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <BarChart size={20} /> },
    { id: "add-student", label: "Add Student", icon: <UserPlus size={20} /> },
    { id: "all-students", label: "All Students", icon: <List size={20} /> },
    { id: "add-teacher", label: "Add Teacher", icon: <PlusCircle size={20} /> },
    { id: "all-teachers", label: "All Teachers", icon: <BookOpen size={20} /> },
  ];

  return (
    <motion.div
      initial={{ width: 250 }}
      animate={{ width: isCollapsed ? 80 : 250 }}
      transition={{ duration: 0.3 }}
      className="h-screen bg-gradient-to-b from-indigo-950 via-indigo-800 to-blue-700 text-white flex flex-col shadow-2xl sticky top-0 z-50"
    >
      {/* Header */}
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

      {/* Menu */}
      <nav className="flex flex-col gap-1 p-3 flex-grow overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group w-full text-left ${
              activeTab === item.id
                ? "bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg font-semibold"
                : "hover:bg-white/10"
            }`}
          >
            <motion.div whileHover={{ scale: 1.1 }}>
              {item.icon}
            </motion.div>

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

            {isCollapsed && (
              <span className="absolute left-full ml-3 bg-black/70 text-white text-xs rounded-md px-2 py-1 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap">
                {item.label}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Logout */}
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
