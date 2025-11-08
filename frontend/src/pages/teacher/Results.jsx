import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Loader2, Trash2, PlusCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Results() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    studentId: "",
    subject: "",
    marks: "",
    maxMarks: 100,
    examDate: "",
  });
  const [loading, setLoading] = useState(true);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  const fetchResults = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/results`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResults(res.data.results);
    } catch (err) {
      toast.error("Failed to load results");
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students);
    } catch (err) {
      toast.error("Failed to load students");
    }
  };

  useEffect(() => {
    fetchResults();
    fetchStudents();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const addResult = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/teacher/results`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Result added!");
      setFormData({ studentId: "", subject: "", marks: "", maxMarks: 100, examDate: "" });
      fetchResults();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add result");
    }
  };

  const deleteResult = async (id) => {
    if (!window.confirm("Delete this result?")) return;
    try {
      await axios.delete(`${API_URL}/api/teacher/results/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Result deleted!");
      fetchResults();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-600 w-10 h-10" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen rounded-xl shadow-inner">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold mb-6 text-indigo-800 flex items-center gap-2">
        <PlusCircle /> Manage Results
      </h1>

      {/* Add Result Form */}
      <motion.form
        onSubmit={addResult}
        className="grid md:grid-cols-3 gap-4 bg-white p-6 rounded-xl shadow-md mb-8 border-l-4 border-indigo-500"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <select
          name="studentId"
          value={formData.studentId}
          onChange={handleChange}
          required
          className="border p-2 rounded-lg"
        >
          <option value="">Select Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.personalInfo.firstName} {s.personalInfo.lastName}
            </option>
          ))}
        </select>

        <input
          type="text"
          name="subject"
          placeholder="Subject"
          value={formData.subject}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        />
        <input
          type="number"
          name="marks"
          placeholder="Marks"
          value={formData.marks}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        />
        <input
          type="number"
          name="maxMarks"
          placeholder="Max Marks"
          value={formData.maxMarks}
          onChange={handleChange}
          className="border p-2 rounded-lg"
        />
        <input
          type="date"
          name="examDate"
          value={formData.examDate}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        />
        <button
          type="submit"
          className="col-span-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
        >
          Add Result
        </button>
      </motion.form>

      {/* Display Results */}
      <div className="bg-white p-6 rounded-xl shadow-lg overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-indigo-600 text-white">
            <tr>
              <th className="p-2 text-left">Student</th>
              <th className="p-2 text-left">Subject</th>
              <th className="p-2 text-center">Marks</th>
              <th className="p-2 text-center">Date</th>
              <th className="p-2 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r._id} className="border-b hover:bg-gray-50">
                <td className="p-2">
                  {r.studentId?.personalInfo?.firstName} {r.studentId?.personalInfo?.lastName}
                </td>
                <td className="p-2">{r.subject}</td>
                <td className="p-2 text-center font-semibold">
                  {r.marks}/{r.maxMarks}
                </td>
                <td className="p-2 text-center">
                  {new Date(r.examDate).toLocaleDateString()}
                </td>
                <td className="p-2 text-center">
                  <button
                    onClick={() => deleteResult(r._id)}
                    className="text-red-500 hover:text-red-700 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {results.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-3 text-gray-500">
                  No results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
