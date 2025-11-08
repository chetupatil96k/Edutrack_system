import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  Loader2,
  Trash2,
  CalendarPlus,
  Search,
  Filter,
  Clock,
  Building2,
} from "lucide-react";
import { motion } from "framer-motion";

export default function Timetable() {
  const [timetables, setTimetables] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [formData, setFormData] = useState({
    branch: "",
    semester: "",
    day: "",
    subject: "",
    startTime: "",
    endTime: "",
    roomNo: "",
  });
  const [filters, setFilters] = useState({
    branch: "",
    semester: "",
    day: "",
    search: "",
  });
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchTimetables = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/timetable`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const sorted = res.data.timetables.sort(
        (a, b) => new Date(`1970/01/01 ${a.startTime}`) - new Date(`1970/01/01 ${b.startTime}`)
      );
      setTimetables(sorted);
      setFiltered(sorted);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load timetable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetables();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const applyFilters = () => {
    let data = [...timetables];
    if (filters.branch) data = data.filter((t) => t.branch === filters.branch);
    if (filters.semester) data = data.filter((t) => t.semester === filters.semester);
    if (filters.day) data = data.filter((t) => t.day === filters.day);
    if (filters.search)
      data = data.filter((t) =>
        t.subject.toLowerCase().includes(filters.search.toLowerCase())
      );
    setFiltered(data);
  };

  const addTimetable = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/teacher/timetable`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Timetable entry added!");
      setFormData({
        branch: "",
        semester: "",
        day: "",
        subject: "",
        startTime: "",
        endTime: "",
        roomNo: "",
      });
      fetchTimetables();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add timetable");
    }
  };

  const deleteTimetable = async (id) => {
    if (!window.confirm("Delete this timetable entry?")) return;
    try {
      await axios.delete(`${API_URL}/api/teacher/timetable/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Entry deleted!");
      fetchTimetables();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const dayColors = {
    Monday: "from-blue-500 to-blue-700",
    Tuesday: "from-green-500 to-green-700",
    Wednesday: "from-purple-500 to-purple-700",
    Thursday: "from-orange-500 to-orange-700",
    Friday: "from-pink-500 to-pink-700",
    Saturday: "from-teal-500 to-teal-700",
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen rounded-xl shadow-inner">
      <Toaster position="top-right" />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-indigo-800 flex items-center gap-2">
          <CalendarPlus className="text-indigo-600" /> Manage Timetable
        </h1>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-xl shadow-md mb-6 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-md border">
          <Search className="text-gray-500" size={18} />
          <input
            type="text"
            name="search"
            placeholder="Search Subject..."
            value={filters.search}
            onChange={handleFilterChange}
            className="outline-none bg-transparent text-sm"
          />
        </div>

        <select
          name="branch"
          value={filters.branch}
          onChange={handleFilterChange}
          className="border p-2 rounded-md text-sm"
        >
          <option value="">Branch</option>
          {[...new Set(timetables.map((t) => t.branch))].map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>

        <select
          name="semester"
          value={filters.semester}
          onChange={handleFilterChange}
          className="border p-2 rounded-md text-sm"
        >
          <option value="">Semester</option>
          {[...new Set(timetables.map((t) => t.semester))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        <select
          name="day"
          value={filters.day}
          onChange={handleFilterChange}
          className="border p-2 rounded-md text-sm"
        >
          <option value="">Day</option>
          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
            (d) => (
              <option key={d}>{d}</option>
            )
          )}
        </select>

        <button
          onClick={applyFilters}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
        >
          <Filter size={16} /> Apply
        </button>
      </div>

      {/* Add Timetable Form */}
      <motion.form
        onSubmit={addTimetable}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid md:grid-cols-3 gap-4 bg-white/90 p-6 rounded-xl shadow-lg border-l-4 border-indigo-500 mb-8"
      >
        {["branch", "semester", "subject", "roomNo"].map((field) => (
          <input
            key={field}
            type="text"
            name={field}
            placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
            value={formData[field]}
            onChange={handleChange}
            className="border p-2 rounded-lg"
            required={field !== "roomNo"}
          />
        ))}
        <select
          name="day"
          value={formData.day}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        >
          <option value="">Select Day</option>
          {Object.keys(dayColors).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <input
          type="time"
          name="startTime"
          value={formData.startTime}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        />
        <input
          type="time"
          name="endTime"
          value={formData.endTime}
          onChange={handleChange}
          className="border p-2 rounded-lg"
          required
        />
        <button
          type="submit"
          className="col-span-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-2 rounded-lg font-semibold hover:opacity-90 transition-all"
        >
          <CalendarPlus className="inline mr-2" /> Add Timetable
        </button>
      </motion.form>

      {/* Display Timetable */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((t, index) => (
          <motion.div
            key={t._id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-gradient-to-r ${
              dayColors[t.day] || "from-gray-500 to-gray-700"
            } text-white rounded-xl shadow-md p-5 relative overflow-hidden`}
          >
            <div className="absolute top-0 right-0 bg-white/10 px-3 py-1 text-xs font-semibold rounded-bl-lg">
              {t.day}
            </div>
            <h2 className="text-lg font-bold">{t.subject}</h2>
            <p className="text-sm mt-1 opacity-90">
              <Clock className="inline w-4 h-4 mr-1" />
              {t.startTime} - {t.endTime}
            </p>
            <p className="text-sm opacity-90 mt-1">
              <Building2 className="inline w-4 h-4 mr-1" />
              Room {t.roomNo || "N/A"}
            </p>
            <p className="text-xs mt-2 opacity-75">
              {t.branch} | Semester {t.semester}
            </p>
            <button
              onClick={() => deleteTimetable(t._id)}
              className="absolute bottom-3 right-3 text-red-200 hover:text-red-400 transition"
            >
              <Trash2 size={18} />
            </button>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <p className="text-gray-500 text-center col-span-full">
            No timetable entries found.
          </p>
        )}
      </div>
    </div>
  );
}
