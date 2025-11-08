import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Loader2, BarChart3, Award, Search, PlusCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Performance() {
  const [performances, setPerformances] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [marks, setMarks] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // Fetch Students
  const fetchStudents = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load students");
    }
  };

  // Fetch Performance
  const fetchPerformance = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/performance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPerformances(res.data.performances || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load performance");
    } finally {
      setLoading(false);
    }
  };

  // Add Performance
  const addPerformance = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${API_URL}/api/teacher/performance`,
        { studentId, subject, title, marks },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Performance added successfully");
      setStudentId("");
      setSubject("");
      setTitle("");
      setMarks("");
      fetchPerformance();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add performance");
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchPerformance();
  }, []);

  const filteredPerformances = performances.filter(
    (p) =>
      p.subject?.toLowerCase().includes(search.toLowerCase()) ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.studentId?.personalInfo?.firstName
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  const avgMarks =
    performances.length > 0
      ? (
          performances.reduce((sum, p) => sum + Number(p.marks || 0), 0) /
          performances.length
        ).toFixed(1)
      : 0;
  const maxMarks =
    performances.length > 0
      ? Math.max(...performances.map((p) => Number(p.marks)))
      : 0;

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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-blue-600" /> Performance Management
        </h2>
        <div className="flex items-center bg-white border rounded-full px-4 py-2 shadow-sm w-72">
          <Search className="w-5 h-5 text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search by name, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none w-full text-gray-700"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<Award className="w-6 h-6 text-blue-600" />}
          label="Total Records"
          value={performances.length}
        />
        <StatCard
          icon={<BarChart3 className="w-6 h-6 text-green-600" />}
          label="Average Marks"
          value={avgMarks}
        />
        <StatCard
          icon={<PlusCircle className="w-6 h-6 text-purple-600" />}
          label="Highest Marks"
          value={maxMarks}
        />
      </div>

      {/* Add Performance */}
      <form
        onSubmit={addPerformance}
        className="bg-gray-50 p-4 rounded-xl border mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">Select Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.personalInfo?.firstName} {s.personalInfo?.lastName}
            </option>
          ))}
        </select>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
          placeholder="Marks"
          type="number"
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition sm:col-span-2 lg:col-span-1"
        >
          Add Performance
        </button>
      </form>

      {/* Performance Table */}
      {filteredPerformances.length === 0 ? (
        <p className="text-gray-500 text-center italic">
          No performance records found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl shadow-sm border">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-blue-100 text-blue-900">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Title</th>
                <th className="p-3">Marks</th>
                <th className="p-3">Progress</th>
              </tr>
            </thead>
            <tbody>
              {filteredPerformances.map((p, i) => (
                <tr
                  key={p._id}
                  className={`border-b hover:bg-blue-50 ${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  <td className="p-3 font-medium text-gray-800">
                    {p.student?.personalInfo?.firstName}{""}
                    {p.student?.personalInfo?.lastName}
                  </td>
                  <td className="p-3">{p.subject}</td>
                  <td className="p-3">{p.title}</td>
                  <td className="p-3 font-semibold">{p.marks}</td>
                  <td className="p-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          p.marks >= 75
                            ? "bg-green-500"
                            : p.marks >= 50
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${p.marks}%` }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ========== Reusable Stat Card ==========
const StatCard = ({ icon, label, value }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3"
  >
    <div className="p-3 rounded-full bg-blue-50">{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-bold text-gray-800 text-lg">{value}</p>
    </div>
  </motion.div>
);
