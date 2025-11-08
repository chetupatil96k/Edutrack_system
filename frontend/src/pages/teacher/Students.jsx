import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Loader2, User, Search, GraduationCap, Mail, School } from "lucide-react";
import { motion } from "framer-motion";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // ========================
  // Fetch Students
  // ========================
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/teacher/students`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStudents(res.data.students || []);
        setFilteredStudents(res.data.students || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load students");
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // ========================
  // Search Filter
  // ========================
  useEffect(() => {
    const result = students.filter(
      (s) =>
        s.personalInfo?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
        s.personalInfo?.lastName?.toLowerCase().includes(search.toLowerCase()) ||
        s.contactInfo?.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.admissionInfo?.branch?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredStudents(result);
  }, [search, students]);

  // ========================
  // Loader
  // ========================
  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-lg border border-gray-100">
      <Toaster position="top-right" />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <School className="w-7 h-7 text-blue-600" />
          Manage Students
        </h2>

        {/* Search Bar */}
        <div className="flex items-center bg-white border rounded-full px-4 py-2 shadow-sm w-72">
          <Search className="w-5 h-5 text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none w-full text-gray-700"
          />
        </div>
      </div>

      {/* ===== Stats Overview ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<User className="w-6 h-6 text-blue-600" />}
          label="Total Students"
          value={students.length}
        />
        <StatCard
          icon={<GraduationCap className="w-6 h-6 text-green-600" />}
          label="Active Branches"
          value={
            new Set(students.map((s) => s.admissionInfo?.branch || "N/A")).size
          }
        />
        <StatCard
          icon={<Mail className="w-6 h-6 text-purple-600" />}
          label="Email Registered"
          value={students.filter((s) => s.contactInfo?.email).length}
        />
      </div>

      {/* ===== Student List ===== */}
      {filteredStudents.length === 0 ? (
        <p className="text-center text-gray-500 italic py-4">
          No students found.
        </p>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filteredStudents.map((s) => (
            <motion.div
              key={s._id}
              whileHover={{ scale: 1.03 }}
              className="bg-white p-5 rounded-xl border border-gray-100 shadow-md hover:shadow-lg transition-all"
            >
              <div className="flex items-center gap-4 mb-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                  {s.personalInfo?.firstName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-800">
                    {s.personalInfo?.firstName} {s.personalInfo?.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {s.admissionInfo?.branch || "No Branch"}
                  </p>
                </div>
              </div>

              <p className="text-gray-700 text-sm mb-2">
                <strong>Email:</strong>{" "}
                {s.contactInfo?.email || "No email provided"}
              </p>
              <p className="text-gray-700 text-sm mb-2">
                <strong>Phone:</strong>{" "}
                {s.contactInfo?.phone || "No phone number"}
              </p>

              <div className="flex justify-end mt-3">
                <button
                  className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition"
                  onClick={() =>
                    toast.info(`View profile for ${s.personalInfo?.firstName}`)
                  }
                >
                  View Details
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ========================
// Reusable StatCard Component
// ========================
const StatCard = ({ icon, label, value }) => (
  <motion.div
    whileHover={{ scale: 1.03 }}
    className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3"
  >
    <div className="p-3 rounded-full bg-blue-50">{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-bold text-gray-800 text-lg">{value}</p>
    </div>
  </motion.div>
);
