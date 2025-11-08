import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  BookOpen,
  Trash2,
  Edit2,
  PlusCircle,
  FileText,
  Search,
  FolderPlus,
  XCircle,
} from "lucide-react";

export default function LearningResources() {
  const [resources, setResources] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [branch, setBranch] = useState(""); // ✅ added
  const [fileUrl, setFileUrl] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // Fetch Resources
  const fetchResources = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/resources`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResources(res.data.resources || []);
    } catch (err) {
      toast.error("Failed to load resources");
    }
  };

  // Add or Update Resource
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !subject || !branch)
      return toast.error("Title, Subject & Branch are required");

    try {
      const payload = { title, description, subject, branch, fileUrl };

      if (editingId) {
        await axios.put(
          `${API_URL}/api/teacher/resources/${editingId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Resource updated successfully");
      } else {
        await axios.post(`${API_URL}/api/teacher/resources`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Resource added successfully");
      }

      fetchResources();
      resetForm();
      setShowForm(false);
    } catch {
      toast.error("Failed to save resource");
    }
  };

  // Delete Resource
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
      await axios.delete(`${API_URL}/api/teacher/resources/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Resource deleted successfully");
      fetchResources();
    } catch {
      toast.error("Failed to delete resource");
    }
  };

  // Edit Resource
  const handleEdit = (r) => {
    setTitle(r.title);
    setDescription(r.description);
    setSubject(r.subject);
    setBranch(r.branch || "");
    setFileUrl(r.fileUrl || "");
    setEditingId(r._id);
    setShowForm(true);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSubject("");
    setBranch("");
    setFileUrl("");
    setEditingId(null);
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const filteredResources = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.subject.toLowerCase().includes(search.toLowerCase()) ||
      (r.branch && r.branch.toLowerCase().includes(search.toLowerCase()))
  );

  // Subject badge colors
  const subjectColors = {
    Math: "bg-green-100 text-green-700",
    Science: "bg-blue-100 text-blue-700",
    English: "bg-purple-100 text-purple-700",
    History: "bg-yellow-100 text-yellow-700",
    Other: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-lg border border-gray-100">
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
            placeholder="Search by title, subject, or branch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none w-full text-gray-700"
          />
        </div>
      </div>

      {/* Toggle Form Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowForm(!showForm)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white transition ${
            showForm
              ? "bg-red-500 hover:bg-red-600"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {showForm ? (
            <>
              <XCircle className="w-5 h-5" /> Close Form
            </>
          ) : (
            <>
              <FolderPlus className="w-5 h-5" /> Add New Resource
            </>
          )}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 p-4 rounded-xl border mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Resource Title"
            className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
            required
          />

          {/* ✅ Branch Select Field */}
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Branch</option>
            <option value="AI&DS">AI & DS</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ENTC">ENTC</option>
            <option value="CIVIL">Civil</option>
            <option value="MECH">Mechanical</option>
          </select>

          <input
            type="text"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="File URL (optional)"
            className="border p-2 rounded focus:ring-2 focus:ring-blue-500 sm:col-span-2 lg:col-span-4"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="border p-2 rounded focus:ring-2 focus:ring-blue-500 sm:col-span-2 lg:col-span-4"
          />

          <div className="flex gap-3 sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <PlusCircle className="w-5 h-5" />
              {editingId ? "Update Resource" : "Add Resource"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </motion.form>
      )}

      {/* Resources List */}
      {filteredResources.length === 0 ? (
        <p className="text-center text-gray-500 italic">
          No learning resources found.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredResources.map((r, index) => {
            const colorClass =
              subjectColors[r.subject] || subjectColors["Other"];
            return (
              <motion.div
                key={r._id}
                initial={{ opacity: 0, y: 15 }}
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

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => handleEdit(r)}
                    className="text-green-600 hover:text-green-700 flex items-center gap-1 text-sm"
                  >
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(r._id)}
                    className="text-red-600 hover:text-red-700 flex items-center gap-1 text-sm"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
