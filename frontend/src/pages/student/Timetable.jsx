import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Clock, BookOpen, MapPin, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "../../api/axios";

export default function Timetable() {
  const [timetable, setTimetable] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState("All");

  const daysOfWeek = ["All", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await api.get("/student/timetable");
      setTimetable(res.data.timetable || []);
      setFiltered(res.data.timetable || []);
    } catch (err) {
      console.error("❌ Timetable Fetch Error:", err);
      toast.error(err.response?.data?.message || "Failed to load timetable");
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Filter by day
  const filterByDay = (day) => {
    setSelectedDay(day);
    if (day === "All") setFiltered(timetable);
    else setFiltered(timetable.filter((t) => t.day === day));
  };

  // 📅 Group timetable by day for structured display
  const groupedTimetable = filtered.reduce((acc, item) => {
    acc[item.day] = acc[item.day] || [];
    acc[item.day].push(item);
    return acc;
  }, {});

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto bg-white p-6 rounded-2xl shadow-xl"
    >
      <Toaster position="top-right" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-3xl font-extrabold text-blue-700 flex items-center gap-2">
          <CalendarDays /> Weekly Timetable
        </h1>

        {/* Filter Dropdown */}
        <select
          value={selectedDay}
          onChange={(e) => filterByDay(e.target.value)}
          className="mt-4 md:mt-0 border px-3 py-2 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-400 outline-none"
        >
          {daysOfWeek.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      {/* Timetable Display */}
      {Object.keys(groupedTimetable).length === 0 ? (
        <p className="text-gray-500 text-center py-10">No timetable available.</p>
      ) : (
        Object.entries(groupedTimetable).map(([day, sessions]) => (
          <motion.div
            key={day}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-2xl font-semibold text-indigo-600 mb-4 border-l-4 border-indigo-400 pl-3">
              {day}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {sessions.map((t) => (
                <motion.div
                  key={t._id}
                  whileHover={{ scale: 1.03 }}
                  className="bg-gradient-to-br from-blue-50 to-indigo-100 p-5 rounded-xl shadow-md border border-indigo-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <BookOpen className="text-indigo-600" size={18} /> {t.subject}
                    </h3>
                    <span className="text-xs bg-indigo-600 text-white px-2 py-1 rounded-lg">
                      {t.semester || "Sem"}
                    </span>
                  </div>

                  <div className="space-y-1 text-sm text-gray-700">
                    <p className="flex items-center gap-2">
                      <Clock size={16} className="text-blue-600" /> {t.startTime} – {t.endTime}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={16} className="text-green-600" /> {t.roomNo || "N/A"}
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="text-purple-600 font-medium">Branch:</span> {t.branch}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))
      )}
    </motion.div>
  );
}
