import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { User, Mail, BookOpen, Calendar } from "lucide-react";

export default function AddTeacher() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    experience: "",
  });
  const [loading, setLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, subject, experience } = formData;

    if (!name || !email || !subject || !experience) {
      toast.error("⚠️ Please fill in all required fields.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error("⚠️ Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.post(
        `${API_URL}/api/admin/createuser`,
        { ...formData, role: "teacher" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("✅ Teacher created successfully!");
      setFormData({ name: "", email: "", subject: "", experience: "" });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "❌ Something went wrong while adding the teacher.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-gradient-to-br from-indigo-50 to-purple-100 p-8 rounded-2xl shadow-xl max-w-lg mx-auto mt-10 border border-indigo-100"
    >
      <Toaster position="top-right" />
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center items-center"
        >
          <div className="bg-indigo-600 text-white p-3 rounded-full shadow-md">
            <User size={28} />
          </div>
        </motion.div>
        <h2 className="text-2xl font-extrabold text-indigo-700 mt-3">
          Add New Teacher
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Fill out the form to register a new teacher.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <InputField
          label="Full Name"
          name="name"
          icon={<User className="text-indigo-500 w-5 h-5 mr-2" />}
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter teacher name"
        />

        <InputField
          label="Email"
          name="email"
          type="email"
          icon={<Mail className="text-indigo-500 w-5 h-5 mr-2" />}
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter teacher email"
        />

        <InputField
          label="Subject"
          name="subject"
          icon={<BookOpen className="text-indigo-500 w-5 h-5 mr-2" />}
          value={formData.subject}
          onChange={handleChange}
          placeholder="Enter subject"
        />

        <InputField
          label="Experience (Years)"
          name="experience"
          type="number"
          icon={<Calendar className="text-indigo-500 w-5 h-5 mr-2" />}
          value={formData.experience}
          onChange={handleChange}
          placeholder="Enter experience"
        />

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className={`w-full ${
            loading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
          } text-white py-3 rounded-xl font-semibold shadow-lg transition`}
        >
          {loading ? "Creating Teacher..." : "Create Teacher"}
        </motion.button>
      </form>
    </motion.div>
  );
}

// ✅ Reusable InputField Component
function InputField({ label, name, type = "text", icon, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-gray-700 font-semibold mb-1">{label}</label>
      <div className="flex items-center border-2 border-indigo-200 rounded-xl px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-indigo-300 transition">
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
    </div>
  );
}
