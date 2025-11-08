import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Copy,
  Users,
  Loader2,
  Mail,
  Layers,
  Search,
  BookOpen,
  GraduationCap,
  Filter,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("All");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchStudents();
  }, []);

  // ✅ Fetch all students once
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/api/admin/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const studentsData = res.data.students || [];
      setStudents(studentsData);

      // Extract unique branches
      const uniqueBranches = [
        ...new Set(
          studentsData
            .map((s) => s.admissionInfo?.branch)
            .filter((b) => b && b.trim() !== "")
        ),
      ];
      setBranches(uniqueBranches);

      setFilteredStudents(studentsData);
    } catch (err) {
      console.error("❌ API Error:", err);
      toast.error(err.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle branch filter
  const handleBranchChange = (branch) => {
    setSelectedBranch(branch);
    if (branch === "All") {
      setFilteredStudents(students);
    } else {
      setFilteredStudents(
        students.filter((s) => s.admissionInfo?.branch === branch)
      );
    }
  };

  // ✅ Handle search inside filtered data
  const searchedStudents = filteredStudents.filter((s) => {
    const name = `${s.personalInfo?.firstName || ""} ${
      s.personalInfo?.lastName || ""
    }`;
    const email = s.contactInfo?.email || "";
    const branch = s.admissionInfo?.branch || "";
    const program = s.admissionInfo?.program || "";
    return `${name} ${email} ${branch} ${program}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied email!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-2xl shadow-xl border border-blue-100"
    >
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-full shadow-md">
            <Users size={28} className="text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-blue-800">Student Directory</h2>
            <p className="text-gray-600">View students branch-wise or search directly</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          {/* Branch Dropdown */}
          <div className="flex items-center gap-2 bg-white border border-blue-200 rounded-xl px-3 py-2 shadow-sm">
            <Filter className="text-blue-500" size={18} />
            <select
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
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

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search name or email..."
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
      ) : searchedStudents.length === 0 ? (
        <div className="text-center text-gray-600 py-16">
          <GraduationCap className="mx-auto mb-4 text-blue-400" size={50} />
          <p className="text-lg font-medium">No students found</p>
          <p className="text-sm text-gray-500 mt-1">
            Try changing branch or search terms.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchedStudents.map((student) => {
            const firstName = student.personalInfo?.firstName || "";
            const lastName = student.personalInfo?.lastName || "";
            const email = student.contactInfo?.email || "";
            const branch = student.admissionInfo?.branch || "N/A";
            const program = student.admissionInfo?.program || "N/A";
            const year = student.admissionInfo?.academicYear || "N/A";

            return (
              <motion.div
                key={student._id}
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 150 }}
                className="bg-white border border-blue-100 rounded-2xl shadow-md p-5 hover:shadow-2xl transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      {firstName} {lastName}
                    </h3>
                    <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                      <Mail size={15} /> {email}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(email)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Copy email"
                  >
                    <Copy size={18} />
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Layers size={16} className="text-indigo-500" />
                    <strong>Branch:</strong> {branch}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <BookOpen size={16} className="text-green-500" />
                    <strong>Program:</strong> {program}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <GraduationCap size={16} className="text-yellow-500" />
                    <strong>Year:</strong> {year}
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition">
                    View Profile
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
