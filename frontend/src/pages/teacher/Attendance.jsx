import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import { Loader2, CheckCircle, XCircle, Calendar, UserCheck } from "lucide-react";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [status, setStatus] = useState("present");
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // ✅ Fetch students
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

  // ✅ Fetch attendance
  const fetchAttendance = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/teacher/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(res.data.attendance || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Mark attendance
  const markAttendance = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return toast.error("Select a student first!");
    try {
      await axios.post(
        `${API_URL}/api/teacher/attendance/mark`,
        {
          attendance: [
            {
              studentId: selectedStudent,
              date: selectedDate,
              status,
            },
          ],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("✅ Attendance marked successfully!");
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to mark attendance");
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchAttendance();
  }, []);

  // ✅ Loader
  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[70vh] bg-gradient-to-br from-blue-50 to-indigo-50">
        <Loader2 className="animate-spin w-12 h-12 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 min-h-[90vh] rounded-2xl shadow-inner">
      <Toaster position="top-right" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto bg-white/90 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-gray-100"
      >
        {/* 🧭 Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <UserCheck className="text-blue-600 w-8 h-8" />
            <h2 className="text-2xl font-bold text-gray-800">Manage Attendance</h2>
          </div>
          <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
            <Calendar className="text-blue-600 w-5 h-5" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-blue-700 font-semibold outline-none"
            />
          </div>
        </div>

        {/* 📝 Attendance Form */}
        <form
          onSubmit={markAttendance}
          className="flex flex-col md:flex-row gap-4 mb-8 bg-gray-50 p-4 rounded-xl border border-gray-200"
        >
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/2 focus:ring-2 focus:ring-blue-300 outline-none"
            required
          >
            <option value="">Select Student</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.personalInfo?.firstName} {s.personalInfo?.lastName}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/4 focus:ring-2 focus:ring-blue-300 outline-none"
          >
            <option value="present">✅ Present</option>
            <option value="absent">❌ Absent</option>
            <option value="leave">🟡 Leave</option>
          </select>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold px-6 py-2 rounded-lg shadow-md hover:shadow-lg"
          >
            Mark Attendance
          </motion.button>
        </form>

        {/* 📊 Attendance Table */}
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
          <table className="w-full text-left text-gray-700">
            <thead className="bg-blue-50 text-blue-800 font-semibold">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-6 text-gray-500">
                    No attendance records yet.
                  </td>
                </tr>
              ) : (
                attendance.map((a) => (
                  <tr
                    key={a._id}
                    className="border-t hover:bg-blue-50 transition-colors duration-200"
                  >
                    <td className="p-3">
                      {a.studentId?.personalInfo?.firstName}{" "}
                      {a.studentId?.personalInfo?.lastName}
                    </td>
                    <td className="p-3">{a.studentId?.admissionInfo?.branch || "-"}</td>
                    <td className="p-3 font-semibold">
                      {a.status === "present" ? (
                        <span className="text-green-600 flex items-center gap-1">
                          <CheckCircle size={16} /> Present
                        </span>
                      ) : a.status === "absent" ? (
                        <span className="text-red-600 flex items-center gap-1">
                          <XCircle size={16} /> Absent
                        </span>
                      ) : (
                        <span className="text-yellow-600 flex items-center gap-1">
                          🟡 Leave
                        </span>
                      )}
                    </td>
                    <td className="p-3">{new Date(a.date).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 📈 Summary */}
        {attendance.length > 0 && (
          <div className="mt-6 flex justify-end text-gray-700 text-sm">
            Total Records: <span className="ml-1 font-semibold">{attendance.length}</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
