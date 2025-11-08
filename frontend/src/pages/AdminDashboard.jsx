import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  UserCog,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AddStudent from "../components/AddStudent";
import AddTeacher from "../components/AddTeacher";
import StudentList from "../components/StudentList";
import TeacherList from "../components/TeacherList";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (!token || !userData) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "add-student":
        return <AddStudent />;
      case "add-teacher":
        return <AddTeacher />;
      case "all-students":
        return <StudentList />;
      case "all-teachers":
        return <TeacherList />;
      default:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
  Welcome, {user?.name || user?.username || user?.email?.split("@")[0] || "Admin"} 👋
</h1>

                <p className="text-gray-600 mt-1">
                  Manage students, teachers, and performance analytics here.
                </p>
              </div>

              <div className="flex items-center gap-3 mt-4 md:mt-0">
                {/* Search Bar */}
                <div className="flex items-center bg-white border border-gray-200 px-3 py-2 rounded-lg shadow-sm">
                  <Search className="w-5 h-5 text-gray-500 mr-2" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="bg-transparent outline-none text-gray-700 w-48 md:w-56"
                  />
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-medium shadow transition"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            </div>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
              <DashboardCard
                icon={<GraduationCap className="text-indigo-600" />}
                title="Registered Students"
                value="245"
                growth="+12% this month"
                gradient="from-blue-100 to-blue-50"
              />
              <DashboardCard
                icon={<BookOpen className="text-blue-600" />}
                title="Active Teachers"
                value="32"
                growth="+5% this semester"
                gradient="from-indigo-100 to-indigo-50"
              />
              <DashboardCard
                icon={<BarChart3 className="text-green-600" />}
                title="Subjects Tracked"
                value="18"
                growth="Stable"
                gradient="from-green-100 to-green-50"
              />
              <DashboardCard
                icon={<UserCog className="text-purple-600" />}
                title="Admins"
                value="3"
                growth="Updated weekly"
                gradient="from-purple-100 to-purple-50"
              />
            </div>

            {/* Analytics Section */}
            <motion.div
              className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                Performance Overview
              </h2>
              <p className="text-gray-600">
                Interactive analytics and student trends will appear here soon.
              </p>
              <div className="mt-6 h-64 flex items-center justify-center text-gray-500 border-2 border-dashed rounded-xl border-gray-300">
                📊 Charts Coming Soon
              </div>
            </motion.div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900 transition-all duration-500">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -250 }}
            animate={{ x: 0 }}
            exit={{ x: -250 }}
            transition={{ duration: 0.3 }}
            className="z-20"
          >
            <AdminSidebar setActiveTab={setActiveTab} activeTab={activeTab} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 bg-indigo-100 rounded-lg text-indigo-700"
          >
            <Menu size={22} />
          </button>
        </div>
        {renderContent()}
      </main>
    </div>
  );
}

/* ✅ Dashboard Card Component */
function DashboardCard({ icon, title, value, growth, gradient }) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className={`bg-gradient-to-br ${gradient} rounded-2xl shadow-md p-6 border border-gray-200 transition-all duration-300`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-white rounded-xl shadow-sm">{icon}</div>
        <span className="text-xs text-green-600 font-medium">{growth}</span>
      </div>
      <h3 className="text-gray-700 text-sm font-semibold mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </motion.div>
  );
}
