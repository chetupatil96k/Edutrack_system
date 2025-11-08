import React from "react";
import { motion } from "framer-motion";
import { Mail, User, GraduationCap, Shield } from "lucide-react";

export default function Profile({ teacher }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-3xl mx-auto bg-gradient-to-b from-blue-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100"
    >
      {/* ===== Header Section ===== */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
        <div className="w-24 h-24 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold shadow-md">
          {teacher?.name?.charAt(0).toUpperCase()}
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            {teacher?.name || "Teacher Name"}
          </h2>
          <p className="text-gray-500 mt-1">
            Dedicated Educator | Empowering Minds 🌟
          </p>
        </div>
      </div>

      {/* ===== Info Cards ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
        {/* Name */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3 border border-gray-100"
        >
          <User className="text-blue-600 w-6 h-6" />
          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-semibold text-gray-800">{teacher?.name}</p>
          </div>
        </motion.div>

        {/* Email */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3 border border-gray-100"
        >
          <Mail className="text-blue-600 w-6 h-6" />
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-semibold text-gray-800">{teacher?.email}</p>
          </div>
        </motion.div>

        {/* Branch */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3 border border-gray-100"
        >
          <GraduationCap className="text-blue-600 w-6 h-6" />
          <div>
            <p className="text-sm text-gray-500">Branch</p>
            <p className="font-semibold text-gray-800">
              {teacher?.branch || "N/A"}
            </p>
          </div>
        </motion.div>

        {/* Role */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3 border border-gray-100"
        >
          <Shield className="text-blue-600 w-6 h-6" />
          <div>
            <p className="text-sm text-gray-500">Role</p>
            <p className="font-semibold text-gray-800">
              {teacher?.role?.toUpperCase()}
            </p>
          </div>
        </motion.div>
      </div>

      {/* ===== About Section ===== */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-100">
        <h3 className="text-lg font-bold text-blue-700 mb-2">
          About {teacher?.name?.split(" ")[0] || "Teacher"}
        </h3>
        <p className="text-gray-700 leading-relaxed">
          Passionate about fostering innovation and academic excellence. 
          Dedicated to helping students explore new ideas and develop critical thinking skills. 
          Always eager to learn and adapt to the evolving world of education and technology.
        </p>
      </div>
    </motion.div>
  );
}
