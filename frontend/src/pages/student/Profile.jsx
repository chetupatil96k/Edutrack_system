import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { User, Mail, GraduationCap, Settings, Loader2, Edit2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // helper (place near top of component)
function formatDate(value) {
  if (!value) return "Not available";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "Not available" : d.toLocaleDateString();
}

  useEffect(() => {
    async function fetchProfile() {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/api/student/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data.user || res.data.student || null);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  if (!user)
    return <p className="text-center text-gray-500">No profile data found.</p>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8"
    >
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b pb-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-md">
            {user?.personalInfo?.firstName?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-gray-800">{user?.personalInfo.firstName}</h2>
            <p className="text-gray-500">{user?.contactInfo?.email}</p>
            <span className="text-sm text-blue-600 font-medium uppercase">
              {user?.role || "Student"}
            </span>
          </div>
        </div>
        <button className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition">
          <Edit2 size={16} /> Edit Profile
        </button>
      </div>

      {/* Profile Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-5 rounded-xl border border-gray-100 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-50"
        >
          <div className="flex items-center gap-3 mb-2 text-blue-700">
            <User size={20} /> <h3 className="text-lg font-semibold">Personal Details</h3>
          </div>
          <p><strong>Name:</strong> {user?.personalInfo?.firstName} {user?.personalInfo?.middleName} {user?.personalInfo?.lastName}</p>
          <p><strong>Gender:</strong> {user?.personalInfo?.gender || "Not specified"}</p>
          <p>
  <strong>Date of Birth:</strong>{" "}
  {formatDate(user?.personalInfo?.dob)}
</p>
          <p><strong>Nationality:</strong> {user?.personalInfo?.nationality || "Not provided"}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-5 rounded-xl border border-gray-100 shadow-sm bg-gradient-to-br from-green-50 to-emerald-50"
        >
          <div className="flex items-center gap-3 mb-2 text-green-700">
            <Mail size={20} /> <h3 className="text-lg font-semibold">Contact Details</h3>
          </div>
          <p><strong>Email:</strong> {user?.contactInfo?.email}</p>
          <p><strong>Mobile:</strong> {user?.contactInfo?.studentMobile || "N/A"}</p>
          <p><strong>Address:</strong> {user?.contactInfo?.currentAddress || "Not provided"}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-5 rounded-xl border border-gray-100 shadow-sm bg-gradient-to-br from-purple-50 to-pink-50"
        >
          <div className="flex items-center gap-3 mb-2 text-purple-700">
            <GraduationCap size={20} /> <h3 className="text-lg font-semibold">Academic Details</h3>
          </div>
          <p><strong>Program:</strong> {user?.admissionInfo?.program || "N/A"}</p>
          <p><strong>Branch:</strong> {user?.admissionInfo?.branch || "N/A"}</p>
          <p><strong>Year/Semester:</strong> {user?.admissionInfo?.yearOrSemester || "N/A"}</p>
          <p><strong>Admission Type:</strong> {user?.admissionInfo?.admissionType || "N/A"}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-5 rounded-xl border border-gray-100 shadow-sm bg-gradient-to-br from-yellow-50 to-amber-50"
        >
          <div className="flex items-center gap-3 mb-2 text-amber-700">
            <Settings size={20} /> <h3 className="text-lg font-semibold">Account Details</h3>
          </div>
          <p><strong>Role:</strong> {user?.role || "Student"}</p>
          <p><strong>Registered On:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
          <p><strong>Status:</strong> <span className="text-green-600 font-medium">Active</span></p>
          <button className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-md transition">
            Change Password
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
