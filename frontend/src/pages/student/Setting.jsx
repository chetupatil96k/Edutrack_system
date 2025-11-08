import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Moon,
  Sun,
  ShieldCheck,
  Save,
  CheckCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import api from "../../api/axios";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [privacy, setPrivacy] = useState("public");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    // Simulate fetching saved preferences
    setLoading(true);
    setTimeout(() => {
      setNotifications(true);
      setDarkMode(false);
      setPrivacy("public");
      setLoading(false);
    }, 700);
  }, []);

  const saveSettings = async () => {
    try {
      setSaving(true);
      // Example backend save call:
      // await api.post("/student/settings", { notifications, darkMode, privacy });
      await new Promise((res) => setTimeout(res, 800));
      toast.success("Settings saved successfully!");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-80">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 min-h-[85vh] bg-gradient-to-br from-blue-50 via-indigo-50 to-white rounded-2xl shadow-inner">
      <Toaster position="top-right" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto bg-white/90 backdrop-blur-lg border border-gray-100 shadow-xl rounded-2xl p-8 relative"
      >
        {/* Go Back */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 transition"
        >
          <ArrowLeft size={18} /> Go Back
        </button>

        {/* Header */}
        <div className="flex flex-col items-center mb-8 mt-4">
          <div className="bg-blue-100 p-4 rounded-full">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mt-3">
            Account Settings
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage your preferences and security settings.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* 🔔 Notifications */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-xl shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              <Bell className="text-blue-600 w-6 h-6" />
              <h3 className="text-lg font-semibold text-gray-800">
                Notifications
              </h3>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-gray-600">
                Receive updates about announcements & assignments.
              </p>
              <motion.div
                className={`w-14 h-7 rounded-full cursor-pointer flex items-center p-1 ${
                  notifications ? "bg-blue-600" : "bg-gray-300"
                }`}
                onClick={() => setNotifications(!notifications)}
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  layout
                  className="w-5 h-5 bg-white rounded-full shadow-md"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </motion.div>
            </div>
          </motion.div>

          {/* 🌙 Theme Mode */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100 p-6 rounded-xl shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              {darkMode ? (
                <Moon className="text-indigo-600 w-6 h-6" />
              ) : (
                <Sun className="text-orange-500 w-6 h-6" />
              )}
              <h3 className="text-lg font-semibold text-gray-800">Theme</h3>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-gray-600">Switch between light and dark mode.</p>
              <motion.div
                className={`w-14 h-7 rounded-full cursor-pointer flex items-center p-1 ${
                  darkMode ? "bg-indigo-600" : "bg-gray-300"
                }`}
                onClick={() => setDarkMode(!darkMode)}
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  layout
                  className="w-5 h-5 bg-white rounded-full shadow-md"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </motion.div>
            </div>
          </motion.div>

          {/* 🔒 Privacy */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 p-6 rounded-xl shadow-sm md:col-span-2"
          >
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="text-green-600 w-6 h-6" />
              <h3 className="text-lg font-semibold text-gray-800">Privacy</h3>
            </div>
            <div className="space-y-3">
              {["public", "friends", "private"].map((option) => (
                <label
                  key={option}
                  className="flex items-center justify-between bg-white/70 border border-gray-100 p-3 rounded-lg hover:bg-white transition"
                >
                  <span className="capitalize text-gray-700 font-medium">
                    {option} profile
                  </span>
                  <input
                    type="radio"
                    name="privacy"
                    checked={privacy === option}
                    onChange={() => setPrivacy(option)}
                    className="accent-green-600"
                  />
                </label>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Save Button */}
        <div className="mt-8 text-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={saving}
            onClick={saveSettings}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 mx-auto hover:shadow-lg transition-all"
          >
            {saving ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <>
                <Save className="w-5 h-5" /> Save Changes
              </>
            )}
          </motion.button>
          {saving === false && (
            <div className="flex justify-center mt-3">
              <CheckCircle className="text-green-500 w-5 h-5 mr-1" />
              <p className="text-sm text-gray-600">All changes saved.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
