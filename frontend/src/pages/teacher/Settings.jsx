import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  BookOpen,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";

export default function Settings({ teacher }) {
  const [name, setName] = useState(teacher?.name || "");
  const [email, setEmail] = useState(teacher?.email || "");
  const [branch, setBranch] = useState(teacher?.branch || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  useEffect(() => {
    setName(teacher?.name || "");
    setEmail(teacher?.email || "");
    setBranch(teacher?.branch || "");
  }, [teacher]);

  // Profile Update
  const handleProfileUpdate = async () => {
    if (!name || !email || !branch) return toast.error("All fields required");
    try {
      setLoading(true);
      const res = await axios.put(
        `${API_URL}/api/teacher/update-profile`,
        { name, email, branch },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Password Change
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword)
      return toast.error("Enter both old and new password");
    try {
      setLoading(true);
      const res = await axios.put(
        `${API_URL}/api/teacher/change-password`,
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  // Password Strength Indicator
  const getStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const strength = getStrength(newPassword);
  const strengthColors = ["bg-red-500", "bg-yellow-500", "bg-blue-500", "bg-green-500"];
  const strengthLabel = ["Weak", "Fair", "Good", "Strong"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-10 mt-8"
    >
      <Toaster position="top-right" />

      {/* Profile Update Card */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-gradient-to-br from-white to-blue-50 border border-gray-200 shadow-md rounded-2xl p-6"
      >
        <h2 className="text-2xl font-bold text-blue-700 mb-5 flex items-center gap-2">
          <User className="text-blue-600" /> Profile Settings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>

          <div className="relative md:col-span-2">
            <BookOpen className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            >
              <option value="">Select Branch</option>
              <option value="CS">CS</option>
              <option value="IT">IT</option>
              <option value="EE">EE</option>
              <option value="ME">ME</option>
              <option value="ENTC">ENTC</option>
              <option value="CE">CE</option>
              <option value="AI&DS">AI & DS</option>
              <option value="AI&ML">AI & ML</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleProfileUpdate}
          disabled={loading}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex justify-center items-center gap-2 transition"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <ShieldCheck />}
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </motion.div>

      {/* Password Section */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-gradient-to-br from-white to-green-50 border border-gray-200 shadow-md rounded-2xl p-6"
      >
        <h2 className="text-2xl font-bold text-green-700 mb-5 flex items-center gap-2">
          <Lock className="text-green-600" /> Security Settings
        </h2>

        <div className="space-y-4">
          {/* Old Password */}
          <div className="relative">
            <input
              type={showOld ? "text" : "password"}
              placeholder="Old Password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full pr-10 p-3 border rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowOld(!showOld)}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
            >
              {showOld ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {/* New Password */}
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pr-10 p-3 border rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
            >
              {showNew ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {/* Password Strength */}
          {newPassword && (
            <div className="mt-1">
              <div className="w-full h-2 bg-gray-200 rounded-full">
                <div
                  className={`h-2 rounded-full transition-all ${
                    strengthColors[strength - 1] || "bg-gray-300"
                  }`}
                  style={{ width: `${(strength / 4) * 100}%` }}
                ></div>
              </div>
              <p
                className={`text-xs mt-1 font-semibold ${
                  strength >= 3 ? "text-green-600" : "text-red-500"
                }`}
              >
                {strengthLabel[strength - 1] || "Too short"}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={handleChangePassword}
          disabled={loading}
          className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg flex justify-center items-center gap-2 transition"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Lock />}
          {loading ? "Changing..." : "Change Password"}
        </button>
      </motion.div>
    </motion.div>
  );
}
