import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Users,
  Loader2,
  Mail,
  Copy,
  Filter,
  Search,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function TeacherList() {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/api/admin/teachers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const teacherData = res.data.teachers || [];
      setTeachers(teacherData);
      setFilteredTeachers(teacherData);

      const uniqueBranches = [
        ...new Set(teacherData.map((t) => t.branch).filter(Boolean)),
      ];
      setBranches(uniqueBranches);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load teachers");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied!");
  };

  const handleBranchFilter = (branch) => {
    setSelectedBranch(branch);
    if (branch === "All") setFilteredTeachers(teachers);
    else setFilteredTeachers(teachers.filter((t) => t.branch === branch));
  };

  const searchedTeachers = filteredTeachers.filter((t) =>
    `${t.name} ${t.email} ${t.branch}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-2xl shadow-xl border border-blue-100"
    >
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-full shadow-md">
            <Users size={28} className="text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-blue-800">
              Faculty Directory
            </h2>
            <p className="text-gray-600">
              Explore and manage teacher information by branch
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-blue-200 rounded-xl px-3 py-2 shadow-sm">
            <Filter className="text-blue-500" size={18} />
            <select
              value={selectedBranch}
              onChange={(e) => handleBranchFilter(e.target.value)}
              className="outline-none bg-transparent text-gray-700"
            >
              <option value="All">All Branches</option>
              {branches.map((b, idx) => (
                <option key={idx} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search teacher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 border-2 border-blue-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 bg-white w-72"
            />
          </div>
        </div>
      </div>

      {/* Loader / Empty / Cards */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
        </div>
      ) : searchedTeachers.length === 0 ? (
        <div className="text-center text-gray-600 py-16">
          <GraduationCap className="mx-auto mb-4 text-blue-400" size={50} />
          <p className="text-lg font-medium">No teachers found</p>
          <p className="text-sm text-gray-500 mt-1">
            Try selecting a different branch or search term.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchedTeachers.map((teacher, idx) => (
            <motion.div
              key={teacher._id || idx}
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 120 }}
              className="bg-white border border-blue-100 rounded-2xl shadow-md p-6 hover:shadow-2xl transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {teacher.name}
                  </h3>
                  <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                    <Mail size={15} /> {teacher.email}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(teacher.email)}
                  className="text-blue-600 hover:text-blue-800"
                  title="Copy email"
                >
                  <Copy size={18} />
                </button>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <BookOpen size={16} className="text-indigo-500" />
                  <strong>Username:</strong> {teacher.username}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <GraduationCap size={16} className="text-green-500" />
                  <strong>Branch:</strong>{" "}
                  <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-md text-xs font-medium">
                    {teacher.branch || "N/A"}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition">
                  View Profile
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
