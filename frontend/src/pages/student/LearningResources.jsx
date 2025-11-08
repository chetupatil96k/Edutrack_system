import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, FileText, Search, Loader2 } from "lucide-react";
import api from "../../api/axios"; // ✅ use the same axios instance
import toast, { Toaster } from "react-hot-toast";

export default function LearningResource() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResources() {
      try {
        const res = await api.get("/student/resources"); // ✅ same pattern
        console.log("✅ Resources loaded:", res.data);
        setResources(res.data.resources || []);
      } catch (err) {
        console.error("❌ Fetch error:", err.response?.data || err.message);
        toast.error("Failed to load learning resources");
      } finally {
        setLoading(false);
      }
    }
    fetchResources();
  }, []);

  // 🔍 Search filter
  const filtered = resources.filter(
    (r) =>
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.subject?.toLowerCase().includes(search.toLowerCase())
  );

  const subjectColors = {
    Math: "bg-green-100 text-green-700",
    Science: "bg-blue-100 text-blue-700",
    English: "bg-purple-100 text-purple-700",
    History: "bg-yellow-100 text-yellow-700",
    Other: "bg-gray-100 text-gray-700",
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-lg border border-gray-100 min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <h2 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-blue-600" /> Learning Resources
        </h2>

        <div className="flex items-center bg-white border rounded-full px-4 py-2 shadow-sm w-full sm:w-72">
          <Search className="w-5 h-5 text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search by title or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none w-full text-gray-700"
          />
        </div>
      </div>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 italic mt-10">
          No learning resources found for your branch.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((r, index) => {
            const colorClass =
              subjectColors[r.subject] || subjectColors["Other"];
            return (
              <motion.div
                key={r._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.03 }}
                className="p-5 bg-white rounded-xl border shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-blue-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" /> {r.title}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${colorClass}`}
                  >
                    {r.subject || "General"}
                  </span>
                </div>

                <p className="text-gray-700 text-sm mb-2">
                  {r.description || "No description provided."}
                </p>

                <p className="text-xs text-gray-500 mb-2 italic">
                  📘 Branch: {r.branch || "All"} <br />
                  👩‍🏫 By: {r.teacher?.name || "Unknown"}
                </p>

                {r.fileUrl && (
                  <a
                    href={r.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 text-sm underline hover:text-blue-800"
                  >
                    View Resource ↗
                  </a>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
