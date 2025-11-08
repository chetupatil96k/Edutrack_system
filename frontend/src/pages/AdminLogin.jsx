// src/pages/AdminLogin.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Mail, Lock, LogIn, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

export default function AdminLogin() {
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
      toast.error("⚠️ Please enter both email and password");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/api/auth/login`, formData);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ ...res.data.user, role: "admin" })
      );

      toast.success("✅ Admin login successful!");
      setTimeout(() => navigate("/admin-dashboard"), 800);
    } catch (err) {
      toast.error(err.response?.data?.message || "❌ Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-blue-50 to-indigo-200 pt-24">
      <Navbar />
      <Toaster position="top-right" />
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-full max-w-md border border-indigo-100"
      >
        {/* Header */}
        <div className="flex flex-col items-center mb-6">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold text-indigo-700 mb-2"
          >
            Admin Portal 🔐
          </motion.h2>
          <p className="text-gray-500 text-sm text-center">
            Sign in to manage users, teachers, and reports
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <InputField
            label="Email"
            name="email"
            type="email"
            icon={<Mail className="text-indigo-600 w-5 h-5 mr-2" />}
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter admin email"
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            icon={<Lock className="text-indigo-600 w-5 h-5 mr-2" />}
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter admin password"
          />

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center items-center gap-2 ${
              loading
                ? "bg-indigo-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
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
            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <p>
            Not an admin?{" "}
            <Link
              to="/teacher-login"
              className="text-indigo-600 font-semibold hover:underline"
            >
              Teacher Login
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
      <div className="flex items-center border-2 border-indigo-200 rounded-xl px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-indigo-400 transition">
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
