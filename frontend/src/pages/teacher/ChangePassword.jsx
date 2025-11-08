import React, { useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Loader2,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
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

  // Password strength function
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto p-6 rounded-2xl shadow-lg bg-gradient-to-br from-blue-50 to-white border border-gray-200"
    >
      <Toaster position="top-right" />
      <div className="flex items-center gap-2 mb-5">
        <ShieldCheck className="w-7 h-7 text-blue-600" />
        <h2 className="text-2xl font-bold text-blue-700">Change Password</h2>
      </div>
      <p className="text-gray-600 mb-6 text-sm">
        Keep your account secure by regularly updating your password.
      </p>

      <form onSubmit={handleChangePassword} className="space-y-5">
        {/* Old Password */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showOld ? "text" : "password"}
              placeholder="Enter current password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full p-3 border rounded-lg pr-10 focus:ring-2 focus:ring-blue-400 outline-none"
              required
            />
            <button
              type="button"
              onClick={() => setShowOld(!showOld)}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
            >
              {showOld ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-3 border rounded-lg pr-10 focus:ring-2 focus:ring-blue-400 outline-none"
              required
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
            >
              {showNew ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Strength Meter */}
          {newPassword && (
            <div className="mt-2">
              <div className="w-full bg-gray-200 h-2 rounded-full">
                <div
                  className={`h-2 rounded-full transition-all ${
                    strengthColors[strength - 1] || "bg-gray-300"
                  }`}
                  style={{ width: `${(strength / 4) * 100}%` }}
                />
              </div>
              <p
                className={`text-xs mt-1 font-medium ${
                  strength >= 3 ? "text-green-600" : "text-red-500"
                }`}
              >
                {strengthLabel[strength - 1] || "Too short"}
              </p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          className="bg-blue-600 text-white w-full py-3 rounded-lg font-semibold flex justify-center items-center gap-2 hover:bg-blue-700 transition"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin w-5 h-5" /> Updating...
            </>
          ) : (
            <>
              <Lock className="w-5 h-5" /> Change Password
            </>
          )}
        </motion.button>
      </form>

      {/* Security Tip */}
      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-start gap-2 text-sm text-gray-700">
        <CheckCircle2 className="text-blue-500 w-5 h-5 mt-0.5" />
        <p>
          Use at least 8 characters, including uppercase, numbers, and special
          symbols for a stronger password.
        </p>
      </div>
    </motion.div>
  );
}
