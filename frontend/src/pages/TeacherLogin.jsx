import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Mail, Lock, LogIn, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

export default function TeacherLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password } = formData;
    if (!email || !password) {
      toast.error("⚠️ Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/api/teacher/login`, formData);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ ...res.data.user, role: "teacher" })
      );

      toast.success("✅ Login successful!");
      setTimeout(() => navigate("/teacher/dashboard"), 800);
    } catch (err) {
      toast.error(err.response?.data?.message || "❌ Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-100 to-blue-200 pt-24">
      <Navbar />
      <Toaster position="top-right" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-white/80 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-full max-w-md border border-indigo-100"
      >
        {/* Header */}
        <div className="flex flex-col items-center mb-6">
          <motion.h2
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold text-blue-700 mb-2"
          >
            Teacher Login 👨‍🏫
          </motion.h2>
          <p className="text-gray-500 text-sm text-center">
            Access your teaching dashboard and manage student progress
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <InputField
            label="Email"
            name="email"
            type="email"
            icon={<Mail className="text-blue-600 w-5 h-5 mr-2" />}
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            icon={<Lock className="text-blue-600 w-5 h-5 mr-2" />}
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
          />

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center items-center gap-2 ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            } text-white py-3 rounded-xl font-semibold shadow-md transition`}
          >
            <LogIn className="w-5 h-5" />
            {loading ? "Logging in..." : "Login"}
          </motion.button>
        </form>

        {/* Footer Links */}
        <div className="mt-6 flex justify-between items-center text-sm text-gray-600">
          <Link
            to="/"
            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <p>
            Not a teacher?{" "}
            <Link
              to="/student-login"
              className="text-blue-600 font-semibold hover:underline"
            >
              Student Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ✅ Reusable InputField
function InputField({ label, name, type = "text", icon, value, onChange, placeholder }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <label className="block text-gray-700 font-semibold mb-1">{label}</label>
      <div className="flex items-center border-2 border-blue-200 rounded-xl px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-400 transition">
        {icon}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          className="w-full outline-none bg-transparent text-gray-700"
        />
      </div>
    </motion.div>
  );
}
