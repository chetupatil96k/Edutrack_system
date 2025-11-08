import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  Loader2,
  ClipboardList,
  CalendarDays,
  BookOpen,
  PlusCircle,
  Search,
} from "lucide-react";
import { motion } from "framer-motion";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/assignments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssignments(res.data.assignments || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch assignments");
    } finally {
      setLoading(false);
    }
  };

  // Create new assignment
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title || !description || !subject || !dueDate)
      return toast.error("All fields are required");

    try {
      const res = await axios.post(
        `${API_URL}/api/teacher/assignments`,
        { title, description, subject, dueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Assignment created successfully");
      setTitle("");
      setDescription("");
      setSubject("");
      setDueDate("");
      fetchAssignments();
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create assignment");
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const filteredAssignments = assignments.filter(
    (a) =>
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.subject?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-lg border border-gray-100">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <h2 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <ClipboardList className="w-7 h-7 text-blue-600" /> Manage Assignments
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

      {/* Toggle Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <PlusCircle className="w-5 h-5" />
          {showForm ? "Close Form" : "Add New Assignment"}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <motion.form
          onSubmit={handleCreate}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 p-4 rounded-xl border mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assignment Title"
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 sm:col-span-2 lg:col-span-4"
            required
          />
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition sm:col-span-2 lg:col-span-1"
          >
            Create Assignment
          </button>
        </motion.form>
      )}

      {/* Assignment Cards */}
      {filteredAssignments.length === 0 ? (
        <p className="text-gray-500 text-center italic">
          No assignments found.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAssignments.map((a) => {
            const due = new Date(a.dueDate);
            const today = new Date();

            // Normalize both dates to midnight local time
            due.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);

            const diffDays = Math.ceil(
              (due - today) / (1000 * 60 * 60 * 24)
            );

            let badgeText = "";
            let badgeColor = "";

            if (diffDays < 0) {
              badgeText = "Expired";
              badgeColor = "bg-red-500";
            } else if (diffDays === 0) {
              badgeText = "Due Today";
              badgeColor = "bg-orange-500";
            } else if (diffDays === 1) {
              badgeText = "Due Tomorrow";
              badgeColor = "bg-yellow-500";
            } else {
              badgeText = `${diffDays} days left`;
              badgeColor = "bg-green-500";
            }

            return (
              <motion.div
                key={a._id}
                whileHover={{ scale: 1.03 }}
                className={`p-5 rounded-xl border shadow-sm hover:shadow-md transition ${
                  diffDays < 0
                    ? "bg-gray-100 opacity-70"
                    : "bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-blue-800 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-600" /> {a.title}
                  </h3>
                  <span
                    className={`${badgeColor} text-white text-xs px-2 py-1 rounded-full`}
                  >
                    {badgeText}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{a.description}</p>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <CalendarDays className="w-4 h-4 text-gray-400" />
                  <strong>Due:</strong>{" "}
                  {new Date(a.dueDate).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  <strong>Subject:</strong> {a.subject}
                </p>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
