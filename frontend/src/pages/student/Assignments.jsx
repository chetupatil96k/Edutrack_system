import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Clock, Filter, Loader2 } from "lucide-react";
import api from "../../api/axios";
import toast, { Toaster } from "react-hot-toast";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");

  useEffect(() => {
    async function fetchAssignments() {
      try {
        const res = await api.get("/student/assignments");
        setAssignments(res.data.assignments || []);
        setFilteredAssignments(res.data.assignments || []);
      } catch (err) {
        toast.error("Failed to load assignments");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAssignments();
  }, []);

  // 🔍 Search + Filter logic
  useEffect(() => {
    let filtered = assignments;

    if (branchFilter !== "All") {
      filtered = filtered.filter(a => a.branch === branchFilter);
    }

    if (search.trim()) {
      filtered = filtered.filter(a =>
        [a.title, a.description]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    setFilteredAssignments(filtered);
  }, [search, branchFilter, assignments]);

  // 🕒 Check due date status
  const getStatus = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diff = (due - now) / (1000 * 60 * 60 * 24);
    if (diff < 0) return { text: "Overdue", color: "text-red-600 bg-red-100" };
    if (diff <= 3) return { text: "Due Soon", color: "text-orange-600 bg-orange-100" };
    return { text: "Upcoming", color: "text-green-600 bg-green-100" };
  };

  // 🧮 Calculate progress bar % toward due date
  const calculateProgress = (createdAt, dueDate) => {
    const now = new Date();
    const start = new Date(createdAt);
    const end = new Date(dueDate);
    const total = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-5xl mx-auto bg-white p-6 rounded-2xl shadow-xl"
    >
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-3">
        <h1 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <FileText className="text-blue-600" /> Assignments
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
            <Filter size={18} className="text-gray-500" />
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="bg-transparent outline-none text-gray-700"
            >
              <option value="All">All Branches</option>
              <option value="AIDS">AIDS</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ENTC">ENTC</option>
            </select>
          </div>

          <input
            type="text"
            placeholder="Search assignment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-lg px-3 py-2 outline-none w-56"
          />
        </div>
      </div>

      {/* Assignments List */}
      {filteredAssignments.length === 0 ? (
        <p className="text-center text-gray-500 py-10">No assignments found.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredAssignments.map((a, idx) => {
            const status = getStatus(a.dueDate);
            const progress = calculateProgress(a.createdAt, a.dueDate);
            return (
              <motion.div
                key={a._id || idx}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
                className="p-5 rounded-xl shadow-md border border-gray-100 bg-gradient-to-br from-blue-50 to-indigo-50 relative"
              >
                {/* Status Badge */}
                <span
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}
                >
                  {status.text}
                </span>

                <div className="flex items-start gap-3">
                  <div className="bg-blue-600 text-white rounded-lg p-2">
                    <Clock size={20} />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-lg text-gray-800">
                      {a.title}
                    </h2>
                    <p className="text-gray-600 text-sm mb-1">
                      {a.description || "No description available."}
                    </p>
                    <p className="text-sm text-gray-500 mb-3">
                      Due: {new Date(a.dueDate).toLocaleString()}
                    </p>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 h-2 rounded-full mb-3">
                      <div
                        className={`h-2 rounded-full ${
                          progress > 80
                            ? "bg-red-500"
                            : progress > 50
                            ? "bg-yellow-400"
                            : "bg-green-500"
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* Download Button */}
                    {a.fileUrl && (
                      <a
                        href={a.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
                      >
                        <Download size={16} /> Download File
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
