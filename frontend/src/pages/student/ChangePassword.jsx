import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
  Shield,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function ChangePassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [strength, setStrength] = useState(0);
  const [success, setSuccess] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));

    if (name === "newPassword") setStrength(calculateStrength(value));
  };

  const calculateStrength = (pass) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword)
      return toast.error("New passwords do not match!");
    if (strength < 3) return toast.error("Password is too weak!");

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/api/student/change-password`,
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Password changed successfully!");
      setSuccess(true);
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(false), 2500);
    }
  };

  const strengthColors = ["red", "orange", "yellow", "blue", "green"];
  const strengthText = ["Very Weak", "Weak", "Moderate", "Strong", "Excellent"];

  return (
    <div className="min-h-[85vh] p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-white rounded-2xl shadow-inner">
      <Toaster position="top-right" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8"
      >
        {/* Left Column: Form */}
        <motion.div
          layout
          className="md:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-8 relative"
        >
          {/* Go Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 transition"
          >
            <ArrowLeft size={18} /> Go Back
          </button>

          <div className="flex items-center gap-3 mb-6 border-b pb-3 mt-6">
            <div className="bg-blue-100 p-3 rounded-full">
              <ShieldCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Change Password
              </h2>
              <p className="text-gray-500 text-sm">
                Manage your account security here.
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-[300px] text-center"
              >
                <CheckCircle className="w-16 h-16 text-green-500 mb-3" />
                <h3 className="text-xl font-semibold text-green-600">
                  Password Updated!
                </h3>
                <p className="text-gray-600">
                  Your password was successfully changed.
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                {/* Current Password */}
                <div>
                  <label className="block text-gray-700 font-medium mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      required
                      placeholder="Enter current password"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-300 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-2.5 text-gray-500"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-gray-700 font-medium mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    required
                    placeholder="Enter new password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-300 outline-none"
                  />

                  {formData.newPassword && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded ${
                              i <= strength
                                ? `bg-${strengthColors[strength]}-500`
                                : "bg-gray-200"
                            }`}
                          ></div>
                        ))}
                      </div>
                      <p
                        className={`text-xs text-${strengthColors[strength]}-600`}
                      >
                        {strengthText[strength]}
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-gray-700 font-medium mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder="Confirm new password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-300 outline-none"
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:shadow-lg flex justify-center items-center transition-all"
                >
                  {loading ? (
                    <Loader2 className="animate-spin w-5 h-5" />
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mr-2" /> Change Password
                    </>
                  )}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right Column: Security Tips */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center mb-3">
            <Shield className="text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-800">
              Security Tips
            </h3>
          </div>
          <ul className="text-gray-600 text-sm space-y-2 list-disc list-inside">
            <li>Use at least 8 characters.</li>
            <li>Include uppercase, numbers, and symbols.</li>
            <li>Don’t reuse old passwords.</li>
            <li>Change password every 3–6 months.</li>
            <li>Keep your login info private.</li>
          </ul>
        </motion.div>
      </motion.div>
    </div>
  );
}
