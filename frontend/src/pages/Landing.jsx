// src/pages/Landing.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChartBar, Cpu, UserCheck, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";

export default function Landing() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // ✅ Check if splash already played this session
    const splashPlayed = sessionStorage.getItem("splashPlayed");

    if (!splashPlayed) {
      setShowSplash(true);
      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem("splashPlayed", "true");
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setShowSplash(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* ✅ Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600"
          >
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, type: "spring", stiffness: 120 }}
              className="flex flex-col items-center"
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/2910/2910763.png"
                alt="EduTrack Logo"
                className="w-32 h-32 mb-6 animate-bounce"
              />
              <motion.h1
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
                className="text-5xl font-extrabold text-white tracking-wide"
              >
                EduTrack
              </motion.h1>
              <motion.p
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.2, duration: 1 }}
                className="text-white text-lg mt-4"
              >
                AI-Powered Student Performance Monitoring
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Main Page (after splash) */}
      {!showSplash && (
        <>
          {/* Navbar */}
          <Navbar />

          {/* Hero Section */}
          <section className="flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto px-6 py-24 gap-10">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="md:w-1/2 space-y-6"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-800">
                Empower Your Learning with EduTrack
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                Track your grades, attendance, and performance easily. Students
                and teachers can access their dashboards anytime to stay ahead
                academically.
              </p>
              <div className="flex space-x-4">
                <Link
                  to="/student-login"
                  className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white px-6 py-3 rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-600 transition"
                >
                  Student Login
                </Link>
                <Link
                  to="/teacher-login"
                  className="bg-gradient-to-r from-green-600 to-teal-500 text-white px-6 py-3 rounded-lg shadow-lg hover:from-green-700 hover:to-teal-600 transition"
                >
                  Teacher Login
                </Link>
                <Link
                  to="/login"
                  className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition"
                >
                  Admin Login
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="md:w-1/2 flex justify-center"
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/2910/2910763.png"
                alt="EduTrack AI"
                className="w-96 rounded-lg shadow-2xl transform hover:scale-105 transition duration-500"
              />
            </motion.div>
          </section>

          {/* Features Section */}
          <section className="bg-gradient-to-r from-blue-50 to-indigo-50 py-20">
            <div className="max-w-7xl mx-auto px-6 text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
                Features
              </h2>
              <p className="text-gray-600 mt-2 text-lg">
                Everything you need to monitor academic progress effectively.
              </p>
            </div>

            <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10">
              <FeatureCard
                icon={<ChartBar className="text-blue-500 w-12 h-12 mx-auto" />}
                title="Track Performance"
                desc="Monitor your grades and attendance in real-time."
              />
              <FeatureCard
                icon={<Cpu className="text-indigo-500 w-12 h-12 mx-auto" />}
                title="AI Insights"
                desc="Get predictive insights to improve learning outcomes."
              />
              <FeatureCard
                icon={<UserCheck className="text-green-500 w-12 h-12 mx-auto" />}
                title="Personal Dashboard"
                desc="Access your courses, results, and feedback anytime."
              />
              <FeatureCard
                icon={<Shield className="text-purple-500 w-12 h-12 mx-auto" />}
                title="Secure Access"
                desc="Only authorized users can access their data."
              />
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-gray-900 text-gray-300 py-6">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
              <p>© 2025 EduTrack. All rights reserved.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-blue-400">Privacy Policy</a>
                <a href="#" className="hover:text-blue-400">Terms</a>
                <a href="#" className="hover:text-blue-400">Contact</a>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition transform"
    >
      {icon}
      <h3 className="text-xl font-semibold mt-4 mb-2">{title}</h3>
      <p className="text-gray-600">{desc}</p>
    </motion.div>
  );
}
